"""Proxy-Router für Bot-Module, die in der internen Flask-API (Port 5000) bereits
existieren, aber noch nicht über die Dashboard-FastAPI (Port 8000) erreichbar sind.

Jeder Endpunkt:
1. Prüft die Dashboard-Session.
2. Leitet den Request 1:1 an die interne API weiter (inkl. Body, Query-Params).
3. Gibt Status-Code und JSON-Body der internen API unverändert zurück.
"""

import logging
from typing import Any, Optional

import httpx
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse

from app.auth.sessions import session_manager
from app.config import settings
from app.services.astra_client import astra_client
from app.changelog.service import log_change
from app.security import verify_same_origin

logger = logging.getLogger("astra.modules_proxy")

router = APIRouter(tags=["Bot-Module"])


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

async def _get_user_id(request: Request) -> str:
    """Extrahiert die User-ID aus der aktiven Session."""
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


async def _proxy(
    method: str,
    path: str,
    request: Request,
    *,
    extra_params: Optional[dict[str, str]] = None,
) -> JSONResponse:
    """Generischer Proxy: leitet den Request an die interne Flask-API weiter."""
    if method in ("POST", "PUT", "PATCH", "DELETE"):
        await verify_same_origin(request)

    user_id = await _get_user_id(request)

    # Query-Parameter aus dem Original-Request übernehmen + user_id hinzufügen
    params: dict[str, Any] = dict(request.query_params)
    params["user_id"] = user_id
    if extra_params:
        params.update(extra_params)

    # JSON-Body lesen (falls vorhanden)
    body: Optional[dict[str, Any]] = None
    if method in ("POST", "PUT", "PATCH", "DELETE"):
        try:
            raw = await request.body()
            if raw:
                body = await request.json()
        except Exception:
            body = None

    try:
        resp: httpx.Response = await astra_client.proxy(
            method, path, params=params, json=body,
        )
    except httpx.ConnectError:
        raise HTTPException(status_code=503, detail="Astra ist derzeit nicht erreichbar.")
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Zeitüberschreitung bei der Verbindung zu Astra.")
    except httpx.HTTPError:
        raise HTTPException(status_code=502, detail="Kommunikationsfehler mit Astra.")

    # Response 1:1 durchreichen
    try:
        data = resp.json()
    except Exception:
        data = {"success": False, "error": "Ungültige Antwort von Astra."}

    # Nach erfolgreicher Schreiboperation Changelog-Eintrag erzeugen
    try:
        if method in ("POST", "PUT", "PATCH", "DELETE") and 200 <= resp.status_code < 300:
            guild_id = request.path_params.get("guild_id") or ""
            # user_id wurde oben bereits aus der Session gelesen
            # Achtung: sensible Werte nicht loggen – wir nutzen nur harmlose Felder
            module = None
            action = None
            desc = None

            # AutoReact: Regeln hinzufügen/entfernen
            if path.startswith("/autoreact/"):
                module = "AutoReact"
                if method == "POST":
                    action = "autoreact_rule_added"
                    ch = (body or {}).get("channel_id")
                    em = (body or {}).get("emoji")
                    desc = f"AutoReact-Regel hinzugefügt (Kanal={ch}, Emoji={em})"
                elif method == "DELETE":
                    action = "autoreact_rule_deleted"
                    ch = (body or {}).get("channel_id") or request.query_params.get("channel_id")
                    em = (body or {}).get("emoji") or request.query_params.get("emoji")
                    desc = f"AutoReact-Regel entfernt (Kanal={ch}, Emoji={em})"

            # Temporary Voice
            elif path.startswith("/tempvoice/"):
                module = "Temporary Voice"
                if method == "POST":
                    action = "tempvoice_config_updated"
                    desc = "Temporary Voice konfiguriert/aktiviert"
                elif method == "DELETE":
                    action = "tempvoice_disabled"
                    desc = "Temporary Voice deaktiviert"

            # Counting
            elif path.startswith("/counting/"):
                module = "Counting"
                if method == "POST":
                    action = "counting_config_updated"
                    desc = "Counting-Konfiguration aktualisiert"
                elif method == "DELETE":
                    action = "counting_disabled"
                    desc = "Counting deaktiviert"

            # Birthday
            elif path.startswith("/birthday/"):
                module = "Birthday"
                if method == "PUT":
                    action = "birthday_config_updated"
                    desc = "Birthday-Konfiguration aktualisiert"
                elif method == "POST" and path.endswith("/enabled"):
                    action = "birthday_enabled_toggled"
                    enabled = (body or {}).get("enabled")
                    desc = f"Birthday {'aktiviert' if enabled else 'deaktiviert'}"

            # Welcome / Leave Messages
            elif path.startswith("/messages/"):
                # Pfadform: /messages/{guild_id}/welcome|leave[/test]
                seg = path.split("/")
                kind = seg[-1]
                if kind == "test":
                    kind = seg[-2]
                module = "Messages"
                if kind in {"welcome", "leave"}:
                    prefix = "welcome" if kind == "welcome" else "leave"
                    if method in ("PUT", "PATCH"):
                        action = f"{prefix}_config_updated"
                        desc = ("Begrüßungs-Nachricht aktualisiert" if prefix == "welcome"
                                else "Abschieds-Nachricht aktualisiert")
                    elif method == "DELETE":
                        action = f"{prefix}_removed"
                        desc = ("Begrüßungs-Nachricht entfernt" if prefix == "welcome"
                                else "Abschieds-Nachricht entfernt")

            # Tags
            elif path.startswith("/tags/"):
                module = "Tags"
                if method == "POST":
                    action = "tag_created"
                    name = (body or {}).get("name")
                    desc = f"Tag erstellt (name={name})"
                elif method == "DELETE":
                    action = "tag_deleted"
                    name = (body or {}).get("name") or request.query_params.get("name")
                    desc = f"Tag gelöscht (name={name})"

            # Backups
            elif path.startswith("/backups/"):
                module = "Backups"
                if method == "POST" and path.count("/") == 3:
                    # /backups/{guild_id}
                    action = "backup_created"
                    desc = "Backup erstellt"
                elif method == "POST" and path.endswith("/restore"):
                    action = "backup_restored"
                    code = request.path_params.get("code") or "?"
                    desc = f"Backup wiederhergestellt (code={code})"
                elif method == "DELETE":
                    action = "backup_deleted"
                    code = request.path_params.get("code") or "?"
                    desc = f"Backup gelöscht (code={code})"

            # Notifier
            elif path.startswith("/notifier/"):
                module = "Notifier"

                if path.endswith("/subscriptions/enabled") and method == "POST":
                    action = "notifier_subscription_enabled_toggled"
                    platform = (body or {}).get("platform", "unknown")
                    enabled = (body or {}).get("enabled")
                    desc = (
                        f"Notifier-Abonnement auf {platform} "
                        f"{'aktiviert' if enabled is True else 'deaktiviert'}"
                    )

                elif "/subscriptions" in path:
                    if method == "POST":
                        action = "notifier_subscription_added"
                        desc = "Notifier-Abo hinzugefügt"
                    elif method == "PATCH":
                        action = "notifier_subscription_updated"
                        desc = "Notifier-Abo bearbeitet"
                    elif method == "DELETE":
                        action = "notifier_subscription_removed"
                        desc = "Notifier-Abo entfernt"

                elif "/platform/" in path and path.endswith("/enabled") and method == "POST":
                    action = "notifier_platform_enabled_toggled"
                    platform = request.path_params.get("platform") or request.query_params.get("platform")
                    enabled = (body or {}).get("enabled")
                    desc = f"Notifier {platform} {'aktiviert' if enabled else 'deaktiviert'}"

            # Community Goals
            elif path.startswith("/goals/"):
                module = "Community Goals"
                segments = path.strip("/").split("/")
                # Pfade: /goals/{guild_id} (POST create)
                #        /goals/{guild_id}/{goal_id}/active (POST toggle)
                #        /goals/{guild_id}/{goal_id} (DELETE)
                if method == "POST" and len(segments) == 2:
                    action = "goal_created"
                    name = (body or {}).get("name") or (body or {}).get("title")
                    desc = f"Goal erstellt{f' (name={name})' if name else ''}"
                elif method == "POST" and len(segments) == 4 and segments[-1] == "active":
                    action = "goal_active_toggled"
                    goal_id = request.path_params.get("goal_id") or (segments[2] if len(segments) > 2 else None)
                    active = (body or {}).get("active")
                    state = "aktiv" if active else "inaktiv"
                    desc = f"Goal-Status geändert (goal_id={goal_id}, {state})"
                elif method == "DELETE" and len(segments) == 3:
                    action = "goal_deleted"
                    goal_id = request.path_params.get("goal_id") or (segments[2] if len(segments) > 2 else None)
                    desc = f"Goal gelöscht (goal_id={goal_id})"

            # Giveaways
            elif path.startswith("/giveaways/"):
                module = "Giveaways"
                # Pfade: /giveaways/{guild_id}/{message_id}/(end|cancel|reroll) [POST]
                segments = path.strip("/").split("/")
                action_map = {
                    "end": "giveaway_ended",
                    "cancel": "giveaway_canceled",
                    "reroll": "giveaway_rerolled",
                }
                if method == "POST" and len(segments) == 4 and segments[-1] in action_map:
                    op = segments[-1]
                    action = action_map[op]
                    message_id = request.path_params.get("message_id") or (segments[2] if len(segments) > 2 else None)
                    if op == "end":
                        desc = f"Giveaway beendet (message_id={message_id})"
                    elif op == "cancel":
                        desc = f"Giveaway abgebrochen (message_id={message_id})"
                    elif op == "reroll":
                        desc = f"Giveaway neu ausgelost (message_id={message_id})"

            # Falls ein konkreter Fall erkannt wurde → schreiben
            if module and action and guild_id:
                await log_change(
                    guild_id=guild_id,
                    user_id=user_id,
                    module=module,
                    action=action,
                    description=desc or action,
                )
    except Exception:
        # Fehler im Changelog dürfen nie die Antwort blockieren
        logger.exception("Changelog-Logging im Module-Proxy fehlgeschlagen")

    return JSONResponse(status_code=resp.status_code, content=data)


# ===========================================================================
# Temporary Voice
# ===========================================================================

@router.get("/tempvoice/{guild_id}")
async def get_tempvoice(guild_id: str, request: Request):
    return await _proxy("GET", f"/tempvoice/{guild_id}", request)


@router.post("/tempvoice/{guild_id}")
async def post_tempvoice(guild_id: str, request: Request):
    return await _proxy("POST", f"/tempvoice/{guild_id}", request)


@router.delete("/tempvoice/{guild_id}")
async def delete_tempvoice(guild_id: str, request: Request):
    return await _proxy("DELETE", f"/tempvoice/{guild_id}", request)


# ===========================================================================
# AutoReact
# ===========================================================================

@router.get("/autoreact/{guild_id}")
async def get_autoreact(guild_id: str, request: Request):
    return await _proxy("GET", f"/autoreact/{guild_id}", request)


@router.post("/autoreact/{guild_id}")
async def post_autoreact(guild_id: str, request: Request):
    return await _proxy("POST", f"/autoreact/{guild_id}", request)


@router.delete("/autoreact/{guild_id}")
async def delete_autoreact(guild_id: str, request: Request):
    return await _proxy("DELETE", f"/autoreact/{guild_id}", request)


# ===========================================================================
# Community Goals
# ===========================================================================

@router.get("/goals/{guild_id}/status")
async def get_goals_status(guild_id: str, request: Request):
    return await _proxy("GET", f"/goals/{guild_id}/status", request)


@router.get("/goals/{guild_id}")
async def get_goals(guild_id: str, request: Request):
    return await _proxy("GET", f"/goals/{guild_id}", request)


@router.post("/goals/{guild_id}/{goal_id}/active")
async def post_goal_active(guild_id: str, goal_id: str, request: Request):
    return await _proxy("POST", f"/goals/{guild_id}/{goal_id}/active", request)


@router.patch("/goals/{guild_id}/{goal_id}")
async def patch_goal(guild_id: str, goal_id: str, request: Request):
    return await _proxy("PATCH", f"/goals/{guild_id}/{goal_id}", request)


@router.post("/goals/{guild_id}/{goal_id}/finish")
async def finish_goal(guild_id: str, goal_id: str, request: Request):
    return await _proxy("POST", f"/goals/{guild_id}/{goal_id}/finish", request)


@router.post("/goals/{guild_id}")
async def post_goal(guild_id: str, request: Request):
    return await _proxy("POST", f"/goals/{guild_id}", request)


@router.delete("/goals/{guild_id}/{goal_id}")
async def delete_goal(guild_id: str, goal_id: str, request: Request):
    return await _proxy("DELETE", f"/goals/{guild_id}/{goal_id}", request)


# ===========================================================================
# Counting
# ===========================================================================

@router.get("/counting/{guild_id}")
async def get_counting(guild_id: str, request: Request):
    return await _proxy("GET", f"/counting/{guild_id}", request)


@router.post("/counting/{guild_id}")
async def post_counting(guild_id: str, request: Request):
    return await _proxy("POST", f"/counting/{guild_id}", request)


@router.delete("/counting/{guild_id}")
async def delete_counting(guild_id: str, request: Request):
    return await _proxy("DELETE", f"/counting/{guild_id}", request)


# ===========================================================================
# Tags
# ===========================================================================

@router.get("/tags/{guild_id}/{name}")
async def get_tag(guild_id: str, name: str, request: Request):
    return await _proxy("GET", f"/tags/{guild_id}/{name}", request)


@router.get("/tags/{guild_id}")
async def get_tags(guild_id: str, request: Request):
    return await _proxy("GET", f"/tags/{guild_id}", request)


@router.post("/tags/{guild_id}")
async def post_tag(guild_id: str, request: Request):
    return await _proxy("POST", f"/tags/{guild_id}", request)


@router.delete("/tags/{guild_id}")
async def delete_tag(guild_id: str, request: Request):
    return await _proxy("DELETE", f"/tags/{guild_id}", request)


# ===========================================================================
# Birthday
# ===========================================================================

@router.get("/birthday/{guild_id}")
async def get_birthday(guild_id: str, request: Request):
    return await _proxy("GET", f"/birthday/{guild_id}", request)


@router.put("/birthday/{guild_id}")
async def put_birthday(guild_id: str, request: Request):
    return await _proxy("PUT", f"/birthday/{guild_id}", request)


@router.post("/birthday/{guild_id}/enabled")
async def post_birthday_enabled(guild_id: str, request: Request):
    return await _proxy("POST", f"/birthday/{guild_id}/enabled", request)


# ===========================================================================
# Welcome / Leave
# ===========================================================================

@router.get("/messages/{guild_id}/welcome")
async def get_welcome(guild_id: str, request: Request):
    return await _proxy("GET", f"/messages/{guild_id}/welcome", request)


@router.put("/messages/{guild_id}/welcome")
async def put_welcome(guild_id: str, request: Request):
    return await _proxy("PUT", f"/messages/{guild_id}/welcome", request)


@router.patch("/messages/{guild_id}/welcome")
async def patch_welcome(guild_id: str, request: Request):
    return await _proxy("PATCH", f"/messages/{guild_id}/welcome", request)


@router.delete("/messages/{guild_id}/welcome")
async def delete_welcome(guild_id: str, request: Request):
    return await _proxy("DELETE", f"/messages/{guild_id}/welcome", request)


@router.post("/messages/{guild_id}/welcome/test")
async def post_welcome_test(guild_id: str, request: Request):
    return await _proxy("POST", f"/messages/{guild_id}/welcome/test", request)


@router.get("/messages/{guild_id}/leave")
async def get_leave(guild_id: str, request: Request):
    return await _proxy("GET", f"/messages/{guild_id}/leave", request)


@router.put("/messages/{guild_id}/leave")
async def put_leave(guild_id: str, request: Request):
    return await _proxy("PUT", f"/messages/{guild_id}/leave", request)


@router.patch("/messages/{guild_id}/leave")
async def patch_leave(guild_id: str, request: Request):
    return await _proxy("PATCH", f"/messages/{guild_id}/leave", request)


@router.delete("/messages/{guild_id}/leave")
async def delete_leave(guild_id: str, request: Request):
    return await _proxy("DELETE", f"/messages/{guild_id}/leave", request)


@router.post("/messages/{guild_id}/leave/test")
async def post_leave_test(guild_id: str, request: Request):
    return await _proxy("POST", f"/messages/{guild_id}/leave/test", request)


# ===========================================================================
# Giveaways
# ===========================================================================

@router.get("/giveaways/{guild_id}/active")
async def get_giveaways_active(guild_id: str, request: Request):
    return await _proxy("GET", f"/giveaways/{guild_id}/active", request)


@router.get("/giveaways/{guild_id}/ended")
async def get_giveaways_ended(guild_id: str, request: Request):
    return await _proxy("GET", f"/giveaways/{guild_id}/ended", request)


@router.post("/giveaways/{guild_id}/{message_id}/end")
async def post_giveaway_end(guild_id: str, message_id: str, request: Request):
    return await _proxy("POST", f"/giveaways/{guild_id}/{message_id}/end", request)


@router.post("/giveaways/{guild_id}/{message_id}/cancel")
async def post_giveaway_cancel(guild_id: str, message_id: str, request: Request):
    return await _proxy("POST", f"/giveaways/{guild_id}/{message_id}/cancel", request)


@router.post("/giveaways/{guild_id}/{message_id}/reroll")
async def post_giveaway_reroll(guild_id: str, message_id: str, request: Request):
    return await _proxy("POST", f"/giveaways/{guild_id}/{message_id}/reroll", request)


@router.get("/giveaways/{guild_id}/{message_id}")
async def get_giveaway_detail(guild_id: str, message_id: str, request: Request):
    return await _proxy("GET", f"/giveaways/{guild_id}/{message_id}", request)


@router.post("/giveaways/{guild_id}")
async def post_giveaway(guild_id: str, request: Request):
    return await _proxy("POST", f"/giveaways/{guild_id}", request)


# ===========================================================================
# Backups
# ===========================================================================

@router.get("/backups/{guild_id}/status")
async def get_backups_status(guild_id: str, request: Request):
    return await _proxy("GET", f"/backups/{guild_id}/status", request)


@router.get("/backups/{guild_id}/{code}")
async def get_backup_detail(guild_id: str, code: str, request: Request):
    return await _proxy("GET", f"/backups/{guild_id}/{code}", request)


@router.post("/backups/{guild_id}/{code}/restore")
async def post_backup_restore(guild_id: str, code: str, request: Request):
    return await _proxy("POST", f"/backups/{guild_id}/{code}/restore", request)


@router.delete("/backups/{guild_id}/{code}")
async def delete_backup(guild_id: str, code: str, request: Request):
    return await _proxy("DELETE", f"/backups/{guild_id}/{code}", request)


@router.get("/backups/{guild_id}")
async def get_backups(guild_id: str, request: Request):
    return await _proxy("GET", f"/backups/{guild_id}", request)


@router.post("/backups/{guild_id}")
async def post_backup(guild_id: str, request: Request):
    return await _proxy("POST", f"/backups/{guild_id}", request)


# ===========================================================================
# YouTube / Twitch Notifier
# ===========================================================================

@router.get("/notifier/{guild_id}/subscriptions")
async def get_notifier_subscriptions(guild_id: str, request: Request):
    return await _proxy("GET", f"/notifier/{guild_id}/subscriptions", request)


@router.post("/notifier/{guild_id}/subscriptions")
async def post_notifier_subscription(guild_id: str, request: Request):
    return await _proxy("POST", f"/notifier/{guild_id}/subscriptions", request)



@router.patch("/notifier/{guild_id}/subscriptions")
async def patch_notifier_subscription(guild_id: str, request: Request):
    if request.headers.get("content-type", "").split(";")[0].strip().lower() != "application/json":
        raise HTTPException(status_code=415, detail="Content-Type muss application/json sein.")

    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Ungültiger JSON-Body.")

    if not isinstance(body, dict):
        raise HTTPException(status_code=400, detail="Ungültiger Request-Body.")
    if body.get("platform") not in {"youtube", "twitch"}:
        raise HTTPException(status_code=400, detail="Ungültige Plattform.")

    for key in ("old_channel_id", "channel_id"):
        value = body.get(key)
        if isinstance(value, bool) or not str(value or "").isdigit() or int(value) <= 0:
            raise HTTPException(status_code=400, detail=f"Ungültige {key}.")

    for key in ("old_content_id", "content_id"):
        value = body.get(key)
        if not isinstance(value, str) or not value.strip() or len(value.strip()) > 255:
            raise HTTPException(status_code=400, detail=f"{key} fehlt oder ist ungültig.")

    role_id = body.get("ping_role_id")
    if role_id is not None and (
        isinstance(role_id, bool) or not str(role_id).isdigit() or int(role_id) <= 0
    ):
        raise HTTPException(status_code=400, detail="Ungültige ping_role_id.")

    return await _proxy("PATCH", f"/notifier/{guild_id}/subscriptions", request)


@router.delete("/notifier/{guild_id}/subscriptions")
async def delete_notifier_subscription(guild_id: str, request: Request):
    return await _proxy("DELETE", f"/notifier/{guild_id}/subscriptions", request)


@router.get("/notifier/{guild_id}/platform/{platform}/enabled")
async def get_notifier_platform_enabled(guild_id: str, platform: str, request: Request):
    return await _proxy("GET", f"/notifier/{guild_id}/platform/{platform}/enabled", request)

@router.post("/notifier/{guild_id}/subscriptions/enabled")
async def post_notifier_subscription_enabled(guild_id: str, request: Request):
    if request.headers.get("content-type", "").split(";")[0].strip().lower() != "application/json":
        raise HTTPException(status_code=415, detail="Content-Type muss application/json sein.")

    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Ungültiger JSON-Body.")

    if not isinstance(body, dict):
        raise HTTPException(status_code=400, detail="Ungültiger Request-Body.")

    platform = body.get("platform")
    if platform not in {"youtube", "twitch"}:
        raise HTTPException(status_code=400, detail="Ungültige Plattform.")

    enabled = body.get("enabled")
    if type(enabled) is not bool:
        raise HTTPException(status_code=400, detail="enabled muss ein Boolean sein.")

    channel_id = body.get("channel_id")
    if isinstance(channel_id, bool) or not str(channel_id or "").isdigit():
        raise HTTPException(status_code=400, detail="Ungültige channel_id.")

    content_id = body.get("content_id")
    if not isinstance(content_id, str) or not content_id.strip():
        raise HTTPException(status_code=400, detail="content_id fehlt.")

    return await _proxy(
        "POST",
        f"/notifier/{guild_id}/subscriptions/enabled",
        request,
    )

@router.get("/notifier/{guild_id}/platform/{platform}/resolve")
async def get_notifier_resolve_content_name(guild_id: str, platform: str, request: Request):
    if platform not in {"youtube", "twitch"}:
        raise HTTPException(status_code=400, detail="Ungültige Plattform.")

    content_id = request.query_params.get("content_id", "").strip()
    if not content_id:
        raise HTTPException(status_code=400, detail="content_id fehlt.")

    return await _proxy(
        "GET",
        f"/notifier/{guild_id}/platform/{platform}/resolve",
        request,
    )


@router.post("/notifier/{guild_id}/platform/{platform}/enabled")
async def post_notifier_platform_enabled(guild_id: str, platform: str, request: Request):
    return await _proxy("POST", f"/notifier/{guild_id}/platform/{platform}/enabled", request)

