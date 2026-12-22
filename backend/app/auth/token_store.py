import logging
import os
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from typing import Optional, TypedDict

try:
    from cryptography.fernet import Fernet, InvalidToken
except Exception:  # pragma: no cover - optionale Runtime-Abhängigkeit
    Fernet = None  # type: ignore[assignment]

    class InvalidToken(Exception):
        pass

from app.database import get_pool

logger = logging.getLogger("astra.oauth_tokens")
_ENC_PREFIX = "enc:v1:"


class TokenRecord(TypedDict, total=False):
    user_id: str
    access_token: str
    refresh_token: Optional[str]
    scope: str
    token_type: str
    expires_at: datetime


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


@lru_cache(maxsize=1)
def _get_fernet() -> Optional[Fernet]:
    if Fernet is None:
        logger.warning("cryptography nicht installiert – OAuth-Tokens werden im Klartext gespeichert.")
        return None
    key = os.getenv("OAUTH_TOKEN_ENCRYPTION_KEY", "").strip()
    if not key:
        logger.warning("OAUTH_TOKEN_ENCRYPTION_KEY fehlt – OAuth-Tokens werden im Klartext gespeichert.")
        return None
    try:
        return Fernet(key.encode("utf-8"))
    except Exception:
        logger.exception("Ungültiger OAUTH_TOKEN_ENCRYPTION_KEY – Fallback auf Klartextspeicherung.")
        return None


def _encrypt_token(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    fernet = _get_fernet()
    if not fernet:
        return value
    encrypted = fernet.encrypt(value.encode("utf-8")).decode("utf-8")
    return f"{_ENC_PREFIX}{encrypted}"


def _decrypt_token(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    if not value.startswith(_ENC_PREFIX):
        return value
    token_payload = value[len(_ENC_PREFIX):]
    fernet = _get_fernet()
    if not fernet:
        logger.error("Verschlüsseltes OAuth-Token gefunden, aber OAUTH_TOKEN_ENCRYPTION_KEY fehlt.")
        return None
    try:
        return fernet.decrypt(token_payload.encode("utf-8")).decode("utf-8")
    except InvalidToken:
        logger.error("OAuth-Token konnte nicht entschlüsselt werden (InvalidToken).")
        return None
    except Exception:
        logger.exception("Unerwarteter Fehler beim Entschlüsseln eines OAuth-Tokens.")
        return None


async def upsert_tokens(
    *,
    user_id: str,
    access_token: str,
    refresh_token: Optional[str],
    scope: str,
    token_type: str,
    expires_in: int,
) -> None:
    """Speichert/aktualisiert OAuth2-Token für den Benutzer.

    - tokens werden im Klartext gespeichert (keine Logs!)
    - expires_at wird aus `expires_in` berechnet
    """
    expires_at = _utcnow() + timedelta(seconds=max(0, int(expires_in)))
    db_access_token = _encrypt_token(access_token)
    db_refresh_token = _encrypt_token(refresh_token)
    pool = get_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """
                INSERT INTO oauth_tokens (user_id, access_token, refresh_token, scope, token_type, expires_at)
                VALUES (%s, %s, %s, %s, %s, %s)
                ON DUPLICATE KEY UPDATE
                    access_token = VALUES(access_token),
                    refresh_token = VALUES(refresh_token),
                    scope = VALUES(scope),
                    token_type = VALUES(token_type),
                    expires_at = VALUES(expires_at)
                """,
                (user_id, db_access_token, db_refresh_token, scope, token_type, expires_at),
            )


async def get_tokens(user_id: str) -> Optional[TokenRecord]:
    pool = get_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """
                SELECT user_id, access_token, refresh_token, scope, token_type, expires_at
                FROM oauth_tokens
                WHERE user_id = %s
                """,
                (user_id,),
            )
            row = await cur.fetchone()

    if not row:
        return None

    user_id, access_token, refresh_token, scope, token_type, expires_at = row
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    plain_access_token = _decrypt_token(access_token)
    plain_refresh_token = _decrypt_token(refresh_token)
    if not plain_access_token:
        return None

    return TokenRecord(
        user_id=user_id,
        access_token=plain_access_token,
        refresh_token=plain_refresh_token,
        scope=scope,
        token_type=token_type,
        expires_at=expires_at,
    )


async def update_access_token(
    *, user_id: str, access_token: str, expires_in: int, token_type: str = "Bearer"
) -> None:
    expires_at = _utcnow() + timedelta(seconds=max(0, int(expires_in)))
    db_access_token = _encrypt_token(access_token)
    pool = get_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """
                UPDATE oauth_tokens
                SET access_token = %s, token_type = %s, expires_at = %s
                WHERE user_id = %s
                """,
                (db_access_token, token_type, expires_at, user_id),
            )
