import logging
from typing import Any, Dict, Optional

import httpx
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import Response, JSONResponse

from app.auth.sessions import session_manager
from app.config import settings
from app.services.astra_client import astra_client, AstraApiError


logger = logging.getLogger("astra.permissions")

router = APIRouter(prefix="/api", tags=["Permissions"])


async def _require_user_id(request: Request) -> str:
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


async def _ensure_guild_access(guild_id: str, user_id: str) -> None:
    """Verifiziert, dass der Nutzer Zugriff auf die Guild hat.
    Nutzt die bestehende Bot‑API Abfrage; Fehler werden 1:1 an den Client gegeben.
    """
    try:
        await astra_client.get_server(guild_id, user_id)
    except AstraApiError as exc:
        # Erlaubte Codes unmittelbar weitergeben
        code = exc.status_code or 403
        if code in (403, 404):
            raise HTTPException(status_code=code, detail=str(exc))
        # Andere Fehler als Upstream‑Problem behandeln
        logger.warning("Guild‑Zugriffsprüfung fehlgeschlagen: %s", exc)
        raise HTTPException(status_code=424, detail="upstream_unavailable")


def _as_response(resp: httpx.Response) -> Response:
    # Content‑Type 1:1 übernehmen; Body ungeändert durchreichen
    media_type = resp.headers.get("content-type")
    return Response(content=resp.content, status_code=resp.status_code, media_type=media_type)


@router.get("/servers/{guild_id}/permissions/summary")
async def permissions_summary(request: Request, guild_id: str) -> Response:
    user_id = await _require_user_id(request)
    await _ensure_guild_access(guild_id, user_id)

    # Query‑Parameter unverändert weiterreichen (z. B. force=1)
    params: Dict[str, Any] = dict(request.query_params)

    try:
        resp = await astra_client.proxy(
            "GET",
            f"/api/servers/{guild_id}/permissions/summary",
            params=params,
            authenticated=True,
        )
        return _as_response(resp)
    except httpx.RequestError:
        return JSONResponse({"error": "upstream_unavailable"}, status_code=424)


@router.get("/servers/{guild_id}/permissions/details")
async def permissions_details(request: Request, guild_id: str) -> Response:
    user_id = await _require_user_id(request)
    await _ensure_guild_access(guild_id, user_id)

    params: Dict[str, Any] = dict(request.query_params)

    if "module" not in params:
        raise HTTPException(status_code=400, detail="missing 'module' query param")

    try:
        resp = await astra_client.proxy(
            "GET",
            f"/api/servers/{guild_id}/permissions/details",
            params=params,
            authenticated=True,
        )
        return _as_response(resp)
    except httpx.RequestError:
        return JSONResponse({"error": "upstream_unavailable"}, status_code=424)


@router.get("/servers/{guild_id}/permissions/audit")
async def permissions_audit(request: Request, guild_id: str) -> Response:
    user_id = await _require_user_id(request)
    await _ensure_guild_access(guild_id, user_id)

    params: Dict[str, Any] = dict(request.query_params)

    try:
        resp = await astra_client.proxy(
            "GET",
            f"/api/servers/{guild_id}/permissions/audit",
            params=params,
            authenticated=True,
        )
        return _as_response(resp)
    except httpx.RequestError:
        return JSONResponse({"error": "upstream_unavailable"}, status_code=424)


@router.post("/servers/{guild_id}/permissions/fix")
async def permissions_fix(request: Request, guild_id: str) -> Response:
    user_id = await _require_user_id(request)
    await _ensure_guild_access(guild_id, user_id)

    try:
        body: dict[str, Any] = (await request.json()) if request.headers.get("content-type", "").startswith("application/json") else {}
    except Exception:
        raise HTTPException(status_code=400, detail="invalid json body")

    if not isinstance(body, dict):
        raise HTTPException(status_code=400, detail="invalid json body")

    # requesterId serverseitig setzen/überschreiben
    body = {**body, "requesterId": user_id}

    try:
        resp = await astra_client.proxy(
            "POST",
            f"/api/servers/{guild_id}/permissions/fix",
            json=body,
            authenticated=True,
        )
        return _as_response(resp)
    except httpx.RequestError:
        return JSONResponse({"error": "upstream_unavailable"}, status_code=424)
