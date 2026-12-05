import logging
from datetime import datetime, timedelta, timezone
from typing import Optional, TypedDict

from app.database import get_pool

logger = logging.getLogger("astra.oauth_tokens")


class TokenRecord(TypedDict, total=False):
    user_id: str
    access_token: str
    refresh_token: Optional[str]
    scope: str
    token_type: str
    expires_at: datetime


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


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
                (user_id, access_token, refresh_token, scope, token_type, expires_at),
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

    return TokenRecord(
        user_id=user_id,
        access_token=access_token,
        refresh_token=refresh_token,
        scope=scope,
        token_type=token_type,
        expires_at=expires_at,
    )


async def update_access_token(
    *, user_id: str, access_token: str, expires_in: int, token_type: str = "Bearer"
) -> None:
    expires_at = _utcnow() + timedelta(seconds=max(0, int(expires_in)))
    pool = get_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute(
                """
                UPDATE oauth_tokens
                SET access_token = %s, token_type = %s, expires_at = %s
                WHERE user_id = %s
                """,
                (access_token, token_type, expires_at, user_id),
            )
