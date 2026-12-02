"""
Zentraler Changelog-Service für serverbezogene Konfigurationsänderungen.

Jede erfolgreiche Schreiboperation im Dashboard kann über `log_change()` protokolliert werden.
Sensible Werte (Tokens, Passwörter) dürfen NICHT übergeben werden.
"""

import logging
from typing import Optional, List, Dict, Any

from app.database import get_pool

logger = logging.getLogger("astra.changelog")

# Felder, die niemals im Changelog landen dürfen
_SENSITIVE_KEYS = frozenset({
    "token", "secret", "password", "api_key", "apikey",
    "authorization", "auth_token", "session",
})


def _is_sensitive(key: str) -> bool:
    """Prüft ob ein Schlüssel sensible Daten enthält."""
    lower = key.lower()
    return any(s in lower for s in _SENSITIVE_KEYS)


def _sanitize_value(value: Any) -> Optional[str]:
    """Konvertiert einen Wert in einen sicheren String für das Changelog."""
    if value is None:
        return None
    s = str(value)
    if len(s) > 500:
        s = s[:500] + "…"
    return s


async def log_change(
    guild_id: str,
    user_id: str,
    module: str,
    action: str,
    description: str,
    old_value: Optional[str] = None,
    new_value: Optional[str] = None,
) -> None:
    """Protokolliert eine erfolgreiche serverbezogene Änderung.

    Args:
        guild_id: Discord Guild ID
        user_id: Discord User ID des auslösenden Benutzers
        module: Betroffenes Modul/Bereich (z.B. "Moderation", "Tickets", "Bot-Personalisierung")
        action: Art der Änderung (z.B. "config_updated", "avatar_uploaded")
        description: Verständliche Beschreibung (z.B. "Automod aktiviert")
        old_value: Vorheriger Wert (optional, sensible Werte filtern!)
        new_value: Neuer Wert (optional, sensible Werte filtern!)
    """
    try:
        pool = get_pool()
        async with pool.acquire() as conn:
            async with conn.cursor() as cur:
                await cur.execute(
                    """
                    INSERT INTO server_changelog
                        (guild_id, user_id, module, action, description, old_value, new_value)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    """,
                    (
                        guild_id,
                        user_id,
                        module[:100],
                        action[:100],
                        description[:500],
                        _sanitize_value(old_value),
                        _sanitize_value(new_value),
                    ),
                )
        logger.debug("Changelog: guild=%s user=%s module=%s action=%s", guild_id, user_id, module, action)
    except Exception:
        # Changelog-Fehler dürfen die eigentliche Operation nicht blockieren
        logger.exception("Changelog-Eintrag konnte nicht geschrieben werden (guild=%s)", guild_id)


async def get_changelog(
    guild_id: str,
    limit: int = 20,
    offset: int = 0,
) -> List[Dict[str, Any]]:
    """Gibt die letzten Changelog-Einträge für einen Server zurück."""
    pool = get_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """
                SELECT id, guild_id, user_id, module, action, description,
                       old_value, new_value, created_at
                FROM server_changelog
                WHERE guild_id = %s
                ORDER BY created_at DESC
                LIMIT %s OFFSET %s
                """,
                (guild_id, min(limit, 100), offset),
            )
            rows = await cur.fetchall()
            columns = [d[0] for d in cur.description]
            return [dict(zip(columns, row)) for row in rows]
