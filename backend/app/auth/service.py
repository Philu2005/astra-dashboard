import logging
from typing import Dict, Any, Optional

import httpx
from app.config import settings

logger = logging.getLogger("astra.auth")

class DiscordService:
    def __init__(self):
        self.timeout = httpx.Timeout(10.0, connect=5.0)

    async def exchange_code(self, code: str) -> Optional[dict]:
        data = {
            "client_id": settings.DISCORD_CLIENT_ID,
            "client_secret": settings.DISCORD_CLIENT_SECRET,
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": settings.DISCORD_REDIRECT_URI
        }
        headers = {
            "Content-Type": "application/x-www-form-urlencoded"
        }
        
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(settings.DISCORD_TOKEN_URL, data=data, headers=headers)
        except httpx.HTTPError as exc:
            logger.warning("Token-Austausch mit Discord fehlgeschlagen: Netzwerk/HTTP-Fehler (%s)", exc.__class__.__name__)
            return None

        if response.status_code != 200:
            logger.warning(
                "Token-Austausch mit Discord fehlgeschlagen: HTTP %s – Antwort: %s",
                response.status_code,
                response.text[:500]
            )
            return None

        try:
            token_data = response.json()
        except ValueError:
            logger.warning("Token-Austausch mit Discord fehlgeschlagen: Ungültige JSON-Antwort")
            return None

        if not token_data.get("access_token"):
            logger.warning("Token-Austausch mit Discord fehlgeschlagen: Kein Access-Token in Antwort")
            return None

        # Erwartete Felder: access_token, token_type, expires_in, refresh_token?, scope
        return token_data

    async def refresh_access_token(self, refresh_token: str) -> Optional[dict]:
        data = {
            "client_id": settings.DISCORD_CLIENT_ID,
            "client_secret": settings.DISCORD_CLIENT_SECRET,
            "grant_type": "refresh_token",
            "refresh_token": refresh_token,
        }
        headers = {"Content-Type": "application/x-www-form-urlencoded"}

        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(settings.DISCORD_TOKEN_URL, data=data, headers=headers)
        except httpx.HTTPError as exc:
            logger.warning("Refresh-Token-Flow fehlgeschlagen: Netzwerk/HTTP-Fehler (%s)", exc.__class__.__name__)
            return None

        if response.status_code != 200:
            logger.warning("Refresh-Token-Flow fehlgeschlagen: HTTP %s – %s", response.status_code, response.text[:400])
            return None

        try:
            token_data = response.json()
        except ValueError:
            logger.warning("Refresh-Token-Flow fehlgeschlagen: Ungültige JSON")
            return None

        if not token_data.get("access_token"):
            logger.warning("Refresh-Token-Flow fehlgeschlagen: Kein Access-Token erhalten")
            return None
        return token_data

    async def get_user_profile(self, access_token: str) -> Optional[Dict[str, Any]]:
        headers = {
            "Authorization": f"Bearer {access_token}"
        }
        
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.get(f"{settings.DISCORD_API_BASE_URL}/users/@me", headers=headers)
        except httpx.HTTPError as exc:
            logger.warning("Discord-Benutzerprofil konnte nicht geladen werden: Netzwerk/HTTP-Fehler (%s)", exc.__class__.__name__)
            return None

        if response.status_code != 200:
            logger.warning("Discord-Benutzerprofil konnte nicht geladen werden: HTTP %s", response.status_code)
            return None

        try:
            user_profile = response.json()
        except ValueError:
            logger.warning("Discord-Benutzerprofil konnte nicht geladen werden: Ungültige JSON-Antwort")
            return None

        if not user_profile.get("id") or not user_profile.get("username"):
            logger.warning("Discord-Benutzerprofil konnte nicht geladen werden: Pflichtfelder fehlen")
            return None

        return user_profile

    async def get_user_guilds(self, access_token: str) -> Optional[list[dict]]:
        headers = {"Authorization": f"Bearer {access_token}"}
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.get(f"{settings.DISCORD_API_BASE_URL}/users/@me/guilds", headers=headers)
        except httpx.HTTPError as exc:
            logger.warning("Discord-Guilds konnten nicht geladen werden: Netzwerk/HTTP-Fehler (%s)", exc.__class__.__name__)
            return None

        if response.status_code == 401:
            return []  # Signalisiert dem Aufrufer, dass erneute Autorisierung/Refresh nötig sein kann
        if response.status_code not in (200, 403):
            logger.warning("Discord-Guilds Antwort HTTP %s", response.status_code)
        try:
            return response.json()
        except ValueError:
            logger.warning("Discord-Guilds Antwort ist keine gültige JSON")
            return None

discord_service = DiscordService()
