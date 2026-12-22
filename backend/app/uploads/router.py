import uuid
import logging
import struct
import time
from pathlib import Path
from tempfile import SpooledTemporaryFile
from typing import Literal

from fastapi import APIRouter, HTTPException, Request, UploadFile, File
from fastapi.responses import JSONResponse

from app.config import settings
from app.auth.sessions import session_manager
from app.services.astra_client import astra_client, AstraApiError
from app.security import verify_same_origin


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


ALLOWED_MIME = {"image/png", "image/jpeg", "image/gif", "image/webp"}
MAX_SIZE = 5 * 1024 * 1024
MAX_PIXELS = 10_000_000
MAX_SIDE = 8_000
CHUNK_SIZE = 64 * 1024
MAX_UPLOADS_PER_MINUTE = 12
GUILD_QUOTA_BYTES = 50 * 1024 * 1024

_upload_rate_state: dict[str, list[float]] = {}


def _sniff_format(data: bytes) -> str | None:
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data.startswith(b"\xff\xd8\xff"):
        return "jpeg"
    if data.startswith(b"GIF87a") or data.startswith(b"GIF89a"):
        return "gif"
    if len(data) >= 12 and data[0:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    return None


def _png_dimensions(data: bytes) -> tuple[int, int] | None:
    if len(data) < 24:
        return None
    try:
        width, height = struct.unpack(">II", data[16:24])
    except struct.error:
        return None
    return width, height


def _gif_dimensions(data: bytes) -> tuple[int, int] | None:
    if len(data) < 10:
        return None
    width, height = struct.unpack("<HH", data[6:10])
    return int(width), int(height)


def _jpeg_dimensions(data: bytes) -> tuple[int, int] | None:
    # Minimaler JPEG-Parser: sucht SOF0/SOF2
    i = 2
    n = len(data)
    while i + 8 < n:
        if data[i] != 0xFF:
            i += 1
            continue
        marker = data[i + 1]
        i += 2
        if marker in (0xD8, 0xD9):
            continue
        if i + 2 > n:
            return None
        seg_len = int.from_bytes(data[i:i + 2], "big")
        if seg_len < 2 or i + seg_len > n:
            return None
        if marker in (0xC0, 0xC2) and seg_len >= 7:
            height = int.from_bytes(data[i + 3:i + 5], "big")
            width = int.from_bytes(data[i + 5:i + 7], "big")
            return width, height
        i += seg_len
    return None


def _webp_dimensions(data: bytes) -> tuple[int, int] | None:
    if len(data) < 30 or data[0:4] != b"RIFF" or data[8:12] != b"WEBP":
        return None
    chunk = data[12:16]
    # VP8X
    if chunk == b"VP8X" and len(data) >= 30:
        width_minus_1 = data[24] | (data[25] << 8) | (data[26] << 16)
        height_minus_1 = data[27] | (data[28] << 8) | (data[29] << 16)
        return width_minus_1 + 1, height_minus_1 + 1
    # VP8L
    if chunk == b"VP8L" and len(data) >= 25:
        b0, b1, b2, b3 = data[21], data[22], data[23], data[24]
        width = 1 + (((b1 & 0x3F) << 8) | b0)
        height = 1 + (((b3 & 0x0F) << 10) | (b2 << 2) | ((b1 & 0xC0) >> 6))
        return int(width), int(height)
    return None


def _extract_dimensions(fmt: str, data: bytes) -> tuple[int, int] | None:
    if fmt == "png":
        return _png_dimensions(data)
    if fmt == "jpeg":
        return _jpeg_dimensions(data)
    if fmt == "gif":
        return _gif_dimensions(data)
    if fmt == "webp":
        return _webp_dimensions(data)
    return None


def _format_to_suffix(fmt: str) -> str:
    return {
        "png": ".png",
        "jpeg": ".jpg",
        "gif": ".gif",
        "webp": ".webp",
    }[fmt]


def _enforce_rate_limit(user_id: str, guild_id: str) -> None:
    key = f"{user_id}:{guild_id}"
    now = time.time()
    window_start = now - 60
    events = _upload_rate_state.get(key, [])
    events = [t for t in events if t >= window_start]
    if len(events) >= MAX_UPLOADS_PER_MINUTE:
        raise HTTPException(status_code=429, detail="Zu viele Uploads. Bitte kurz warten.")
    events.append(now)
    _upload_rate_state[key] = events


def _guild_used_bytes(guild_id: str) -> int:
    guild_dir = _uploads_root() / "reactionroles" / guild_id
    if not guild_dir.exists():
        return 0
    total = 0
    for p in guild_dir.rglob("*"):
        if p.is_file():
            try:
                total += p.stat().st_size
            except OSError:
                continue
    return total


async def _require_guild_access(request: Request, guild_id: str) -> str:
    user_id = await _require_session(request)
    try:
        await astra_client.get_server(guild_id, user_id)
    except AstraApiError as exc:
        if exc.status_code in (403, 404):
            raise HTTPException(status_code=403, detail="Kein Zugriff auf diese Guild.")
        raise HTTPException(status_code=502, detail="Guild-Zugriff konnte nicht geprüft werden.")
    return user_id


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
    await verify_same_origin(request)
    user_id = await _require_guild_access(request, guild_id)
    _enforce_rate_limit(user_id, guild_id)

    if file.content_type and file.content_type.lower() not in ALLOWED_MIME:
        raise HTTPException(status_code=400, detail="Ungültiger Dateityp. Erlaubt: PNG, JPG, GIF, WEBP")

    # Quota vorab prüfen (maximaler zusätzlicher Upload berücksichtigt)
    if _guild_used_bytes(guild_id) + MAX_SIZE > GUILD_QUOTA_BYTES:
        raise HTTPException(status_code=413, detail="Guild-Speicherquote erreicht.")

    sniff = b""
    total = 0
    temp = SpooledTemporaryFile(max_size=MAX_SIZE, mode="w+b")
    try:
        while True:
            chunk = await file.read(CHUNK_SIZE)
            if not chunk:
                break
            total += len(chunk)
            if total > MAX_SIZE:
                raise HTTPException(status_code=413, detail="Datei ist zu groß (max 5 MB)")
            if len(sniff) < 512:
                sniff = (sniff + chunk)[:512]
            temp.write(chunk)
    finally:
        await file.close()

    fmt = _sniff_format(sniff)
    if not fmt:
        temp.close()
        raise HTTPException(status_code=400, detail="Ungültiger Dateityp. Erlaubt: PNG, JPG, GIF, WEBP")

    temp.seek(0)
    probe = temp.read(4096)
    temp.seek(0)
    dims = _extract_dimensions(fmt, probe)
    temp.seek(0)
    if not dims:
        temp.close()
        raise HTTPException(status_code=400, detail="Bild ist beschädigt oder nicht lesbar.")
    width, height = dims
    if width <= 0 or height <= 0 or width > MAX_SIDE or height > MAX_SIDE or (width * height) > MAX_PIXELS:
        temp.close()
        raise HTTPException(status_code=400, detail="Bildabmessungen überschreiten das zulässige Limit.")

    # Directory: uploads_data/reactionroles/<guild_id>/
    safe_guild_id = "".join(ch for ch in guild_id if ch.isdigit())
    if not safe_guild_id:
        temp.close()
        raise HTTPException(status_code=400, detail="Ungültige Guild-ID")

    dest_dir = _uploads_root() / "reactionroles" / safe_guild_id
    dest_dir.mkdir(parents=True, exist_ok=True)

    name = f"{kind}-{uuid.uuid4().hex}{_format_to_suffix(fmt)}"
    dest_path = dest_dir / name

    # Path traversal hard-stop
    try:
        dest_path.relative_to(_uploads_root())
    except ValueError:
        temp.close()
        raise HTTPException(status_code=400, detail="Ungültiger Zielpfad")

    try:
        with open(dest_path, "wb") as f:
            while True:
                chunk = temp.read(CHUNK_SIZE)
                if not chunk:
                    break
                f.write(chunk)
    except Exception as exc:
        logger.exception("Upload konnte nicht gespeichert werden: %s", exc)
        raise HTTPException(status_code=500, detail="Upload fehlgeschlagen")
    finally:
        temp.close()

    # Public URL via static mount at /uploads
    public_url = f"/uploads/reactionroles/{safe_guild_id}/{name}"
    return JSONResponse({"success": True, "url": public_url})
