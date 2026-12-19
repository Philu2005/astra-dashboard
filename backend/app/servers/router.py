import logging
import asyncio
import time

from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Request
from app.config import settings
from app.auth.sessions import session_manager
from app.services.astra_client import astra_client, AstraApiError
from app.auth.token_store import get_tokens, update_access_token
from app.auth.service import discord_service

router = APIRouter(prefix="/api", tags=["Servers"])
logger = logging.getLogger("astra.servers")


async def _get_user_id_from_session(request: Request) -> str:
    """Ermittelt die Discord-User-ID aus der validierten Session."""
    session_id = request.cookies.get("session_id")
    if not session_id:
        raise HTTPException(status_code=401, detail="Nicht angemeldet.")

    session = await session_manager.get_session(
        session_id,
        inactivity_timeout=settings.SESSION_INACTIVITY_TIMEOUT,
    )
    if not session:
        raise HTTPException(status_code=401, detail="Sitzung abgelaufen oder ungültig.")

    return session.user_id


def _handle_astra_error(exc: AstraApiError) -> HTTPException:
    """Wandelt AstraApiError in eine sichere HTTP-Antwort um."""
    status_map = {
        401: 502,  # Interner Auth-Fehler → Bad Gateway für den Client
        403: 403,
        404: 404,
        503: 503,
        504: 504,
    }
    status = status_map.get(exc.status_code or 502, 502)
    return HTTPException(status_code=status, detail=str(exc))


@router.get(
    "/servers",
    summary="Eigene verwaltbare Discord‑Server auflisten (OAuth Guilds + Astra-Mitgliedschaft)",
    responses={
        200: {"description": "Liste der Server wurde erfolgreich geladen."},
        401: {"description": "Nicht angemeldet oder erneute Autorisierung erforderlich."},
        403: {"description": "Erforderlicher OAuth2‑Scope fehlt (guilds)."},
        429: {"description": "Discord Rate Limit erreicht."},
        503: {"description": "Interne Dienste (Astra) vorübergehend nicht erreichbar."},
    },
)
async def get_servers(request: Request):
    # Performance-Diagnose: Zeitmesser vorbereiten (temporär)
    t0_total = time.perf_counter()
    t_session = t_db_tokens = t_refresh = t_discord = t_astra = t_process = 0.0

    try:
        t0 = time.perf_counter()
        user_id = await _get_user_id_from_session(request)
        t_session = (time.perf_counter() - t0) * 1000.0

        # 1) OAuth2‑Token laden
        t0 = time.perf_counter()
        token = await get_tokens(user_id)
        t_db_tokens = (time.perf_counter() - t0) * 1000.0
        if not token:
            raise HTTPException(status_code=401, detail="Keine Discord‑Autorisierung vorhanden.")
        scope = token.get("scope", "")
        if "guilds" not in scope.split():
            # Benutzer hat noch keinen guilds‑Scope erteilt
            raise HTTPException(status_code=403, detail="Es fehlt die Berechtigung, deine Server zu lesen (Scope: guilds). Bitte erneut anmelden.")

        # 2) Ablauf prüfen und ggf. Refresh
        now = datetime.now(timezone.utc)
        access_token = token["access_token"]
        if token.get("expires_at") and token["expires_at"] <= now and token.get("refresh_token"):
            t0 = time.perf_counter()
            refreshed = await discord_service.refresh_access_token(token["refresh_token"])  
            t_refresh = (time.perf_counter() - t0) * 1000.0
            if not refreshed:
                raise HTTPException(status_code=401, detail="Discord‑Anmeldung abgelaufen. Bitte erneut anmelden.")
            await update_access_token(user_id=user_id, access_token=refreshed["access_token"], expires_in=int(refreshed.get("expires_in", 3600)), token_type=refreshed.get("token_type", "Bearer"))
            access_token = refreshed["access_token"]

        # 3) Discord‑Guilds und Astra‑Mitgliedschaften parallel abrufen
        async def _fetch_discord():
            nonlocal t_discord
            t_local = time.perf_counter()
            data = await discord_service.get_user_guilds(access_token, user_id=user_id)
            t_discord = (time.perf_counter() - t_local) * 1000.0
            return data

        async def _fetch_astra():
            nonlocal t_astra
            t_local = time.perf_counter()
            result = await astra_client.get_servers(user_id)
            t_astra = (time.perf_counter() - t_local) * 1000.0
            return result

        # Astra ist best effort – Fehler werden aufgefangen
        discord_task = asyncio.create_task(_fetch_discord())
        astra_task = asyncio.create_task(_fetch_astra())

        guilds = await discord_task
        # Astra-Ergebnis separat behandeln
        astra_data = None
        try:
            astra_data = await astra_task
        except AstraApiError as exc:
            logger.warning("Astra‑Mitgliedschaften konnten nicht ermittelt werden: %s", exc)
            astra_data = None

        if guilds is None:
            # Netzwerk/Parsingfehler
            raise HTTPException(status_code=502, detail="Discord‑API momentan nicht erreichbar.")
        if guilds == []:
            # Hinweis: get_user_guilds gibt [] zurück bei 401, um Reauth/Refresh auszulösen
            raise HTTPException(status_code=401, detail="Discord‑Autorisierung ungültig oder abgelaufen. Bitte erneut anmelden.")

        # 4) Berechtigungsfilter anwenden (owner oder ADMINISTRATOR oder MANAGE_GUILD)
        t0_proc = time.perf_counter()
        ADMIN = 0x8
        MANAGE_GUILD = 0x20
        managed = []
        for g in guilds:
            try:
                owner = bool(g.get("owner"))
                perms_str = g.get("permissions") or "0"
                perms_int = int(perms_str)
                is_admin = bool(perms_int & ADMIN)
                can_manage = bool(perms_int & MANAGE_GUILD)
            except Exception:
                continue

            if owner or is_admin or can_manage:
                managed.append({
                    "id": str(g.get("id")),
                    "name": g.get("name"),
                    # icon als Hash, Frontend baut URL (animiert/static)
                    "icon": g.get("icon"),
                    "owner": owner,
                    "permissions": {
                        "administrator": is_admin,
                        "manage_guild": can_manage,
                    },
                    # Von Discord nicht zuverlässig verfügbar
                    "memberCount": None,
                    # Wird unten gesetzt
                    "astraInstalled": None,
                })

        # 5) Astra‑Mitgliedschaften aus parallelem Ergebnis übernehmen (best effort)
        astra_installed_ids: set[str] | None = None
        if isinstance(astra_data, dict) and isinstance(astra_data.get("servers"), list):
            astra_installed_ids = {str(s.get("id")) for s in astra_data["servers"] if s.get("id")}

        for s in managed:
            if astra_installed_ids is None:
                s["astraInstalled"] = None
            else:
                s["astraInstalled"] = s["id"] in astra_installed_ids

        # Verarbeitung abgeschlossen
        t_process = (time.perf_counter() - t0_proc) * 1000.0

        return {"success": True, "count": len(managed), "servers": managed}

    finally:
        total = (time.perf_counter() - t0_total) * 1000.0
        # Einheitliche Kennzeichnung, keine sensiblen Daten loggen
        logger.info(
            (
                "[ServerTiming] session=%.2fms tokens=%.2fms refresh=%.2fms "
                "discord=%.2fms astra=%.2fms process=%.2fms total=%.2fms"
            ),
            t_session,
            t_db_tokens,
            t_refresh,
            t_discord,
            t_astra,
            t_process,
            total,
        )


@router.get(
    "/servers/{guild_id}",
    summary="Serverdetails abrufen",
    description=(
        "Gibt Details zu einem Discord‑Server (Guild) zurück. "
        "Die Antwortstruktur stammt direkt vom Astra Bot (Internal API)."
    ),
    responses={
        200: {"description": "Serverdetails geladen.", "content": {"application/json": {"example": {"id": "123456789012345678", "name": "Beispielserver", "owner_id": "987654321098765432"}}}},
        401: {"description": "Nicht angemeldet."},
        403: {"description": "Kein Zugriff auf diesen Server (Upstream)."},
        404: {"description": "Server nicht gefunden (Upstream)."},
        502: {"description": "Interner Fehler bei der Upstream‑Kommunikation."},
        503: {"description": "Upstream nicht verfügbar."},
        504: {"description": "Upstream‑Timeout."},
    },
)
async def get_server(guild_id: str, request: Request):
    user_id = await _get_user_id_from_session(request)
    logger.info("Serverlisten-Anfrage für Discord-User-ID: %s", user_id)

    try:
        data = await astra_client.get_server(guild_id, user_id)
    except AstraApiError as exc:
        logger.warning("Serverdetails konnten nicht geladen werden (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)

    return data

@router.get(
    "/servers/{guild_id}/stats30d",
    summary="Serverstatistiken der letzten 30 Tage abrufen",
)
async def get_server_stats30d(guild_id: str, request: Request):
    user_id = await _get_user_id_from_session(request)

    try:
        data = await astra_client.get_server_stats30d(guild_id, user_id)
    except AstraApiError as exc:
        logger.warning(
            "Serverstatistiken konnten nicht geladen werden (guild=%s): %s",
            guild_id,
            exc,
        )
        raise _handle_astra_error(exc)

    return data


@router.get(
    "/servers/{guild_id}/roles",
    summary="Serverrollen abrufen",
    description=(
        "Gibt die Rollen (Roles) eines Discord‑Servers zurück. "
        "Antwortstruktur kommt direkt vom Astra Bot (Internal API)."
    ),
    responses={
        200: {"description": "Rollenliste geladen.", "content": {"application/json": {"example": {"roles": [{"id": "1", "name": "Admin"}, {"id": "2", "name": "Member"}]}}}},
        401: {"description": "Nicht angemeldet."},
        403: {"description": "Kein Zugriff auf diesen Server (Upstream)."},
        404: {"description": "Server/Rollen nicht gefunden (Upstream)."},
        502: {"description": "Interner Fehler bei der Upstream‑Kommunikation."},
        503: {"description": "Upstream nicht verfügbar."},
        504: {"description": "Upstream‑Timeout."},
    },
)
async def get_server_roles(guild_id: str, request: Request):
    user_id = await _get_user_id_from_session(request)

    try:
        data = await astra_client.get_server_roles(guild_id, user_id)
    except AstraApiError as exc:
        logger.warning("Serverrollen konnten nicht geladen werden (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)

    return data


@router.get(
    "/servers/{guild_id}/channels",
    summary="Serverkanäle abrufen",
    description=(
        "Gibt die Kanäle eines Discord‑Servers zurück (Text/Voice/Forum etc.). "
        "Antwortstruktur kommt direkt vom Astra Bot (Internal API)."
    ),
    responses={
        200: {"description": "Kanalliste geladen.", "content": {"application/json": {"example": {"channels": [
            {"id": "123", "name": "ticket-support", "type": 0, "parent_id": "999"}
        ]}}}},
        401: {"description": "Nicht angemeldet."},
        403: {"description": "Kein Zugriff auf diesen Server (Upstream)."},
        404: {"description": "Server/Kanäle nicht gefunden (Upstream)."},
        502: {"description": "Interner Fehler bei der Upstream‑Kommunikation."},
        503: {"description": "Upstream nicht verfügbar."},
        504: {"description": "Upstream‑Timeout."},
    },
)
async def get_server_channels(guild_id: str, request: Request):
    user_id = await _get_user_id_from_session(request)

    try:
        data = await astra_client.get_server_channels(guild_id, user_id)
    except AstraApiError as exc:
        logger.warning("Serverkanäle konnten nicht geladen werden (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)

    return data


@router.get(
    "/servers/{guild_id}/categories",
    summary="Serverkategorien abrufen",
    description=(
        "Gibt die Kanal‑Kategorien eines Discord‑Servers zurück. "
        "Antwortstruktur kommt direkt vom Astra Bot (Internal API)."
    ),
    responses={
        200: {"description": "Kategorien geladen.", "content": {"application/json": {"example": {"categories": [
            {"id": "999", "name": "Support"}
        ]}}}},
        401: {"description": "Nicht angemeldet."},
        403: {"description": "Kein Zugriff auf diesen Server (Upstream)."},
        404: {"description": "Server/Kategorien nicht gefunden (Upstream)."},
        502: {"description": "Interner Fehler bei der Upstream‑Kommunikation."},
        503: {"description": "Upstream nicht verfügbar."},
        504: {"description": "Upstream‑Timeout."},
    },
)
async def get_server_categories(guild_id: str, request: Request):
    user_id = await _get_user_id_from_session(request)

    try:
        data = await astra_client.get_server_categories(guild_id, user_id)
    except AstraApiError as exc:
        raise _handle_astra_error(exc)

    return data


@router.get(
    "/servers/{guild_id}/emojis",
    summary="Serveremojis abrufen",
    description="Gibt die Emojis eines Servers zurück (inkl. Standard-Emojis falls angefordert).",
)
async def get_server_emojis(guild_id: str, request: Request, standard: int = 0):
    user_id = await _get_user_id_from_session(request)
    try:
        data = await astra_client.get_emojis(guild_id, user_id, standard=bool(standard))
    except AstraApiError as exc:
        raise _handle_astra_error(exc)
    return data


@router.get("/servers/{guild_id}/members/lookup")
async def get_members_lookup(guild_id: str, request: Request, member_ids: str):
    """
    Sucht nach mehreren Discord-Mitgliedern einer Guild (Batch-Lookup).
    member_ids: Kommagetrennte Liste von IDs.
    """
    user_id = await _get_user_id_from_session(request)

    # IDs validieren
    ids_list = [mid.strip() for mid in member_ids.split(",") if mid.strip()]
    if not ids_list:
        raise HTTPException(status_code=400, detail="Keine Member-IDs angegeben.")

    if len(ids_list) > 100:  # Etwas Puffer, Bot-API hat 50er Limit
        raise HTTPException(status_code=400, detail="Zu viele IDs auf einmal (max 100).")

    try:
        # AstraClient.get_members_lookup übernimmt das Batching nicht selbst, 
        # sondern leitet die Anfrage 1:1 weiter. Da die Bot-API 50 IDs pro Request 
        # erlaubt, sollte das Frontend idealerweise bereits batchen, 
        # aber wir können hier auch eine einfache Aufteilung machen, falls nötig.
        # Laut Aufgabe soll das Frontend Batches bilden.
        data = await astra_client.get_members_lookup(guild_id, user_id, ids_list)
    except AstraApiError as exc:
        raise _handle_astra_error(exc)

    return data


@router.get(
    "/dashboard/stats",
    summary="Dashboard‑Statistiken abrufen",
    description=(
        "Gibt aggregierte Statistiken für das Dashboard zurück (z. B. Counters/Verläufe). "
        "Antwortstruktur wird vom Astra Bot geliefert und unverändert durchgereicht."
    ),
    responses={
        200: {"description": "Statistiken geladen.", "content": {"application/json": {"example": {"users": 1200, "guilds": 85, "commands_today": 3421}}}},
        401: {"description": "Nicht angemeldet."},
        502: {"description": "Interner Fehler bei der Upstream‑Kommunikation."},
        503: {"description": "Upstream nicht verfügbar."},
        504: {"description": "Upstream‑Timeout."},
    },
)
async def get_dashboard_stats(request: Request):
    await _get_user_id_from_session(request)

    try:
        data = await astra_client.get_dashboard_stats()
    except AstraApiError as exc:
        logger.warning("Dashboard-Statistiken konnten nicht geladen werden: %s", exc)
        raise _handle_astra_error(exc)

    return data


@router.get(
    "/public/servers",
    summary="Öffentliche Serverliste für die Landing Page",
    description="Gibt eine Liste von Discord-Servern zurück, auf denen Astra aktiv ist. Kein Login erforderlich.",
    responses={
        200: {"description": "Serverliste geladen."},
        502: {"description": "Interner Fehler bei der Upstream-Kommunikation."},
        503: {"description": "Upstream nicht verfügbar."},
        504: {"description": "Upstream-Timeout."},
    },
)
async def get_public_servers():
    try:
        data = await astra_client.get_public_servers()
    except AstraApiError as exc:
        logger.warning("Öffentliche Serverliste konnte nicht geladen werden: %s", exc)
        raise _handle_astra_error(exc)

    return data


@router.get(
    "/status",
    summary="Astra Bot Status abrufen",
    description=(
        "Öffentlicher Endpunkt: Liefert den aktuellen Status der Astra‑Dienste gemäß Internal API."
    ),
    responses={
        200: {"description": "Statusdaten geladen.", "content": {"application/json": {"example": {"ok": True, "version": "1.2.3"}}}},
        403: {"description": "Zugriff verweigert (Upstream)."},
        404: {"description": "Nicht gefunden (Upstream)."},
        502: {"description": "Interner Fehler bei der Upstream‑Kommunikation."},
        503: {"description": "Upstream nicht verfügbar."},
        504: {"description": "Upstream‑Timeout."},
    },
)
async def get_astra_status():
    try:
        data = await astra_client.get_status()
    except AstraApiError as exc:
        logger.warning("Astra-Status konnte nicht abgefragt werden: %s", exc)
        raise _handle_astra_error(exc)

    return data


@router.get(
    "/statistics/commands",
    summary="Globale Befehlsstatistiken (7 Tage)",
    description=(
        "Gibt die globalen Command‑Statistiken der letzten 7 Tage zurück. "
        "Erfordert gültige Dashboard‑Session; Daten stammen direkt vom Astra Bot."
    ),
    responses={
        200: {"description": "Statistiken geladen.", "content": {"application/json": {"example": {"days": [{"date": "2026-11-10", "count": 1234}]}}}},
        401: {"description": "Nicht angemeldet."},
        502: {"description": "Interner Fehler bei der Upstream‑Kommunikation."},
        503: {"description": "Upstream nicht verfügbar."},
        504: {"description": "Upstream‑Timeout."},
    },
)
async def get_global_command_statistics(request: Request):
    """Gibt die globalen Command-Statistiken (letzte 7 Tage) zurück.

    Erfordert eine gültige Dashboard-Session. Ruft serverseitig die Internal API auf
    und gibt die validierten Daten ohne Secrets an den Browser weiter.
    """
    await _get_user_id_from_session(request)

    try:
        data = await astra_client.get_command_statistics()
    except AstraApiError as exc:
        logger.warning("Command-Statistiken konnten nicht geladen werden: %s", exc)
        raise _handle_astra_error(exc)

    return data
