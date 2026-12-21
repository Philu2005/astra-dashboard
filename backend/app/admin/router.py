from datetime import datetime
import logging
from typing import List, Optional

import httpx
from pydantic import BaseModel
from fastapi import APIRouter, HTTPException, Depends

from app.admin.updates_store import (
    get_all_updates,
    get_update as store_get_update,
    create_update as store_create_update,
    update_update as store_update_update,
    delete_update as store_delete_update,
)
from app.admin.admin_access_store import (
    add_admin_user_id,
    get_admin_assignments,
    remove_admin_user_id,
    upsert_admin_assignment,
)
from app.admin.permissions import (
    ALL_DASHBOARD_PERMISSIONS,
    PERMISSION_UPDATES_MANAGE,
    get_user_permissions,
    get_all_admin_ids,
    get_owner_admin_id,
    is_owner_admin,
    require_dashboard_admin,
    require_dashboard_permission,
    require_owner_admin,
)
from app.services.astra_client import astra_client

router = APIRouter(prefix="/api/admin", tags=["Admin"])
logger = logging.getLogger("astra.admin")

class UpdateSection(BaseModel):
    title: str
    content: str
    list: Optional[List[str]] = None

class UpdateCreate(BaseModel):
    id: str
    title: str
    description: str
    category: str
    illustration: str = "dashboard"
    tags: List[str]
    readTime: str = "2 Min. Lesezeit"
    detailHeadline: str
    detailIntro: str
    sections: List[UpdateSection]
    highlights: List[str]
    closingSentence: str
    author_name: str = "Astra Developer"
    author_role: str = "Developer"
    scheduledDate: Optional[str] = None
    date: Optional[str] = None
    isFeatured: bool = False

class AdminUserCreate(BaseModel):
    user_id: str


class AdminUserPermissionsPayload(BaseModel):
    user_id: str
    permissions: List[str]


class DiscordProfileResolvePayload(BaseModel):
    user_ids: List[str]


def _normalize_permissions(permissions: List[str]) -> List[str]:
    valid_permissions = set(ALL_DASHBOARD_PERMISSIONS)
    normalized: List[str] = []
    for permission in permissions:
        value = str(permission).strip()
        if value and value in valid_permissions and value not in normalized:
            normalized.append(value)
    return normalized


def _serialize_admin_assignments() -> List[dict]:
    assignments = []
    for entry in get_admin_assignments():
        assignments.append(
            {
                "user_id": entry.get("user_id", ""),
                "permissions": entry.get("permissions", []),
            }
        )
    return assignments


def _default_avatar_url(discord_user_id: str) -> str:
    try:
        index = (int(discord_user_id) >> 22) % 6
    except (TypeError, ValueError):
        index = 0
    return f"https://cdn.discordapp.com/embed/avatars/{index}.png"


def _profile_payload(
    discord_user_id: str,
    display_name: Optional[str] = None,
    username: Optional[str] = None,
    global_name: Optional[str] = None,
    avatar_url: Optional[str] = None,
) -> dict:
    return {
        "user_id": discord_user_id,
        "display_name": display_name,
        "username": username,
        "global_name": global_name,
        "avatar_url": avatar_url or _default_avatar_url(discord_user_id),
    }


async def _resolve_profile_via_internal_api(discord_user_id: str) -> dict:
    fallback = _profile_payload(discord_user_id)

    try:
        response: httpx.Response = await astra_client.proxy(
            "GET",
            f"/discord/users/{discord_user_id}/profile",
        )
    except httpx.ConnectError:
        logger.warning("Astra Internal API nicht erreichbar bei Profilauflösung für User %s", discord_user_id)
        return fallback
    except httpx.TimeoutException:
        logger.warning("Timeout bei Profilauflösung über Astra Internal API für User %s", discord_user_id)
        return fallback
    except httpx.HTTPError as exc:
        logger.warning(
            "HTTP-Fehler bei Profilauflösung über Astra Internal API für User %s (%s)",
            discord_user_id,
            exc.__class__.__name__,
        )
        return fallback

    status_code = response.status_code
    if status_code == 200:
        try:
            data = response.json()
        except ValueError:
            logger.warning("Ungültige JSON-Antwort bei Profilauflösung für User %s", discord_user_id)
            return fallback

        profile_data = data.get("profile") if isinstance(data, dict) else None
        if not isinstance(profile_data, dict):
            logger.warning("Unerwartetes Antwortformat bei Profilauflösung für User %s", discord_user_id)
            return fallback

        return _profile_payload(
            discord_user_id,
            display_name=profile_data.get("display_name"),
            username=profile_data.get("username"),
            global_name=profile_data.get("global_name"),
            avatar_url=profile_data.get("avatar_url"),
        )

    if status_code == 400:
        logger.info("Internal API meldet ungültige User-ID bei Profilauflösung: %s", discord_user_id)
        return fallback

    if status_code in (401, 403):
        logger.error("Internal API Auth/Berechtigungsfehler (%s) bei Profilauflösung für User %s", status_code, discord_user_id)
        return fallback

    if status_code == 404:
        logger.info("Kein Discord-Profil gefunden für User %s", discord_user_id)
        return fallback

    if status_code == 503:
        logger.warning("Internal API/IPC nicht verfügbar bei Profilauflösung für User %s", discord_user_id)
        return fallback

    logger.warning("Unerwarteter Status %s bei Profilauflösung für User %s", status_code, discord_user_id)
    return fallback

def _update_from_model(update: UpdateCreate) -> dict:
    """Convert Pydantic model to dict for storage."""
    date_str = update.date if update.date else datetime.now().strftime("%d. %b %Y")
    sections = []
    for s in update.sections:
        section = {"title": s.title, "content": s.content}
        if s.list:
            section["list"] = s.list
        sections.append(section)

    return {
        "id": update.id,
        "title": update.title,
        "description": update.description,
        "category": update.category,
        "illustration": update.illustration,
        "date": date_str,
        "tags": update.tags,
        "readTime": update.readTime,
        "author": {
            "name": update.author_name,
            "role": update.author_role,
        },
        "detailHeadline": update.detailHeadline,
        "detailIntro": update.detailIntro,
        "sections": sections,
        "highlights": update.highlights,
        "closingSentence": update.closingSentence,
        "isFeatured": update.isFeatured,
        "scheduledDate": update.scheduledDate,
    }

@router.post("/updates")
async def create_update(update: UpdateCreate, session = Depends(require_dashboard_permission(PERMISSION_UPDATES_MANAGE))):
    data = _update_from_model(update)
    try:
        result = store_create_update(data)
        return {"success": True, "message": "Update erfolgreich erstellt.", "is_edit": False}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/updates/{update_id}")
async def update_existing_update(update_id: str, update: UpdateCreate, session = Depends(require_dashboard_permission(PERMISSION_UPDATES_MANAGE))):
    data = _update_from_model(update)
    try:
        result = store_update_update(update_id, data)
        return {"success": True, "message": "Update erfolgreich aktualisiert.", "is_edit": True}
    except ValueError as e:
        message = str(e)
        if "existiert bereits" in message:
            raise HTTPException(status_code=409, detail=message)
        raise HTTPException(status_code=404, detail=message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/updates/{update_id}")
async def delete_update(update_id: str, session = Depends(require_dashboard_permission(PERMISSION_UPDATES_MANAGE))):
    try:
        deleted = store_delete_update(update_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Update nicht gefunden.")
        return {"success": True, "message": "Update erfolgreich gelöscht."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/updates/{update_id}")
async def get_update(update_id: str, session = Depends(require_dashboard_permission(PERMISSION_UPDATES_MANAGE))):
    data = store_get_update(update_id)
    if not data:
        raise HTTPException(status_code=404, detail="Update nicht gefunden.")
    
    # Flatten author for admin form compatibility
    author = data.get("author", {})
    return {
        **data,
        "author_name": author.get("name", "Astra Developer"),
        "author_role": author.get("role", "Developer"),
    }

@router.get("/updates")
async def list_updates(session = Depends(require_dashboard_permission(PERMISSION_UPDATES_MANAGE))):
    updates = get_all_updates()
    return [
        {
            "id": u.get("id"),
            "title": u.get("title"),
            "date": u.get("date"),
            "isFeatured": u.get("isFeatured", False),
        }
        for u in updates
    ]


@router.get("/admins")
async def list_dashboard_admins(session=Depends(require_owner_admin)):
    return {
        "admins": get_all_admin_ids(),
        "ownerId": get_owner_admin_id(),
        "permissionsCatalog": ALL_DASHBOARD_PERMISSIONS,
        "assignments": _serialize_admin_assignments(),
    }


@router.post("/admins")
async def add_dashboard_admin(payload: AdminUserCreate, session=Depends(require_owner_admin)):
    user_id = payload.user_id.strip()
    if not user_id:
        raise HTTPException(status_code=400, detail="User-ID ist erforderlich.")
    if not user_id.isdigit():
        raise HTTPException(status_code=400, detail="User-ID muss numerisch sein.")

    admins = add_admin_user_id(user_id)
    return {"success": True, "additionalAdmins": admins, "assignments": _serialize_admin_assignments()}


@router.put("/admins/{user_id}/permissions")
async def set_dashboard_admin_permissions(user_id: str, payload: AdminUserPermissionsPayload, session=Depends(require_owner_admin)):
    target_user_id = user_id.strip()
    payload_user_id = payload.user_id.strip()

    if not target_user_id or not payload_user_id or target_user_id != payload_user_id:
        raise HTTPException(status_code=400, detail="User-ID ist ungültig.")
    if target_user_id == get_owner_admin_id():
        raise HTTPException(status_code=400, detail="Berechtigungen des Haupt-Admins können nicht geändert werden.")

    permissions = _normalize_permissions(payload.permissions)
    upsert_admin_assignment(target_user_id, permissions)
    return {"success": True, "assignments": _serialize_admin_assignments()}


@router.delete("/admins/{user_id}")
async def remove_dashboard_admin(user_id: str, session=Depends(require_owner_admin)):
    user_id = user_id.strip()
    if user_id == get_owner_admin_id():
        raise HTTPException(status_code=400, detail="Haupt-Admin kann nicht entfernt werden.")

    admins = remove_admin_user_id(user_id)
    return {"success": True, "additionalAdmins": admins, "assignments": _serialize_admin_assignments()}


@router.post("/admins/resolve-profiles")
async def resolve_admin_profiles(payload: DiscordProfileResolvePayload, session=Depends(require_owner_admin)):
    ids = []
    for user_id in payload.user_ids:
        normalized = str(user_id).strip()
        if normalized and normalized.isdigit() and normalized not in ids:
            ids.append(normalized)

    profiles: List[dict] = []
    for user_id in ids:
        profiles.append(await _resolve_profile_via_internal_api(user_id))

    return {"profiles": profiles}


@router.get("/me/permissions")
async def my_admin_permissions(session=Depends(require_dashboard_admin)):
    return {
        "isOwner": is_owner_admin(session.user_id),
        "permissions": get_user_permissions(session.user_id),
        "permissionsCatalog": ALL_DASHBOARD_PERMISSIONS,
    }
