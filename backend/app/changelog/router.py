import logging
from fastapi import APIRouter, HTTPException, Request, Query

from app.config import settings
from app.auth.sessions import session_manager
from app.changelog.service import get_changelog

router = APIRouter(prefix="/api", tags=["Changelog"])
logger = logging.getLogger("astra.changelog")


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


@router.get(
    "/changelog/{guild_id}",
    summary="Serverbezogene Änderungen abrufen",
    description="Gibt die letzten Changelog-Einträge (paginiert) für einen Server zurück.",
    responses={
        200: {"description": "Einträge geliefert.", "content": {"application/json": {"example": {"success": True, "entries": [{"module": "Moderation", "action": "blacklist_status_changed", "description": "Blacklist aktiviert", "created_at": "2026-12-20T20:54:00Z"}]}}}},
        401: {"description": "Nicht angemeldet oder Session abgelaufen."},
        500: {"description": "Changelog konnte nicht geladen werden."},
    },
)
async def get_server_changelog(
    guild_id: str,
    request: Request,
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
):
    await _get_user_id_from_session(request)
    try:
        entries = await get_changelog(guild_id, limit=limit, offset=offset)
        # datetime-Objekte in ISO-Strings konvertieren
        for entry in entries:
            if entry.get("created_at"):
                entry["created_at"] = entry["created_at"].isoformat()
        return {"success": True, "entries": entries}
    except Exception as exc:
        logger.exception("Changelog konnte nicht geladen werden (guild=%s)", guild_id)
        raise HTTPException(status_code=500, detail="Changelog konnte nicht geladen werden.")
