import asyncio
import logging
from typing import Dict, Any, Optional, Tuple, Any as AnyType

import httpx
from app.config import settings

logger = logging.getLogger("astra.auth")

class DiscordService:
    def __init__(self):
        self.timeout = httpx.Timeout(10.0, connect=5.0)
        # Langlebiger Client wird über Lifespan injiziert; Fallback auf Ad-hoc-Client
        self._client: Optional[httpx.AsyncClient] = None

        # Kurzzeit‑Cache pro User-ID für Guilds (TTL/Stale in Sekunden)
        self._guilds_cache: dict[str, dict[str, AnyType]] = {}
        # Single‑Flight Map: pro User-ID genau eine laufende Discord‑Abfrage
        self._inflight: dict[str, asyncio.Task] = {}
        # Konfigurierbare Zeiten (kurz halten)
        self.cache_ttl_seconds: float = 5.0
        self.stale_allow_seconds: float = 2.0

    def set_client(self, client: httpx.AsyncClient) -> None:
        """Vom FastAPI-Lifespan injizierter, wiederverwendbarer HTTPX-Client."""
        self._client = client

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
            if self._client is not None:
                response = await self._client.post(settings.DISCORD_TOKEN_URL, data=data, headers=headers, timeout=self.timeout)
            else:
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
            if self._client is not None:
                response = await self._client.post(settings.DISCORD_TOKEN_URL, data=data, headers=headers, timeout=self.timeout)
            else:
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
            if self._client is not None:
                response = await self._client.get(f"{settings.DISCORD_API_BASE_URL}/users/@me", headers=headers, timeout=self.timeout)
            else:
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

    async def get_user_guilds(self, access_token: str, user_id: Optional[str] = None) -> Optional[list[dict]]:
        """Lädt Guilds des Nutzers. Optional mit sehr kurzem Cache und Single‑Flight pro user_id.

        Sicherheit:
        - Cache ist strikt pro user_id isoliert.
        - TTL maximal 5s; kurze zusätzliche Stale‑Zeit nur für Response‑Kontinuität, nicht für sicherheitskritische Entscheidungen.
        - Fehlerhafte Antworten überschreiben den Cache nicht.
        """

        # Ohne user_id kein Caching/Single‑Flight.
        cache_key = user_id or None

        # 1) Schneller Cache‑Hit (frisch)
        if cache_key is not None:
            entry = self._guilds_cache.get(cache_key)
            if entry:
                if entry["expires_at"] >= asyncio.get_event_loop().time():
                    return entry["data"]

        # 2) Single‑Flight: existierende laufende Anfrage abwarten
        if cache_key is not None:
            inflight = self._inflight.get(cache_key)
            if inflight and not inflight.done():
                try:
                    return await inflight
                except Exception:
                    # Fehler aus dem laufenden Task: ignoriere hier, frische Anfrage unten
                    pass

        async def _fetch() -> Optional[list[dict]]:
            headers = {"Authorization": f"Bearer {access_token}"}
            try:
                if self._client is not None:
                    response = await self._client.get(f"{settings.DISCORD_API_BASE_URL}/users/@me/guilds", headers=headers, timeout=self.timeout)
                else:
                    async with httpx.AsyncClient(timeout=self.timeout) as client:
                        response = await client.get(f"{settings.DISCORD_API_BASE_URL}/users/@me/guilds", headers=headers)
            except httpx.HTTPError as exc:
                logger.warning("Discord-Guilds konnten nicht geladen werden: Netzwerk/HTTP-Fehler (%s)", exc.__class__.__name__)
                return None

            if response.status_code == 401:
                return []  # Reauth/Refresh nötig
            if response.status_code not in (200, 403):
                logger.warning("Discord-Guilds Antwort HTTP %s", response.status_code)
            try:
                return response.json()
            except ValueError:
                logger.warning("Discord-Guilds Antwort ist keine gültige JSON")
                return None

        # 3) Falls es einen abgelaufenen Eintrag gibt, ggf. kurz als stale verwenden, aber Refresh starten
        stale_task: Optional[asyncio.Task] = None
        now = asyncio.get_event_loop().time()
        if cache_key is not None:
            entry = self._guilds_cache.get(cache_key)
            if entry and entry["stale_until"] >= now:
                # Starte im Hintergrund (single‑flight) eine Aktualisierung; liefere stale sofort
                async def _refresh_task():
                    data = await _fetch()
                    if data is not None and isinstance(data, list):
                        self._guilds_cache[cache_key] = {
                            "data": data,
                            "expires_at": now + self.cache_ttl_seconds,
                            "stale_until": now + self.cache_ttl_seconds + self.stale_allow_seconds,
                        }
                    return data

                task = asyncio.create_task(_refresh_task())
                self._inflight[cache_key] = task
                # Aufräumen nach Abschluss
                task.add_done_callback(lambda t, k=cache_key: self._inflight.pop(k, None))
                return entry["data"]

        # 4) Frische Anfrage, optional single‑flight registrieren
        if cache_key is not None:
            task = asyncio.create_task(_fetch())
            self._inflight[cache_key] = task
            try:
                data = await task
            finally:
                # Immer bereinigen
                self._inflight.pop(cache_key, None)
        else:
            data = await _fetch()

        # 5) Erfolgreiche Daten in Cache schreiben (nur mit user_id)
        if cache_key is not None and data is not None and isinstance(data, list):
            now = asyncio.get_event_loop().time()
            self._guilds_cache[cache_key] = {
                "data": data,
                "expires_at": now + self.cache_ttl_seconds,
                "stale_until": now + self.cache_ttl_seconds + self.stale_allow_seconds,
            }

        return data

discord_service = DiscordService()
