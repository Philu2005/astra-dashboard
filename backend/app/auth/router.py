import logging
from urllib.parse import urlencode

from fastapi import APIRouter, HTTPException, Query, Request, Response, Depends
from fastapi.responses import RedirectResponse

from app.config import settings
from app.auth.sessions import session_manager
from app.auth.service import discord_service
from app.auth.token_store import upsert_tokens
from app.security import verify_same_origin

from pydantic import BaseModel, Field


class UserPublic(BaseModel):
    id: str = Field(description="Discord User-ID")
    username: str | None = Field(default=None, description="Discord Username (optional)")
    display_name: str | None = Field(default=None, description="Darstellungsname (optional)")
    avatar_url: str | None = Field(default=None, description="Avatar-URL (optional)")


class SessionInfo(BaseModel):
    authenticated: bool = Field(description="Ob die Session authentifiziert ist")
    user: UserPublic


class LogoutResult(BaseModel):
    success: bool = Field(description="Logout erfolgreich")

router = APIRouter(prefix="/auth", tags=["Auth"])
logger = logging.getLogger("astra.auth")


def _build_login_error_redirect(error_code: str) -> RedirectResponse:
    return RedirectResponse(url=f"{settings.FRONTEND_URL}/login?error={error_code}")


@router.get(
    "/discord/login",
    summary="Discord OAuth2-Login starten",
    description=(
        "Leitet den Benutzer zur Discord OAuth2-Autorisierungsseite weiter. "
        "Setzt zuvor ein kurzlebiges, httpOnly 'oauth_state'-Cookie zur CSRF-Absicherung."
    ),
    responses={
        307: {"description": "Weiterleitung zur Discord Login-Seite."},
        302: {"description": "Weiterleitung zur Discord Login-Seite."},
    },
)
async def login(response: Response):
    state = await session_manager.create_state()
    logger.info("OAuth2-Login gestartet")

    # Scopes: bestehende + guilds
    params = {
        "client_id": settings.DISCORD_CLIENT_ID,
        "redirect_uri": settings.DISCORD_REDIRECT_URI,
        "response_type": "code",
        "scope": "identify guilds",
        "state": state,
        "prompt": "consent"
    }

    auth_url = f"{settings.DISCORD_AUTHORIZE_URL}?{urlencode(params)}"

    redirect_response = RedirectResponse(url=auth_url)
    redirect_response.set_cookie(
        key="oauth_state",
        value=state,
        httponly=True,
        secure=settings.SESSION_COOKIE_SECURE,
        samesite="lax",
        max_age=600,
        path="/",
    )
    return redirect_response


@router.get(
    "/discord/callback",
    summary="Discord OAuth2-Callback verarbeiten",
    description=(
        "Verarbeitet den Discord OAuth2-Callback. Prüft den 'state', tauscht den Code gegen Tokens, "
        "legt serverseitig eine Session an und leitet mit einem Exchange‑Token zum Frontend um. "
        "Bei Fehlern erfolgt eine Redirect‑Antwort zur Login-Seite mit Fehlercode."
    ),
    responses={
        302: {"description": "Weiterleitung zurück ins Frontend (erfolgreich oder mit Fehlercode)."},
        307: {"description": "Weiterleitung zurück ins Frontend (erfolgreich oder mit Fehlercode)."},
    },
)
async def callback(
    request: Request,
    code: str = Query(None),
    state: str = Query(None),
    error: str = Query(None),
    error_description: str = Query(None)
):
    logger.info("OAuth2-Callback erreicht")

    if error:
        logger.warning("OAuth2-Callback mit Fehler: %s", error)
        return _build_login_error_redirect(error)

    # Validate state (cookie + server-side store)
    cookie_state = request.cookies.get("oauth_state")
    if not state or not cookie_state or state != cookie_state:
        logger.warning("OAuth2-State-Validierung fehlgeschlagen")
        return _build_login_error_redirect("invalid_state")

    if not await session_manager.verify_state(state):
        logger.warning("OAuth2-State ungültig oder abgelaufen")
        return _build_login_error_redirect("expired_state")

    if not code:
        logger.warning("OAuth2-Callback ohne Authorization Code")
        return _build_login_error_redirect("missing_code")

    # Exchange code for token
    token_data = await discord_service.exchange_code(code)
    if not token_data:
        return _build_login_error_redirect("token_exchange_failed")

    logger.info("OAuth2-Token-Austausch erfolgreich")

    # Get user profile
    user_data = await discord_service.get_user_profile(token_data["access_token"]) 
    if not user_data:
        return _build_login_error_redirect("user_fetch_failed")

    logger.info("Discord-Benutzerprofil geladen für User-ID: %s", user_data.get("id"))

    # Persistiere OAuth-Tokens serverseitig (nie ins Frontend leaken!)
    try:
        await upsert_tokens(
            user_id=str(user_data.get("id")),
            access_token=token_data["access_token"],
            refresh_token=token_data.get("refresh_token"),
            scope=token_data.get("scope", "identify"),
            token_type=token_data.get("token_type", "Bearer"),
            expires_in=int(token_data.get("expires_in", 3600)),
        )
    except Exception:
        # Keine sensiblen Details loggen
        logger.error("Konnte OAuth-Tokens nicht speichern")
        return _build_login_error_redirect("token_store_failed")

    # Create session
    session_token = await session_manager.create_session(user_data, settings.SESSION_MAX_AGE)
    logger.info("Session erstellt")

    # Create exchange token for cross-origin cookie setting
    exchange_token = await session_manager.create_exchange_token(session_token)
    logger.info("Exchange-Token erstellt, leite zum Frontend weiter")

    redirect_response = RedirectResponse(url=f"{settings.FRONTEND_URL}/auth/callback?token={exchange_token}")
    redirect_response.delete_cookie("oauth_state", path="/")

    return redirect_response


@router.post(
    "/exchange",
    dependencies=[Depends(verify_same_origin)],
    response_model=SessionInfo,
    summary="Exchange-Token gegen Session-Cookie tauschen",
    description=(
        "Tauscht ein einmaliges Exchange-Token gegen ein Session-Cookie aus. "
        "Wird ausschließlich same-origin vom Frontend aufgerufen."
    ),
    responses={
        400: {"description": "Ungültiger Request-Body oder fehlendes Token."},
        401: {"description": "Exchange-Token ungültig/abgelaufen oder Session nicht gefunden."},
    },
)
async def exchange(request: Request, response: Response):
    """Exchange a one-time token for a session cookie (called from frontend same-origin)."""
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid request body")

    token = body.get("token")
    if not token:
        raise HTTPException(status_code=400, detail="Missing token")

    session_token = await session_manager.exchange_token(token)
    if not session_token:
        logger.warning("Exchange-Token ungültig oder abgelaufen")
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    session = await session_manager.get_session(session_token)
    if not session:
        raise HTTPException(status_code=401, detail="Session not found")

    response.set_cookie(
        key="session_id",
        value=session_token,
        httponly=True,
        secure=settings.SESSION_COOKIE_SECURE,
        samesite="lax",
        max_age=settings.SESSION_MAX_AGE,
        path="/",
    )
    logger.info("Session-Cookie über Token-Exchange ausgestellt")

    return {
        "authenticated": True,
        "user": {
            "id": session.user_id,
            "username": session.username,
            "display_name": session.display_name,
            "avatar_url": session.avatar_url,
        },
    }


@router.get(
    "/me",
    response_model=SessionInfo,
    summary="Session-Informationen abrufen",
    description="Gibt die aktuelle Session mitsamt Benutzerinformationen zurück.",
    responses={
        401: {"description": "Nicht angemeldet oder Session abgelaufen/ungültig."},
    },
)
async def me(request: Request):
    session_id = request.cookies.get("session_id")
    if not session_id:
        raise HTTPException(status_code=401, detail="Not authenticated")

    session = await session_manager.get_session(
        session_id,
        inactivity_timeout=settings.SESSION_INACTIVITY_TIMEOUT,
    )
    if not session:
        raise HTTPException(status_code=401, detail="Session expired or invalid")

    return {
        "authenticated": True,
        "user": {
            "id": session.user_id,
            "username": session.username,
            "display_name": session.display_name,
            "avatar_url": session.avatar_url,
        },
    }


@router.post(
    "/logout",
    dependencies=[Depends(verify_same_origin)],
    response_model=LogoutResult,
    summary="Logout durchführen",
    description="Invalidiert die aktuelle Session und löscht das Session-Cookie.",
)
async def logout(request: Request, response: Response):

    session_id = request.cookies.get("session_id")
    if session_id:
        await session_manager.delete_session(session_id)
        logger.info("Logout: Session invalidiert")
    else:
        logger.info("Logout ohne bestehende Session")

    response.delete_cookie("session_id", path="/", samesite="lax", secure=settings.SESSION_COOKIE_SECURE, httponly=True)
    return {"success": True}
