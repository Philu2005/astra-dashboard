"""Public (no auth) endpoints for reading updates."""

from datetime import datetime
from fastapi import APIRouter, HTTPException
from app.admin.updates_store import get_all_updates, get_update

router = APIRouter(prefix="/api/updates", tags=["Updates"])


def _is_publicly_visible(entry: dict) -> bool:
    """Only publish entries whose scheduled date is not in the future."""
    scheduled_date = entry.get("scheduledDate")
    if not scheduled_date:
        return True

    try:
        scheduled_dt = datetime.fromisoformat(str(scheduled_date))
    except ValueError:
        # Invalid schedule format should not block visibility unexpectedly.
        return True

    return scheduled_dt <= datetime.now()


@router.get("")
async def list_public_updates():
    """Return all updates for public display."""
    return [entry for entry in get_all_updates() if _is_publicly_visible(entry)]


@router.get("/{update_id}")
async def get_public_update(update_id: str):
    """Return a single update by ID."""
    data = get_update(update_id)
    if not data or not _is_publicly_visible(data):
        raise HTTPException(status_code=404, detail="Update nicht gefunden.")
    return data
