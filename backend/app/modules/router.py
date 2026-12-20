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


@router.delete("/notifier/{guild_id}/subscriptions")
async def delete_notifier_subscription(guild_id: str, request: Request):
    return await _proxy("DELETE", f"/notifier/{guild_id}/subscriptions", request)


@router.get("/notifier/{guild_id}/platform/{platform}/enabled")
async def get_notifier_platform_enabled(guild_id: str, platform: str, request: Request):
    return await _proxy("GET", f"/notifier/{guild_id}/platform/{platform}/enabled", request)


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
