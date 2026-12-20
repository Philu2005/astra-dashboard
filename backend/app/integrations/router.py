import logging
from typing import Any, Optional

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import Response

from app.auth.sessions import session_manager
from app.config import settings
from app.services.astra_client import astra_client, AstraApiError
from app.changelog.service import log_change


router = APIRouter(prefix="/api", tags=["Integrations"])
logger = logging.getLogger("astra.integrations")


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


def _map_astra_error(exc: AstraApiError) -> HTTPException:
    status_map = {401: 502, 403: 403, 404: 404, 503: 503, 504: 504}
    status = status_map.get(exc.status_code or 502, 502)
    return HTTPException(status_code=status, detail=str(exc))


async def _forward(
    request: Request,
    method: str,
    internal_path: str,
    body: Optional[dict[str, Any]] = None,
) -> Response:
    user_id = await _get_user_id_from_session(request)
    # Query-Parameter übernehmen und user_id anhängen
    params = dict(request.query_params) if request.query_params else {}
    params["user_id"] = user_id
    try:
        resp = await astra_client.proxy(
            method,
            internal_path,
            params=params,
            json=body,
            authenticated=True,
        )
    except AstraApiError as exc:
        raise _map_astra_error(exc)

    # Content-Type durchreichen, andere hop-by-hop Header ignorieren
    headers = {}
    ct = resp.headers.get("content-type") or resp.headers.get("Content-Type")
    if ct:
        headers["Content-Type"] = ct
    return Response(content=resp.content, status_code=resp.status_code, headers=headers)


# 1) Temporary Voice
@router.get(
    "/tempvoice/{guild_id}",
    summary="Temporary Voice – Konfiguration abrufen (Proxy)",
    description=(
        "Leitet den Request an die interne Astra‑API weiter und liefert deren Antwort 1:1 zurück. "
        "Erfordert eine gültige Dashboard‑Session."
    ),
    responses={
        200: {"description": "Antwort der internen API (JSON)."},
        401: {"description": "Nicht angemeldet oder Session abgelaufen."},
        403: {"description": "Keine Berechtigung / verweigert."},
        404: {"description": "Ressource nicht gefunden."},
        502: {"description": "Kommunikationsfehler mit Astra."},
        503: {"description": "Astra vorübergehend nicht erreichbar."},
        504: {"description": "Zeitüberschreitung bei Astra."},
    },
)
async def get_tempvoice(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/tempvoice/{guild_id}")


@router.post(
    "/tempvoice/{guild_id}",
    summary="Temporary Voice – Konfiguration setzen (Proxy)",
    description=(
        "Leitet den Request 1:1 an die interne API weiter (Body/Query werden durchgereicht). "
        "Bei Erfolg wird zusätzlich ein Changelog‑Eintrag erstellt."
    ),
    responses={
        200: {"description": "Antwort der internen API (JSON)."},
        401: {"description": "Nicht angemeldet oder Session abgelaufen."},
        403: {"description": "Keine Berechtigung / verweigert."},
        404: {"description": "Ressource nicht gefunden."},
        502: {"description": "Kommunikationsfehler mit Astra."},
        503: {"description": "Astra vorübergehend nicht erreichbar."},
        504: {"description": "Zeitüberschreitung bei Astra."},
    },
)
async def post_tempvoice(guild_id: str, request: Request):
    body = (await request.json()) if request.headers.get("content-type", "").startswith("application/json") else None
    resp = await _forward(request, "POST", f"/tempvoice/{guild_id}", body)
    # Changelog: Temporary Voice aktualisiert
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(
                guild_id=guild_id,
                user_id=user_id,
                module="Temporary Voice",
                action="tempvoice_config_updated",
                description="Temporary Voice konfiguriert/aktiviert",
            )
    except Exception:
        logger.exception("Changelog-Logging für Temporary Voice (POST) fehlgeschlagen")
    return resp


@router.delete(
    "/tempvoice/{guild_id}",
    summary="Temporary Voice – deaktivieren (Proxy)",
    description=(
        "Leitet den Request 1:1 an die interne API weiter. Optionaler JSON‑Body wird unterstützt."
    ),
    responses={
        200: {"description": "Antwort der internen API (JSON)."},
        401: {"description": "Nicht angemeldet oder Session abgelaufen."},
        403: {"description": "Keine Berechtigung / verweigert."},
        404: {"description": "Ressource nicht gefunden."},
        502: {"description": "Kommunikationsfehler mit Astra."},
        503: {"description": "Astra vorübergehend nicht erreichbar."},
        504: {"description": "Zeitüberschreitung bei Astra."},
    },
)
async def delete_tempvoice(guild_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        # ermöglicht DELETE mit JSON-Body
        try:
            body = await request.json()
        except Exception:
            body = None
    resp = await _forward(request, "DELETE", f"/tempvoice/{guild_id}", body)
    # Changelog: Temporary Voice deaktiviert
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(
                guild_id=guild_id,
                user_id=user_id,
                module="Temporary Voice",
                action="tempvoice_disabled",
                description="Temporary Voice deaktiviert",
            )
    except Exception:
        logger.exception("Changelog-Logging für Temporary Voice (DELETE) fehlgeschlagen")
    return resp


# 2) AutoReact
@router.get("/autoreact/{guild_id}")
async def get_autoreact(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/autoreact/{guild_id}")


@router.post("/autoreact/{guild_id}")
async def post_autoreact(guild_id: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "POST", f"/autoreact/{guild_id}", body)
    # Server-Logs (Changelog) nach erfolgreicher Änderung schreiben
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            ch = (body or {}).get("channel_id")
            em = (body or {}).get("emoji")
            desc = f"AutoReact-Regel hinzugefügt (Kanal={ch}, Emoji={em})"
            await log_change(
                guild_id=guild_id,
                user_id=user_id,
                module="AutoReact",
                action="autoreact_rule_added",
                description=desc,
            )
    except Exception:
        # Logging darf die eigentliche Antwort nicht stören
        logger.exception("Changelog-Logging für AutoReact (POST) fehlgeschlagen")
    return resp


@router.delete("/autoreact/{guild_id}")
async def delete_autoreact(guild_id: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "DELETE", f"/autoreact/{guild_id}", body)
    # Server-Logs (Changelog) nach erfolgreicher Änderung schreiben
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            ch = (body or {}).get("channel_id") or request.query_params.get("channel_id")
            em = (body or {}).get("emoji") or request.query_params.get("emoji")
            desc = f"AutoReact-Regel entfernt (Kanal={ch}, Emoji={em})"
            await log_change(
                guild_id=guild_id,
                user_id=user_id,
                module="AutoReact",
                action="autoreact_rule_deleted",
                description=desc,
            )
    except Exception:
        logger.exception("Changelog-Logging für AutoReact (DELETE) fehlgeschlagen")
    return resp


# 2b) Birthday
@router.put("/birthday/{guild_id}")
async def put_birthday(guild_id: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "PUT", f"/birthday/{guild_id}", body)
    # Server-Logs: Konfiguration aktualisiert
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(
                guild_id=guild_id,
                user_id=user_id,
                module="Birthday",
                action="birthday_config_updated",
                description="Birthday-Konfiguration aktualisiert",
            )
    except Exception:
        logger.exception("Changelog-Logging für Birthday (PUT) fehlgeschlagen")
    return resp


@router.post("/birthday/{guild_id}/enabled")
async def post_birthday_enabled(guild_id: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "POST", f"/birthday/{guild_id}/enabled", body)
    # Server-Logs: Enabled toggled
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            enabled = (body or {}).get("enabled")
            desc = f"Birthday {'aktiviert' if enabled else 'deaktiviert'}"
            await log_change(
                guild_id=guild_id,
                user_id=user_id,
                module="Birthday",
                action="birthday_enabled_toggled",
                description=desc,
            )
    except Exception:
        logger.exception("Changelog-Logging für Birthday (enabled) fehlgeschlagen")
    return resp


# 3) Community Goals
@router.get("/goals/{guild_id}")
async def get_goals(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/goals/{guild_id}")


@router.get("/goals/{guild_id}/status")
async def get_goals_status(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/goals/{guild_id}/status")


@router.post("/goals/{guild_id}")
async def post_goals(guild_id: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "POST", f"/goals/{guild_id}", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            name = (body or {}).get("name") or (body or {}).get("title")
            desc = f"Goal erstellt{f' (name={name})' if name else ''}"
            await log_change(guild_id, user_id, "Community Goals", "goal_created", desc)
    except Exception:
        logger.exception("Changelog-Logging für Goals (POST create) fehlgeschlagen")
    return resp


@router.post("/goals/{guild_id}/{goal_id}/active")
async def post_goals_active(guild_id: str, goal_id: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "POST", f"/goals/{guild_id}/{goal_id}/active", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            active = (body or {}).get("active")
            state = "aktiv" if active else "inaktiv"
            desc = f"Goal-Status geändert (goal_id={goal_id}, {state})"
            await log_change(guild_id, user_id, "Community Goals", "goal_active_toggled", desc)
    except Exception:
        logger.exception("Changelog-Logging für Goals (POST active) fehlgeschlagen")
    return resp


@router.delete("/goals/{guild_id}/{goal_id}")
async def delete_goal(guild_id: str, goal_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    resp = await _forward(request, "DELETE", f"/goals/{guild_id}/{goal_id}", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            desc = f"Goal gelöscht (goal_id={goal_id})"
            await log_change(guild_id, user_id, "Community Goals", "goal_deleted", desc)
    except Exception:
        logger.exception("Changelog-Logging für Goals (DELETE) fehlgeschlagen")
    return resp


# 4) Counting
@router.get("/counting/{guild_id}")
async def get_counting(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/counting/{guild_id}")


@router.post("/counting/{guild_id}")
async def post_counting(guild_id: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "POST", f"/counting/{guild_id}", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Counting", "counting_config_updated", "Counting-Konfiguration aktualisiert")
    except Exception:
        logger.exception("Changelog-Logging für Counting (POST) fehlgeschlagen")
    return resp


@router.delete("/counting/{guild_id}")
async def delete_counting(guild_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    resp = await _forward(request, "DELETE", f"/counting/{guild_id}", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Counting", "counting_disabled", "Counting deaktiviert")
    except Exception:
        logger.exception("Changelog-Logging für Counting (DELETE) fehlgeschlagen")
    return resp


# 5) Tags
@router.get("/tags/{guild_id}")
async def get_tags(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/tags/{guild_id}")


@router.get("/tags/{guild_id}/{name}")
async def get_tag(guild_id: str, name: str, request: Request):
    return await _forward(request, "GET", f"/tags/{guild_id}/{name}")


@router.post("/tags/{guild_id}")
async def post_tag(guild_id: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "POST", f"/tags/{guild_id}", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            name = (body or {}).get("name")
            await log_change(guild_id, user_id, "Tags", "tag_created", f"Tag erstellt (name={name})")
    except Exception:
        logger.exception("Changelog-Logging für Tags (POST) fehlgeschlagen")
    return resp


@router.delete("/tags/{guild_id}")
async def delete_tag(guild_id: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "DELETE", f"/tags/{guild_id}", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            name = (body or {}).get("name") or request.query_params.get("name")
            await log_change(guild_id, user_id, "Tags", "tag_deleted", f"Tag gelöscht (name={name})")
    except Exception:
        logger.exception("Changelog-Logging für Tags (DELETE) fehlgeschlagen")
    return resp


# 6) Birthday
@router.get("/birthday/{guild_id}")
async def get_birthday(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/birthday/{guild_id}")


@router.put("/birthday/{guild_id}")
async def put_birthday(guild_id: str, request: Request):
    body = await request.json()
    return await _forward(request, "PUT", f"/birthday/{guild_id}", body)


@router.post("/birthday/{guild_id}/enabled")
async def post_birthday_enabled(guild_id: str, request: Request):
    body = await request.json()
    return await _forward(request, "POST", f"/birthday/{guild_id}/enabled", body)


# 7) Welcome / Leave
@router.get("/messages/{guild_id}/welcome")
async def get_welcome(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/messages/{guild_id}/welcome")


@router.put("/messages/{guild_id}/welcome")
async def put_welcome(guild_id: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "PUT", f"/messages/{guild_id}/welcome", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Messages", "welcome_config_updated", "Begrüßungs-Nachricht aktualisiert")
    except Exception:
        logger.exception("Changelog-Logging für Messages (PUT welcome) fehlgeschlagen")
    return resp


@router.delete("/messages/{guild_id}/welcome")
async def delete_welcome(guild_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    resp = await _forward(request, "DELETE", f"/messages/{guild_id}/welcome", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Messages", "welcome_removed", "Begrüßungs-Nachricht entfernt")
    except Exception:
        logger.exception("Changelog-Logging für Messages (DELETE welcome) fehlgeschlagen")
    return resp


@router.post("/messages/{guild_id}/welcome/test")
async def post_welcome_test(guild_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    return await _forward(request, "POST", f"/messages/{guild_id}/welcome/test", body)


@router.get("/messages/{guild_id}/leave")
async def get_leave(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/messages/{guild_id}/leave")


@router.put("/messages/{guild_id}/leave")
async def put_leave(guild_id: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "PUT", f"/messages/{guild_id}/leave", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Messages", "leave_config_updated", "Abschieds-Nachricht aktualisiert")
    except Exception:
        logger.exception("Changelog-Logging für Messages (PUT leave) fehlgeschlagen")
    return resp


@router.delete("/messages/{guild_id}/leave")
async def delete_leave(guild_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    resp = await _forward(request, "DELETE", f"/messages/{guild_id}/leave", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Messages", "leave_removed", "Abschieds-Nachricht entfernt")
    except Exception:
        logger.exception("Changelog-Logging für Messages (DELETE leave) fehlgeschlagen")
    return resp


@router.post("/messages/{guild_id}/leave/test")
async def post_leave_test(guild_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    return await _forward(request, "POST", f"/messages/{guild_id}/leave/test", body)


# 8) Giveaways
@router.get("/giveaways/{guild_id}/active")
async def get_giveaways_active(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/giveaways/{guild_id}/active")


@router.get("/giveaways/{guild_id}/ended")
async def get_giveaways_ended(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/giveaways/{guild_id}/ended")


@router.post("/giveaways/{guild_id}")
async def post_giveaway(guild_id: str, request: Request):
    body = await request.json()
    # Erstellen eines Giveaways – ggf. kein Server-Log gewünscht; wir loggen generisch "config_updated"
    resp = await _forward(request, "POST", f"/giveaways/{guild_id}", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Giveaways", "config_updated", "Giveaway erstellt/konfiguriert")
    except Exception:
        logger.exception("Changelog-Logging für Giveaways (POST create) fehlgeschlagen")
    return resp


@router.post("/giveaways/{guild_id}/{message_id}/end")
async def post_giveaway_end(guild_id: str, message_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    resp = await _forward(request, "POST", f"/giveaways/{guild_id}/{message_id}/end", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Giveaways", "giveaway_ended", f"Giveaway beendet (message_id={message_id})")
    except Exception:
        logger.exception("Changelog-Logging für Giveaways (end) fehlgeschlagen")
    return resp


@router.post("/giveaways/{guild_id}/{message_id}/cancel")
async def post_giveaway_cancel(guild_id: str, message_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    resp = await _forward(request, "POST", f"/giveaways/{guild_id}/{message_id}/cancel", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Giveaways", "giveaway_canceled", f"Giveaway abgebrochen (message_id={message_id})")
    except Exception:
        logger.exception("Changelog-Logging für Giveaways (cancel) fehlgeschlagen")
    return resp


@router.post("/giveaways/{guild_id}/{message_id}/reroll")
async def post_giveaway_reroll(guild_id: str, message_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    resp = await _forward(request, "POST", f"/giveaways/{guild_id}/{message_id}/reroll", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Giveaways", "giveaway_rerolled", f"Giveaway neu ausgelost (message_id={message_id})")
    except Exception:
        logger.exception("Changelog-Logging für Giveaways (reroll) fehlgeschlagen")
    return resp


# 9) Backups
@router.get("/backups/{guild_id}")
async def get_backups(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/backups/{guild_id}")


@router.post("/backups/{guild_id}")
async def post_backup_create(guild_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    resp = await _forward(request, "POST", f"/backups/{guild_id}", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Backups", "backup_created", "Backup erstellt")
    except Exception:
        logger.exception("Changelog-Logging für Backups (create) fehlgeschlagen")
    return resp


@router.post("/backups/{guild_id}/{code}/restore")
async def post_backup_restore(guild_id: str, code: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    resp = await _forward(request, "POST", f"/backups/{guild_id}/{code}/restore", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Backups", "backup_restored", f"Backup wiederhergestellt (code={code})")
    except Exception:
        logger.exception("Changelog-Logging für Backups (restore) fehlgeschlagen")
    return resp


@router.delete("/backups/{guild_id}/{code}")
async def delete_backup(guild_id: str, code: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    resp = await _forward(request, "DELETE", f"/backups/{guild_id}/{code}", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Backups", "backup_deleted", f"Backup gelöscht (code={code})")
    except Exception:
        logger.exception("Changelog-Logging für Backups (delete) fehlgeschlagen")
    return resp


# 10) Notifier
@router.get("/notifier/{guild_id}/subscriptions")
async def get_notifier_subscriptions(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/notifier/{guild_id}/subscriptions")


@router.post("/notifier/{guild_id}/subscriptions")
async def post_notifier_subscription(guild_id: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "POST", f"/notifier/{guild_id}/subscriptions", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Notifier", "notifier_subscription_added", "Notifier-Abo hinzugefügt")
    except Exception:
        logger.exception("Changelog-Logging für Notifier (add subscription) fehlgeschlagen")
    return resp


@router.delete("/notifier/{guild_id}/subscriptions")
async def delete_notifier_subscription(guild_id: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "DELETE", f"/notifier/{guild_id}/subscriptions", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            await log_change(guild_id, user_id, "Notifier", "notifier_subscription_removed", "Notifier-Abo entfernt")
    except Exception:
        logger.exception("Changelog-Logging für Notifier (remove subscription) fehlgeschlagen")
    return resp


@router.post("/notifier/{guild_id}/platform/{platform}/enabled")
async def post_notifier_platform_enabled(guild_id: str, platform: str, request: Request):
    body = await request.json()
    resp = await _forward(request, "POST", f"/notifier/{guild_id}/platform/{platform}/enabled", body)
    try:
        if 200 <= resp.status_code < 300:
            user_id = await _get_user_id_from_session(request)
            enabled = (body or {}).get("enabled")
            desc = f"Notifier {platform} {'aktiviert' if enabled else 'deaktiviert'}"
            await log_change(guild_id, user_id, "Notifier", "notifier_platform_enabled_toggled", desc)
    except Exception:
        logger.exception("Changelog-Logging für Notifier (platform enabled) fehlgeschlagen")
    return resp


@router.get("/giveaways/{guild_id}/{message_id}")
async def get_giveaway(guild_id: str, message_id: str, request: Request):
    return await _forward(request, "GET", f"/giveaways/{guild_id}/{message_id}")


# 9) Backups
@router.get("/backups/{guild_id}")
async def get_backups(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/backups/{guild_id}")


@router.get("/backups/{guild_id}/{code}")
async def get_backup(guild_id: str, code: str, request: Request):
    return await _forward(request, "GET", f"/backups/{guild_id}/{code}")


@router.post("/backups/{guild_id}")
async def post_backup(guild_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    return await _forward(request, "POST", f"/backups/{guild_id}", body)


@router.delete("/backups/{guild_id}/{code}")
async def delete_backup(guild_id: str, code: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    return await _forward(request, "DELETE", f"/backups/{guild_id}/{code}", body)


@router.post("/backups/{guild_id}/{code}/restore")
async def post_backup_restore(guild_id: str, code: str, request: Request):
    body = await request.json()
    return await _forward(request, "POST", f"/backups/{guild_id}/{code}/restore", body)


@router.get("/backups/{guild_id}/status")
async def get_backups_status(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/backups/{guild_id}/status")


# 10) YouTube / Twitch Notifier
@router.get("/notifier/{guild_id}/subscriptions")
async def get_notifier_subscriptions(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/notifier/{guild_id}/subscriptions")


@router.post("/notifier/{guild_id}/subscriptions")
async def post_notifier_subscriptions(guild_id: str, request: Request):
    body = await request.json()
    return await _forward(request, "POST", f"/notifier/{guild_id}/subscriptions", body)


@router.delete("/notifier/{guild_id}/subscriptions")
async def delete_notifier_subscriptions(guild_id: str, request: Request):
    body = await request.json()
    return await _forward(request, "DELETE", f"/notifier/{guild_id}/subscriptions", body)


@router.post("/notifier/{guild_id}/platform/{platform}/enabled")
async def post_notifier_platform_enabled(guild_id: str, platform: str, request: Request):
    body = await request.json()
    return await _forward(request, "POST", f"/notifier/{guild_id}/platform/{platform}/enabled", body)
