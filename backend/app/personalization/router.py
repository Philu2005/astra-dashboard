import logging
from typing import Optional

from fastapi import APIRouter, HTTPException, Request, UploadFile, File
from fastapi.responses import Response
from pydantic import BaseModel

from app.config import settings
from app.auth.sessions import session_manager
from app.services.astra_client import astra_client, AstraApiError
from app.changelog.service import log_change
from app.security import verify_same_origin

router = APIRouter(prefix="/api", tags=["Personalization"])
logger = logging.getLogger("astra.personalization")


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


class NicknamePayload(BaseModel):
    nickname: Optional[str] = None


@router.get(
    "/personalization/{guild_id}",
    summary="Personalisierung abrufen",
    description="Gibt die aktuelle Bot-Personalisierung (Name, Bilder) eines Servers zurück.",
    responses={
        200: {"description": "Personalisierung geliefert."},
        401: {"description": "Nicht angemeldet oder Session abgelaufen."},
        403: {"description": "Keine Berechtigung / verweigert."},
        404: {"description": "Server nicht gefunden."},
        502: {"description": "Kommunikationsfehler mit Astra."},
        503: {"description": "Astra vorübergehend nicht erreichbar."},
    },
)
async def get_personalization(guild_id: str, request: Request):
    user_id = await _get_user_id_from_session(request)
    try:
        return await astra_client.get_personalization(guild_id, user_id)
    except AstraApiError as exc:
        logger.warning("Personalisierung konnte nicht geladen werden (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)


@router.put(
    "/personalization/{guild_id}/name",
    summary="Nickname setzen oder zurücksetzen",
    responses={
        200: {"description": "Nickname gesetzt/zurückgesetzt."},
        400: {"description": "Ungültiger Nickname."},
        401: {"description": "Nicht angemeldet oder Session abgelaufen."},
        403: {"description": "Keine Berechtigung / verweigert."},
        404: {"description": "Server nicht gefunden."},
        502: {"description": "Kommunikationsfehler mit Astra."},
    },
)
async def put_personalization_name(guild_id: str, payload: NicknamePayload, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.put_personalization_name(guild_id, user_id, payload.nickname)
        await log_change(guild_id, user_id, "Bot-Personalisierung", "nickname_changed",
                         f"Bot-Nickname geändert: {payload.nickname or 'Zurückgesetzt auf Standard'}")
        return result
    except AstraApiError as exc:
        logger.warning("Nickname konnte nicht gespeichert werden (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)


@router.post(
    "/personalization/{guild_id}/avatar",
    summary="Profilbild hochladen",
    responses={
        200: {"description": "Avatar aktualisiert."},
        400: {"description": "Ungültige Datei."},
        401: {"description": "Nicht angemeldet oder Session abgelaufen."},
        403: {"description": "Keine Berechtigung / verweigert."},
        502: {"description": "Kommunikationsfehler mit Astra."},
    },
)
async def upload_avatar(guild_id: str, request: Request, file: UploadFile = File(...)):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.upload_personalization_avatar(guild_id, user_id, file)
        await log_change(guild_id, user_id, "Bot-Personalisierung", "avatar_uploaded",
                         "Bot-Profilbild aktualisiert")
        return result
    except AstraApiError as exc:
        logger.warning("Avatar-Upload fehlgeschlagen (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)


@router.post(
    "/personalization/{guild_id}/banner",
    summary="Banner hochladen",
    responses={
        200: {"description": "Banner aktualisiert."},
        400: {"description": "Ungültige Datei."},
        401: {"description": "Nicht angemeldet oder Session abgelaufen."},
        403: {"description": "Keine Berechtigung / verweigert."},
        502: {"description": "Kommunikationsfehler mit Astra."},
    },
)
async def upload_banner(guild_id: str, request: Request, file: UploadFile = File(...)):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.upload_personalization_banner(guild_id, user_id, file)
        await log_change(guild_id, user_id, "Bot-Personalisierung", "banner_uploaded",
                         "Bot-Banner aktualisiert")
        return result
    except AstraApiError as exc:
        logger.warning("Banner-Upload fehlgeschlagen (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)


@router.delete(
    "/personalization/{guild_id}/avatar",
    summary="Profilbild entfernen",
    responses={
        200: {"description": "Avatar entfernt."},
        401: {"description": "Nicht angemeldet oder Session abgelaufen."},
        403: {"description": "Keine Berechtigung / verweigert."},
        404: {"description": "Server/Avatar nicht gefunden."},
        502: {"description": "Kommunikationsfehler mit Astra."},
    },
)
async def delete_avatar(guild_id: str, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.delete_personalization_avatar(guild_id, user_id)
        await log_change(guild_id, user_id, "Bot-Personalisierung", "avatar_deleted",
                         "Bot-Profilbild entfernt")
        return result
    except AstraApiError as exc:
        logger.warning("Avatar-Löschung fehlgeschlagen (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)


@router.delete(
    "/personalization/{guild_id}/banner",
    summary="Banner entfernen",
    responses={
        200: {"description": "Banner entfernt."},
        401: {"description": "Nicht angemeldet oder Session abgelaufen."},
        403: {"description": "Keine Berechtigung / verweigert."},
        404: {"description": "Server/Banner nicht gefunden."},
        502: {"description": "Kommunikationsfehler mit Astra."},
    },
)
async def delete_banner(guild_id: str, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.delete_personalization_banner(guild_id, user_id)
        await log_change(guild_id, user_id, "Bot-Personalisierung", "banner_deleted",
                         "Bot-Banner entfernt")
        return result
    except AstraApiError as exc:
        logger.warning("Banner-Löschung fehlgeschlagen (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)


@router.post(
    "/personalization/{guild_id}/reset",
    summary="Gesamte Personalisierung zurücksetzen",
    responses={
        200: {"description": "Zurückgesetzt."},
        401: {"description": "Nicht angemeldet oder Session abgelaufen."},
        403: {"description": "Keine Berechtigung / verweigert."},
        404: {"description": "Server nicht gefunden."},
        502: {"description": "Kommunikationsfehler mit Astra."},
    },
)
async def reset_personalization(guild_id: str, request: Request):
    await verify_same_origin(request)
    user_id = await _get_user_id_from_session(request)
    try:
        result = await astra_client.reset_personalization(guild_id, user_id)
        await log_change(guild_id, user_id, "Bot-Personalisierung", "reset",
                         "Gesamte Bot-Personalisierung zurückgesetzt")
        return result
    except AstraApiError as exc:
        logger.warning("Personalisierung-Reset fehlgeschlagen (guild=%s): %s", guild_id, exc)
        raise _handle_astra_error(exc)


@router.get(
    "/personalization/{guild_id}/image/{kind}",
    summary="Bild über Dashboard-Proxy abrufen (avatar|banner)",
    responses={
        200: {"description": "Bilddaten werden gestreamt."},
        401: {"description": "Nicht angemeldet oder Session abgelaufen."},
        403: {"description": "Keine Berechtigung / verweigert."},
        404: {"description": "Bild nicht gefunden."},
        502: {"description": "Kommunikationsfehler mit Astra."},
    },
)
async def proxy_personalization_image(guild_id: str, kind: str, request: Request):
    """Proxy für Browser: validiert Session und lädt Bild serverseitig über astra_client.

    Wichtig: Gibt niemals interne URLs oder Service-Tokens preis.
    """
    user_id = await _get_user_id_from_session(request)
    try:
        content, content_type = await astra_client.get_personalization_image(guild_id, user_id, kind)
    except AstraApiError as exc:
        logger.debug("Bildabruf fehlgeschlagen (guild=%s, kind=%s): %s", guild_id, kind, exc)
        raise _handle_astra_error(exc)

    # Keine aggressive Caches, da sich Bilder nach Upload sofort ändern können
    headers = {
        "Cache-Control": "no-store",
        "Content-Type": content_type,
    }
    return Response(content=content, headers=headers, media_type=content_type)
