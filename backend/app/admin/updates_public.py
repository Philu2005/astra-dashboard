"""Public (no auth) endpoints for reading updates."""

from fastapi import APIRouter, HTTPException
from app.admin.updates_store import get_all_updates, get_update

router = APIRouter(prefix="/api/updates", tags=["Updates"])


@router.get("")
async def list_public_updates():
    """Return all updates for public display."""
    return get_all_updates()


@router.get("/{update_id}")
async def get_public_update(update_id: str):
    """Return a single update by ID."""
    data = get_update(update_id)
    if not data:
        raise HTTPException(status_code=404, detail="Update nicht gefunden.")
    return data
