import logging
from typing import Any, Optional

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import Response

from app.auth.sessions import session_manager
from app.config import settings
from app.services.astra_client import astra_client, AstraApiError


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
@router.get("/tempvoice/{guild_id}")
async def get_tempvoice(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/tempvoice/{guild_id}")


@router.post("/tempvoice/{guild_id}")
async def post_tempvoice(guild_id: str, request: Request):
    body = (await request.json()) if request.headers.get("content-type", "").startswith("application/json") else None
    return await _forward(request, "POST", f"/tempvoice/{guild_id}", body)


@router.delete("/tempvoice/{guild_id}")
async def delete_tempvoice(guild_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        # ermöglicht DELETE mit JSON-Body
        try:
            body = await request.json()
        except Exception:
            body = None
    return await _forward(request, "DELETE", f"/tempvoice/{guild_id}", body)


# 2) AutoReact
@router.get("/autoreact/{guild_id}")
async def get_autoreact(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/autoreact/{guild_id}")


@router.post("/autoreact/{guild_id}")
async def post_autoreact(guild_id: str, request: Request):
    body = await request.json()
    return await _forward(request, "POST", f"/autoreact/{guild_id}", body)


@router.delete("/autoreact/{guild_id}")
async def delete_autoreact(guild_id: str, request: Request):
    body = await request.json()
    return await _forward(request, "DELETE", f"/autoreact/{guild_id}", body)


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
    return await _forward(request, "POST", f"/goals/{guild_id}", body)


@router.post("/goals/{guild_id}/{goal_id}/active")
async def post_goals_active(guild_id: str, goal_id: str, request: Request):
    body = await request.json()
    return await _forward(request, "POST", f"/goals/{guild_id}/{goal_id}/active", body)


@router.delete("/goals/{guild_id}/{goal_id}")
async def delete_goal(guild_id: str, goal_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    return await _forward(request, "DELETE", f"/goals/{guild_id}/{goal_id}", body)


# 4) Counting
@router.get("/counting/{guild_id}")
async def get_counting(guild_id: str, request: Request):
    return await _forward(request, "GET", f"/counting/{guild_id}")


@router.post("/counting/{guild_id}")
async def post_counting(guild_id: str, request: Request):
    body = await request.json()
    return await _forward(request, "POST", f"/counting/{guild_id}", body)


@router.delete("/counting/{guild_id}")
async def delete_counting(guild_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    return await _forward(request, "DELETE", f"/counting/{guild_id}", body)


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
    return await _forward(request, "POST", f"/tags/{guild_id}", body)


@router.delete("/tags/{guild_id}")
async def delete_tag(guild_id: str, request: Request):
    body = await request.json()
    return await _forward(request, "DELETE", f"/tags/{guild_id}", body)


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
    return await _forward(request, "PUT", f"/messages/{guild_id}/welcome", body)


@router.delete("/messages/{guild_id}/welcome")
async def delete_welcome(guild_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    return await _forward(request, "DELETE", f"/messages/{guild_id}/welcome", body)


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
    return await _forward(request, "PUT", f"/messages/{guild_id}/leave", body)


@router.delete("/messages/{guild_id}/leave")
async def delete_leave(guild_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    return await _forward(request, "DELETE", f"/messages/{guild_id}/leave", body)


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
    return await _forward(request, "POST", f"/giveaways/{guild_id}", body)


@router.post("/giveaways/{guild_id}/{message_id}/end")
async def post_giveaway_end(guild_id: str, message_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    return await _forward(request, "POST", f"/giveaways/{guild_id}/{message_id}/end", body)


@router.post("/giveaways/{guild_id}/{message_id}/cancel")
async def post_giveaway_cancel(guild_id: str, message_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    return await _forward(request, "POST", f"/giveaways/{guild_id}/{message_id}/cancel", body)


@router.post("/giveaways/{guild_id}/{message_id}/reroll")
async def post_giveaway_reroll(guild_id: str, message_id: str, request: Request):
    body = None
    if request.headers.get("content-type", "").startswith("application/json"):
        try:
            body = await request.json()
        except Exception:
            body = None
    return await _forward(request, "POST", f"/giveaways/{guild_id}/{message_id}/reroll", body)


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
