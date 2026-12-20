import os
import uuid
import logging
from pathlib import Path
from typing import Literal

from fastapi import APIRouter, HTTPException, Request, UploadFile, File
from fastapi.responses import JSONResponse

from app.config import settings
from app.auth.sessions import session_manager


logger = logging.getLogger("astra.uploads")

router = APIRouter(prefix="/api", tags=["Uploads"])


def _uploads_root() -> Path:
    # Persist within project directory under backend/uploads_data (created if missing)
    root = Path(__file__).resolve().parent.parent.parent / "uploads_data"
    root.mkdir(parents=True, exist_ok=True)
    return root


async def _require_session(request: Request) -> str:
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


ALLOWED_EXT = {".png", ".jpg", ".jpeg", ".gif", ".webp"}
MAX_SIZE = 10 * 1024 * 1024  # 10 MB


@router.post(
    "/uploads/reactionroles/{guild_id}",
    summary="Bild für Reaction-Role hochladen",
    description=(
        "Lädt ein Bild (PNG/JPG/GIF/WEBP, max. 10 MB) für Reaction-Role Embeds hoch und liefert eine öffentliche URL zurück. "
        "Erfordert eine gültige Dashboard-Session."
    ),
    responses={
        200: {"description": "Upload erfolgreich.", "content": {"application/json": {"example": {"success": True, "url": "/uploads/reactionroles/1234567890/image-abcdef.webp"}}}},
        400: {"description": "Ungültiger Dateityp."},
        401: {"description": "Nicht angemeldet oder Session abgelaufen."},
        413: {"description": "Datei zu groß."},
        500: {"description": "Speichern fehlgeschlagen."},
    },
)
async def upload_rr_asset(
    guild_id: str,
    request: Request,
    file: UploadFile = File(...),
    kind: Literal["image", "thumbnail"] = "image",
):
    """Upload an image to be used in Reaction Role embeds. Returns a public URL.

    Note: Files are served via /uploads static mount and are publicly readable,
    so the bot can access them when creating/editing embeds.
    """
    await _require_session(request)

    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED_EXT:
        raise HTTPException(status_code=400, detail="Ungültiger Dateityp. Erlaubt: PNG, JPG, GIF, WEBP")

    # Read content with basic size guard
    data = await file.read()
    if len(data) > MAX_SIZE:
        raise HTTPException(status_code=413, detail="Datei ist zu groß (max 10 MB)")

    # Directory: uploads_data/reactionroles/<guild_id>/
    dest_dir = _uploads_root() / "reactionroles" / guild_id
    dest_dir.mkdir(parents=True, exist_ok=True)

    name = f"{kind}-{uuid.uuid4().hex}{suffix}"
    dest_path = dest_dir / name

    try:
        with open(dest_path, "wb") as f:
            f.write(data)
    except Exception as exc:
        logger.exception("Upload konnte nicht gespeichert werden: %s", exc)
        raise HTTPException(status_code=500, detail="Upload fehlgeschlagen")

    # Public URL via static mount at /uploads
    public_url = f"/uploads/reactionroles/{guild_id}/{name}"
    return JSONResponse({"success": True, "url": public_url})
