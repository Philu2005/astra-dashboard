import logging
from typing import Optional, Union

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field, validator

from app.config import settings
from app.auth.sessions import session_manager
from app.services.astra_client import astra_client, AstraApiError
from app.security import verify_same_origin

router = APIRouter(prefix="/api", tags=["Levels"])
logger = logging.getLogger("astra.levels")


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


# --- Models ---

class LevelsStatusPayload(BaseModel):
    enabled: bool


class LevelsConfigPayload(BaseModel):
    # Alle optional, werden unabhängig verarbeitet
    xp_boost: Optional[bool] = None
    xp_boost_enabled: Optional[bool] = None  # Alias wird akzeptiert
    xp_multiplier: Optional[float] = Field(default=None)
    channel_type: Optional[str] = None
    level_message: Optional[Union[str, None]] = None

    @validator("level_message")
    def _normalize_level_message(cls, v):
        # Leere Strings als None interpretieren → entspricht Reset/Entfernen
        if isinstance(v, str) and v.strip() == "":
            return None
        return v


class LevelsStylePayload(BaseModel):
    style: str

    @validator("style")
    def _not_empty(cls, v: str):
        if not v or not v.strip():
            raise ValueError("style darf nicht leer sein")
        return v


class LevelsRoleCreatePayload(BaseModel):
    role_id: Union[str, int]
    level: int = Field(ge=0)


class LevelsRoleDeletePayload(BaseModel):
    role_id: Optional[Union[str, int]] = None
    level: Optional[int] = None

    @validator("level")
    def _level_non_negative(cls, v):
        if v is not None and v < 0:
            raise ValueError("level muss >= 0 sein")
        return v

    @validator("role_id", always=True)
    def _at_least_one(cls, v, values):
        if (v is None) and (values.get("level") is None):
            raise ValueError("Es muss mindestens role_id oder level angegeben werden")
        return v


# --- Endpoints ---

@router.get("/guilds/{guild_id}/levels/status", summary="Levelsystem-Status abrufen")
async def get_levels_status(guild_id: str, request: Request):
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.get_levels_status(guild_id, user_id)
        return result
    except AstraApiError as exc:
        logger.warning("Levels-Status laden fehlgeschlagen (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)


@router.get("/guilds/{guild_id}/levels/config", summary="Levelsystem-Konfiguration abrufen")
async def get_levels_config(guild_id: str, request: Request):
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.get_levels_config(guild_id, user_id)
        return result
    except AstraApiError as exc:
        logger.warning("Levels-Config laden fehlgeschlagen (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)


@router.put("/guilds/{guild_id}/levels/status", summary="Levelsystem an/aus schalten")
async def put_levels_status(guild_id: str, payload: LevelsStatusPayload, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.put_levels_status(guild_id, user_id, {"enabled": payload.enabled})
        return result
    except AstraApiError as exc:
        logger.warning("Levels-Status fehlgeschlagen (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)


@router.put("/guilds/{guild_id}/levels/config", summary="Konfiguration des Levelsystems setzen")
async def put_levels_config(guild_id: str, payload: LevelsConfigPayload, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    body = payload.dict(exclude_unset=True)
    try:
        result = await astra_client.put_levels_config(guild_id, user_id, body)
        return result
    except AstraApiError as exc:
        logger.warning("Levels-Config fehlgeschlagen (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)


@router.put("/guilds/{guild_id}/levels/style/{user_id}", summary="Benutzer-Style für Levelkarte setzen")
async def put_levels_style(guild_id: str, user_id: str, payload: LevelsStylePayload, request: Request):
    await verify_same_origin(request)
    # Session-Überprüfung (Rechte via interner API geprüft)
    _ = await _get_user_id_from_session(request)
    try:
        result = await astra_client.put_levels_style(guild_id, _, user_id, {"style": payload.style})
        return result
    except AstraApiError as exc:
        logger.warning("Levels-Style fehlgeschlagen (guild=%s, user=%s): %s", guild_id, user_id, exc)
        raise _handle_astra_error(exc)


@router.post("/guilds/{guild_id}/levels/roles", summary="Level-Rolle hinzufügen")
async def post_levels_role(guild_id: str, payload: LevelsRoleCreatePayload, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.post_levels_role(guild_id, user_id, {"role_id": str(payload.role_id), "level": payload.level})
        return result
    except AstraApiError as exc:
        logger.warning("Level-Rolle anlegen fehlgeschlagen (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)


@router.delete("/guilds/{guild_id}/levels/roles", summary="Level-Rolle(n) entfernen")
async def delete_levels_roles(guild_id: str, payload: LevelsRoleDeletePayload, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    body: dict[str, Union[str, int]] = {}
    if payload.role_id is not None:
        body["role_id"] = str(payload.role_id)
    if payload.level is not None:
        body["level"] = int(payload.level)
    try:
        result = await astra_client.delete_levels_roles(guild_id, user_id, body)
        return result
    except AstraApiError as exc:
        logger.warning("Level-Rollen löschen fehlgeschlagen (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)
