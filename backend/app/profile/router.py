import logging
from typing import Optional

from fastapi import APIRouter, HTTPException, Request, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from app.config import settings
from app.auth.sessions import session_manager
from app.auth.service import discord_service
from app.auth.token_store import get_tokens, update_access_token
from app.services.astra_client import astra_client, AstraApiError
from app.security import verify_same_origin

router = APIRouter(prefix="/api/profile", tags=["Profile"])
logger = logging.getLogger("astra.profile")


async def _get_user_id_from_session(request: Request) -> str:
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
    status_map = {
        401: 502,
        403: 403,
        404: 404,
        503: 503,
        504: 504,
    }
    status = status_map.get(exc.status_code or 502, 502)
    return HTTPException(status_code=status, detail=str(exc))


async def _get_valid_access_token(user_id: str) -> str:
    """Lädt den OAuth2-Access-Token und refresht ihn bei Bedarf."""
    from datetime import datetime, timezone

    token = await get_tokens(user_id)
    if not token:
        raise HTTPException(status_code=401, detail="Keine Discord-Autorisierung vorhanden.")

    now = datetime.now(timezone.utc)
    access_token = token["access_token"]

    if token.get("expires_at") and token["expires_at"] <= now and token.get("refresh_token"):
        refreshed = await discord_service.refresh_access_token(token["refresh_token"])
        if not refreshed:
            raise HTTPException(status_code=401, detail="Discord-Anmeldung abgelaufen. Bitte erneut anmelden.")
        await update_access_token(
            user_id=user_id,
            access_token=refreshed["access_token"],
            expires_in=int(refreshed.get("expires_in", 3600)),
            token_type=refreshed.get("token_type", "Bearer"),
        )
        access_token = refreshed["access_token"]

    return access_token


# ─── Erweiterte Discord-Profildaten ───

@router.get(
    "/discord",
    summary="Erweiterte Discord-Profildaten des angemeldeten Nutzers",
    responses={
        200: {"description": "Erweiterte Discord-Profildaten."},
        401: {"description": "Nicht angemeldet."},
        502: {"description": "Discord-API nicht erreichbar."},
    },
)
async def get_discord_profile(request: Request):
    """Ruft erweiterte Discord-Profildaten über die gespeicherten OAuth2-Tokens ab."""
    user_id = await _get_user_id_from_session(request)
    access_token = await _get_valid_access_token(user_id)

    profile = await discord_service.get_user_profile(access_token)
    if not profile:
        raise HTTPException(status_code=502, detail="Discord-Profil konnte nicht geladen werden.")

    # Sichere Felder extrahieren – keine sensiblen Daten durchreichen
    avatar_hash = profile.get("avatar")
    banner_hash = profile.get("banner")
    user_id_str = profile.get("id", user_id)

    # Avatar-URL
    if avatar_hash:
        ext = "gif" if str(avatar_hash).startswith("a_") else "png"
        avatar_url = f"https://cdn.discordapp.com/avatars/{user_id_str}/{avatar_hash}.{ext}?size=512"
    else:
        try:
            idx = (int(user_id_str) >> 22) % 6
        except (TypeError, ValueError):
            idx = 0
        avatar_url = f"https://cdn.discordapp.com/embed/avatars/{idx}.png"

    # Banner-URL
    banner_url = None
    if banner_hash:
        ext = "gif" if str(banner_hash).startswith("a_") else "png"
        banner_url = f"https://cdn.discordapp.com/banners/{user_id_str}/{banner_hash}.{ext}?size=1024"

    # Avatar Decoration
    avatar_decoration = profile.get("avatar_decoration_data")

    # Public Flags → Badges
    public_flags = profile.get("public_flags", 0)

    # Primary Guild
    primary_guild = profile.get("primary_guild")

    # Collectibles (Nameplate etc.)
    collectibles = profile.get("collectibles")

    # Accent Color
    accent_color = profile.get("accent_color")

    # Clan (falls vorhanden)
    clan = profile.get("clan")

    return {
        "id": user_id_str,
        "username": profile.get("username"),
        "global_name": profile.get("global_name"),
        "avatar_url": avatar_url,
        "banner_url": banner_url,
        "accent_color": accent_color,
        "public_flags": public_flags,
        "avatar_decoration_data": avatar_decoration,
        "primary_guild": primary_guild,
        "collectibles": collectibles,
        "clan": clan,
    }


# ─── User Stats (Proxy zur Bot-API) ───

@router.get(
    "/stats",
    summary="Globale User-Statistiken abrufen",
    responses={
        200: {"description": "User-Statistiken."},
        401: {"description": "Nicht angemeldet."},
        503: {"description": "Bot-API nicht erreichbar."},
    },
)
async def get_user_stats(
    request: Request,
    include_guilds: bool = Query(False, description="Guild-Daten einschließen"),
    include_servers: bool = Query(False, description="Serverliste einschließen"),
    per_guild_days: Optional[str] = Query(None, description="Zeitraum für Guild-Aktivität: all, 30, 7"),
    top_n: Optional[int] = Query(None, description="Top N Guilds nach Aktivität"),
):
    user_id = await _get_user_id_from_session(request)

    params: dict = {"user_id": user_id}
    if include_guilds:
        params["include_guilds"] = "true"
    if include_servers:
        params["include_servers"] = "true"
    if per_guild_days:
        params["per_guild_days"] = per_guild_days
    if top_n is not None:
        params["top_n"] = str(top_n)

    try:
        # Proxy-Aufruf zur Bot-API
        response = await astra_client.proxy(
            "GET",
            f"/users/{user_id}/stats",
            params=params,
        )
        return JSONResponse(
            status_code=response.status_code,
            content=response.json() if response.status_code == 200 else {"error": response.text},
        )
    except Exception as exc:
        logger.warning("User-Stats laden fehlgeschlagen (user=%s): %s", user_id, exc)
        if isinstance(exc, AstraApiError):
            raise _handle_astra_error(exc)
        raise HTTPException(status_code=503, detail="Statistiken konnten nicht geladen werden.")


# ─── Privacy: Leaderboard Opt-out ───

@router.get(
    "/privacy/optout",
    summary="Leaderboard Opt-out Status abrufen",
    responses={
        200: {"description": "Aktueller Opt-out-Status."},
        401: {"description": "Nicht angemeldet."},
    },
)
async def get_privacy_optout(request: Request):
    user_id = await _get_user_id_from_session(request)

    try:
        response = await astra_client.proxy("GET", f"/privacy/optout/{user_id}")
        return JSONResponse(
            status_code=response.status_code,
            content=response.json() if response.status_code == 200 else {"error": response.text},
        )
    except Exception as exc:
        logger.warning("Privacy Opt-out Status laden fehlgeschlagen (user=%s): %s", user_id, exc)
        if isinstance(exc, AstraApiError):
            raise _handle_astra_error(exc)
        raise HTTPException(status_code=503, detail="Privacy-Status konnte nicht geladen werden.")


class OptoutPayload(BaseModel):
    opt_out: bool = Field(description="Opt-out aktivieren oder deaktivieren")
    reason: Optional[str] = Field(default=None, description="Optionaler Grund")


@router.post(
    "/privacy/optout",
    summary="Leaderboard Opt-out setzen",
    responses={
        200: {"description": "Opt-out erfolgreich geändert."},
        401: {"description": "Nicht angemeldet."},
    },
)
async def set_privacy_optout(payload: OptoutPayload, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)

    body = {
        "user_id": user_id,
        "opt_out": payload.opt_out,
    }
    if payload.reason:
        body["reason"] = payload.reason

    try:
        response = await astra_client.proxy("POST", "/privacy/optout", json=body)
        return JSONResponse(
            status_code=response.status_code,
            content=response.json() if response.status_code == 200 else {"error": response.text},
        )
    except Exception as exc:
        logger.warning("Privacy Opt-out setzen fehlgeschlagen (user=%s): %s", user_id, exc)
        if isinstance(exc, AstraApiError):
            raise _handle_astra_error(exc)
        raise HTTPException(status_code=503, detail="Opt-out konnte nicht geändert werden.")


# ─── Privacy: Daten löschen ───

class PurgePayload(BaseModel):
    confirm: bool = Field(description="Bestätigung der Löschung")


@router.post(
    "/privacy/purge",
    summary="Persönliche Statistikdaten löschen",
    responses={
        200: {"description": "Daten erfolgreich gelöscht."},
        400: {"description": "Bestätigung fehlt."},
        401: {"description": "Nicht angemeldet."},
    },
)
async def purge_data(payload: PurgePayload, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)

    if not payload.confirm:
        raise HTTPException(status_code=400, detail="Bestätigung erforderlich.")

    body = {
        "user_id": user_id,
        "confirm": True,
    }

    try:
        response = await astra_client.proxy("POST", "/privacy/purge", json=body)
        return JSONResponse(
            status_code=response.status_code,
            content=response.json() if response.status_code == 200 else {"error": response.text},
        )
    except Exception as exc:
        logger.warning("Privacy Purge fehlgeschlagen (user=%s): %s", user_id, exc)
        if isinstance(exc, AstraApiError):
            raise _handle_astra_error(exc)
        raise HTTPException(status_code=503, detail="Daten konnten nicht gelöscht werden.")
