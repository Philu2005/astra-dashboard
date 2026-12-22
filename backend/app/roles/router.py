import logging
from typing import Optional, List, Union
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from app.config import settings
from app.auth.sessions import session_manager
from app.services.astra_client import astra_client, AstraApiError
from app.changelog.service import log_change
from app.security import verify_same_origin

router = APIRouter(prefix="/api", tags=["Roles"])
logger = logging.getLogger("astra.roles")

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

# Autorole Models
class AutoroleUpdate(BaseModel):
    join_enabled: Optional[bool] = None
    join_role_id: Optional[Union[str, int]] = None
    bot_enabled: Optional[bool] = None
    bot_role_id: Optional[Union[str, int]] = None

# Reaction Role Models
class ReactionRoleEntry(BaseModel):
    role_id: str
    label: str
    emoji: Optional[str] = None

class CreateReactionRoleRequest(BaseModel):
    channel_id: str
    style: str # "buttons" | "select"
    embed_title: str
    embed_description: Optional[str] = None
    embed_color: Optional[Union[str, int]] = None
    embed_image: Optional[str] = None
    embed_thumbnail: Optional[str] = None
    entries: List[ReactionRoleEntry]

class UpdateReactionRoleMeta(BaseModel):
    embed_title: Optional[str] = None
    embed_description: Optional[str] = None
    embed_color: Optional[Union[str, int]] = None
    embed_image: Optional[str] = None
    embed_thumbnail: Optional[str] = None
    style: Optional[str] = None  # "buttons" | "select"

class ReplaceReactionRoleEntries(BaseModel):
    entries: List[ReactionRoleEntry]

# --- Autorole Endpoints ---

@router.get("/guilds/{guild_id}/autorole", summary="Autorole-Konfiguration abrufen")
async def get_autorole(guild_id: str, request: Request):
    user_id = await _get_user_id_from_session(request)
    try:
        return await astra_client.get_autorole(guild_id, user_id)
    except AstraApiError as exc:
        logger.warning("Autorole konnte nicht geladen werden (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)

@router.put("/guilds/{guild_id}/autorole", summary="Autorole-Konfiguration aktualisieren")
async def put_autorole(guild_id: str, payload: AutoroleUpdate, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.put_autorole(guild_id, user_id, payload.dict(exclude_unset=True))
        await log_change(guild_id, user_id, "Rollen-Management", "autorole_updated", "Autorole-Konfiguration aktualisiert")
        return result
    except AstraApiError as exc:
        logger.warning("Autorole konnte nicht gespeichert werden (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)

# --- Reaction Role Endpoints ---

# Discord-Snowflake-IDs können als JSON-Number von der internen API kommen.
# JavaScript verliert bei Zahlen > 2^53 Präzision, daher hier explizit zu str casten.
_SNOWFLAKE_FIELDS = ("message_id", "channel_id", "guild_id")

def _stringify_snowflakes(data: dict) -> dict:
    """Stellt sicher, dass bekannte Snowflake-Felder als Strings serialisiert werden."""
    for key in _SNOWFLAKE_FIELDS:
        if key in data and data[key] is not None:
            data[key] = str(data[key])
    # Entries können role_id enthalten
    for entry in data.get("entries", []):
        if isinstance(entry, dict) and "role_id" in entry:
            entry["role_id"] = str(entry["role_id"])
    return data

@router.get("/guilds/{guild_id}/reactionroles", summary="Alle Reaction-Role Panels auflisten")
async def get_reaction_roles(guild_id: str, request: Request):
    user_id = await _get_user_id_from_session(request)
    try:
        data = await astra_client.get_reaction_roles(guild_id, user_id)
        for panel in data.get("panels", []):
            _stringify_snowflakes(panel)
        return data
    except AstraApiError as exc:
        logger.warning("Reaction-Roles konnten nicht geladen werden (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)

@router.get("/guilds/{guild_id}/reactionroles/{message_id}", summary="Details eines Reaction-Role Panels")
async def get_reaction_role_detail(guild_id: str, message_id: str, request: Request):
    user_id = await _get_user_id_from_session(request)
    try:
        data = await astra_client.get_reaction_role_detail(guild_id, message_id, user_id)
        if "panel" in data and isinstance(data["panel"], dict):
            _stringify_snowflakes(data["panel"])
        return data
    except AstraApiError as exc:
        logger.warning("Reaction-Role Details konnten nicht geladen werden (guild=%s, msg=%s): %s", guild_id, message_id, exc)
        raise _handle_astra_error(exc)

@router.post("/guilds/{guild_id}/reactionroles", summary="Neues Reaction-Role Panel erstellen")
async def create_reaction_role(guild_id: str, payload: CreateReactionRoleRequest, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.create_reaction_role(guild_id, user_id, payload.dict())
        _stringify_snowflakes(result)
        await log_change(guild_id, user_id, "Rollen-Management", "reactionrole_created", f"Reaction-Role Panel erstellt in Kanal {payload.channel_id}")
        return result
    except AstraApiError as exc:
        logger.warning("Reaction-Role Panel konnte nicht erstellt werden (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)

@router.put("/guilds/{guild_id}/reactionroles/{message_id}", summary="Reaction-Role Metadaten aktualisieren")
async def update_reaction_role_meta(guild_id: str, message_id: str, payload: UpdateReactionRoleMeta, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    data = payload.dict(exclude_unset=True)
    if not data:
        raise HTTPException(status_code=400, detail="Keine updatablen Felder übergeben.")
    try:
        result = await astra_client.put_reaction_role_meta(guild_id, message_id, user_id, data)
        await log_change(guild_id, user_id, "Rollen-Management", "reactionrole_meta_updated", f"Reaction-Role Meta aktualisiert (Message-ID: {message_id})")
        return result
    except AstraApiError as exc:
        logger.warning("Reaction-Role Meta konnte nicht aktualisiert werden (guild=%s, msg=%s): %s", guild_id, message_id, exc)
        raise _handle_astra_error(exc)

@router.put("/guilds/{guild_id}/reactionroles/{message_id}/entries", summary="Reaction-Role Einträge ersetzen")
async def replace_reaction_role_entries(guild_id: str, message_id: str, payload: ReplaceReactionRoleEntries, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    if not payload.entries:
        raise HTTPException(status_code=400, detail="Einträge dürfen nicht leer sein.")
    try:
        result = await astra_client.put_reaction_role_entries(guild_id, message_id, user_id, payload.dict())
        await log_change(guild_id, user_id, "Rollen-Management", "reactionrole_entries_replaced", f"Reaction-Role Einträge ersetzt (Message-ID: {message_id})")
        return result
    except AstraApiError as exc:
        logger.warning("Reaction-Role Einträge konnten nicht ersetzt werden (guild=%s, msg=%s): %s", guild_id, message_id, exc)
        raise _handle_astra_error(exc)

@router.post("/guilds/{guild_id}/reactionroles/{message_id}/refresh", summary="Reaction-Role neu anwenden (Resync)")
async def refresh_reaction_role(guild_id: str, message_id: str, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.refresh_reaction_role(guild_id, message_id, user_id)
        await log_change(guild_id, user_id, "Rollen-Management", "reactionrole_refreshed", f"Reaction-Role neu angewendet (Message-ID: {message_id})")
        return result
    except AstraApiError as exc:
        logger.warning("Reaction-Role konnte nicht neu angewendet werden (guild=%s, msg=%s): %s", guild_id, message_id, exc)
        raise _handle_astra_error(exc)

class RepublishBody(BaseModel):
    channel_id: str

@router.post("/guilds/{guild_id}/reactionroles/{message_id}/republish", summary="Reaction-Role in anderem Kanal neu veröffentlichen")
async def republish_reaction_role(guild_id: str, message_id: str, body: RepublishBody, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.republish_reaction_role(guild_id, message_id, user_id, body.channel_id)
        _stringify_snowflakes(result)
        await log_change(guild_id, user_id, "Rollen-Management", "reactionrole_republished", f"Reaction-Role neu veröffentlicht in Kanal {body.channel_id} (alt msg: {message_id})")
        return result
    except AstraApiError as exc:
        logger.warning("Reaction-Role konnte nicht neu veröffentlicht werden (guild=%s, msg=%s): %s", guild_id, message_id, exc)
        raise _handle_astra_error(exc)

@router.delete("/guilds/{guild_id}/reactionroles/{message_id}", summary="Reaction-Role Panel löschen")
async def delete_reaction_role(guild_id: str, message_id: str, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.delete_reaction_role(guild_id, message_id, user_id)
        await log_change(guild_id, user_id, "Rollen-Management", "reactionrole_deleted", f"Reaction-Role Panel gelöscht (Message-ID: {message_id})")
        return result
    except AstraApiError as exc:
        logger.warning("Reaction-Role Panel konnte nicht gelöscht werden (guild=%s, msg=%s): %s", guild_id, message_id, exc)
        raise _handle_astra_error(exc)
