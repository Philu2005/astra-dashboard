from typing import Callable, List

from fastapi import HTTPException, Request

from app.admin.admin_access_store import get_permissions_for_user
from app.auth.sessions import session_manager
from app.config import settings
from app.security import verify_same_origin


def _normalize_user_id(value: str) -> str:
    return str(value).strip()


def get_owner_admin_id() -> str:
    return _normalize_user_id(settings.ADMIN_DISCORD_ID)


PERMISSION_UPDATES_MANAGE = "updates_manage"
PERMISSION_SUPPORT_TICKETS = "support_tickets"
ALL_DASHBOARD_PERMISSIONS = [
    PERMISSION_UPDATES_MANAGE,
    PERMISSION_SUPPORT_TICKETS,
]


def get_additional_admin_ids() -> List[str]:
    owner_id = get_owner_admin_id()
    from app.admin.admin_access_store import get_admin_user_ids
    return [uid for uid in get_admin_user_ids() if uid != owner_id]


def get_all_admin_ids() -> List[str]:
    owner_id = get_owner_admin_id()
    extra_ids = get_additional_admin_ids()
    return [owner_id, *extra_ids]


def get_user_permissions(user_id: str) -> List[str]:
    normalized = _normalize_user_id(user_id)
    if not normalized:
        return []
    if normalized == get_owner_admin_id():
        return list(ALL_DASHBOARD_PERMISSIONS)
    return get_permissions_for_user(normalized)


def is_dashboard_admin(user_id: str) -> bool:
    return len(get_user_permissions(user_id)) > 0


def is_owner_admin(user_id: str) -> bool:
    return _normalize_user_id(user_id) == get_owner_admin_id()


async def require_dashboard_admin(request: Request):
    session_id = request.cookies.get("session_id")
    if not session_id:
        raise HTTPException(status_code=401, detail="Nicht angemeldet.")

    session = await session_manager.get_session(
        session_id,
        inactivity_timeout=settings.SESSION_INACTIVITY_TIMEOUT,
    )
    if not session:
        raise HTTPException(status_code=401, detail="Sitzung abgelaufen.")

    # CSRF-Schutz für schreibende Methoden
    if request.method not in ("GET", "HEAD", "OPTIONS"):
        await verify_same_origin(request)

    if not is_dashboard_admin(session.user_id):
        raise HTTPException(status_code=403, detail="Keine Administrator-Rechte.")

    return session


def has_dashboard_permission(user_id: str, permission: str) -> bool:
    normalized_permission = str(permission).strip()
    if not normalized_permission:
        return False
    return normalized_permission in get_user_permissions(user_id)


def require_dashboard_permission(permission: str) -> Callable:
    async def _require_permission(request: Request):
        session = await require_dashboard_admin(request)
        if not has_dashboard_permission(session.user_id, permission):
            raise HTTPException(status_code=403, detail="Keine Berechtigung für diese Aktion.")
        return session

    return _require_permission


async def require_owner_admin(request: Request):
    session = await require_dashboard_admin(request)
    if not is_owner_admin(session.user_id):
        raise HTTPException(status_code=403, detail="Nur Haupt-Admin erlaubt.")
    return session
