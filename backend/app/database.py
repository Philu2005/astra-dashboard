"""
Asynchroner MySQL Connection-Pool für das Astra Dashboard.

Verwendet aiomysql für nicht-blockierende Datenbankzugriffe.
Der Pool wird über FastAPI-Lifespan initialisiert und geschlossen.
"""

import logging
from typing import Optional

import aiomysql

from app.config import settings

logger = logging.getLogger("astra.database")

_pool: Optional[aiomysql.Pool] = None


async def init_pool() -> None:
    """Erstellt den Connection-Pool beim Startup."""
    global _pool
    if _pool is not None:
        return

    logger.info("Erstelle MySQL Connection-Pool für %s@%s:%s/%s",
                settings.DB_USER, settings.DB_HOST, settings.DB_PORT, settings.DB_NAME)

    _pool = await aiomysql.create_pool(
        host=settings.DB_HOST,
        port=settings.DB_PORT,
        user=settings.DB_USER,
        password=settings.DB_PASSWORD,
        db=settings.DB_NAME,
        minsize=1,
        maxsize=10,
        autocommit=True,
        charset="utf8mb4",
        connect_timeout=10,
    )
    logger.info("MySQL Connection-Pool erstellt")


async def close_pool() -> None:
    """Schließt den Connection-Pool beim Shutdown."""
    global _pool
    if _pool is not None:
        _pool.close()
        await _pool.wait_closed()
        _pool = None
        logger.info("MySQL Connection-Pool geschlossen")


def get_pool() -> aiomysql.Pool:
    """Gibt den aktiven Pool zurück. Wirft RuntimeError wenn nicht initialisiert."""
    if _pool is None:
        raise RuntimeError("Datenbank-Pool ist nicht initialisiert")
    return _pool


async def init_tables() -> None:
    """Erstellt die benötigten Tabellen idempotent (IF NOT EXISTS)."""
    pool = get_pool()
    async with pool.acquire() as conn:
        async with conn.cursor() as cur:
            await cur.execute("""
                CREATE TABLE IF NOT EXISTS dashboard_sessions (
                    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                    session_token_hash CHAR(64) NOT NULL UNIQUE,
                    user_id VARCHAR(20) NOT NULL,
                    username VARCHAR(100) NOT NULL,
                    display_name VARCHAR(100) NOT NULL,
                    avatar_url VARCHAR(512),
                    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    last_active DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    expires_at DATETIME NOT NULL,
                    INDEX idx_expires (expires_at),
                    INDEX idx_user (user_id)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """)

            await cur.execute("""
                CREATE TABLE IF NOT EXISTS oauth_states (
                    state_hash CHAR(64) NOT NULL PRIMARY KEY,
                    expires_at DATETIME NOT NULL,
                    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    INDEX idx_expires (expires_at)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """)

            await cur.execute("""
                CREATE TABLE IF NOT EXISTS oauth_exchange_tokens (
                    token_hash CHAR(64) NOT NULL PRIMARY KEY,
                    session_token_hash CHAR(64) NOT NULL,
                    expires_at DATETIME NOT NULL,
                    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    INDEX idx_expires (expires_at)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """)

            # Discord OAuth2 Tokens pro Benutzer
            await cur.execute("""
                CREATE TABLE IF NOT EXISTS oauth_tokens (
                    user_id VARCHAR(20) NOT NULL PRIMARY KEY,
                    access_token TEXT NOT NULL,
                    refresh_token TEXT,
                    scope VARCHAR(500) NOT NULL,
                    token_type VARCHAR(50) DEFAULT 'Bearer',
                    expires_at DATETIME NOT NULL,
                    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    INDEX idx_expires (expires_at)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """)

            # Support-Tickets – Status ohne 'closed'
            await cur.execute("""
                CREATE TABLE IF NOT EXISTS support_tickets (
                    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                    ticket_number VARCHAR(20) NOT NULL UNIQUE,
                    user_id VARCHAR(20) NOT NULL,
                    user_name VARCHAR(100) NOT NULL,
                    subject VARCHAR(200) NOT NULL,
                    category VARCHAR(50) NOT NULL,
                    status ENUM('open','in_progress','resolved') NOT NULL DEFAULT 'open',
                    priority ENUM('low','normal','high','critical') NOT NULL DEFAULT 'normal',
                    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    closed_at DATETIME NULL,
                    INDEX idx_user (user_id),
                    INDEX idx_status (status),
                    INDEX idx_priority (priority),
                    INDEX idx_updated (updated_at)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """)

            # Für bestehende Installationen: Spalte/Index 'priority' idempotent ergänzen
            await cur.execute(
                """
                SELECT COUNT(*)
                FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_SCHEMA = %s
                  AND TABLE_NAME = %s
                  AND COLUMN_NAME = %s
                """,
                (settings.DB_NAME, "support_tickets", "priority"),
            )
            row = await cur.fetchone()
            priority_col_exists = bool(row and row[0] and int(row[0]) > 0)

            if not priority_col_exists:
                await cur.execute(
                    """
                    ALTER TABLE support_tickets
                    ADD COLUMN priority ENUM('low','normal','high','critical') NOT NULL DEFAULT 'normal'
                    """
                )

            await cur.execute(
                """
                SELECT COUNT(*)
                FROM INFORMATION_SCHEMA.STATISTICS
                WHERE TABLE_SCHEMA = %s
                  AND TABLE_NAME = %s
                  AND INDEX_NAME = %s
                """,
                (settings.DB_NAME, "support_tickets", "idx_priority"),
            )
            row = await cur.fetchone()
            priority_idx_exists = bool(row and row[0] and int(row[0]) > 0)

            if not priority_idx_exists:
                await cur.execute("CREATE INDEX idx_priority ON support_tickets(priority)")

            # Support-Nachrichten mit message_type und event_type
            await cur.execute("""
                CREATE TABLE IF NOT EXISTS support_ticket_messages (
                    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                    ticket_id BIGINT UNSIGNED NOT NULL,
                    author_id VARCHAR(20) NOT NULL,
                    author_name VARCHAR(100) NOT NULL,
                    is_admin TINYINT(1) NOT NULL DEFAULT 0,
                    message TEXT NOT NULL,
                    message_type ENUM('user','support','system') NOT NULL DEFAULT 'user',
                    event_type VARCHAR(30) NULL,
                    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    CONSTRAINT fk_support_ticket_messages_ticket
                        FOREIGN KEY (ticket_id) REFERENCES support_tickets(id)
                        ON DELETE CASCADE,
                    INDEX idx_ticket (ticket_id),
                    INDEX idx_created (created_at)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """)

            # --- Migrationen für bestehende Installationen ---

            # 1) message_type Spalte idempotent ergänzen
            await cur.execute(
                """
                SELECT COUNT(*)
                FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_SCHEMA = %s
                  AND TABLE_NAME = %s
                  AND COLUMN_NAME = %s
                """,
                (settings.DB_NAME, "support_ticket_messages", "message_type"),
            )
            row = await cur.fetchone()
            if not (row and row[0] and int(row[0]) > 0):
                await cur.execute(
                    """
                    ALTER TABLE support_ticket_messages
                    ADD COLUMN message_type ENUM('user','support','system') NOT NULL DEFAULT 'user'
                    """
                )
                # Bestehende Admin-Nachrichten als 'support' markieren
                await cur.execute(
                    "UPDATE support_ticket_messages SET message_type='support' WHERE is_admin=1"
                )

            # 2) event_type Spalte idempotent ergänzen
            await cur.execute(
                """
                SELECT COUNT(*)
                FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_SCHEMA = %s
                  AND TABLE_NAME = %s
                  AND COLUMN_NAME = %s
                """,
                (settings.DB_NAME, "support_ticket_messages", "event_type"),
            )
            row = await cur.fetchone()
            if not (row and row[0] and int(row[0]) > 0):
                await cur.execute(
                    """
                    ALTER TABLE support_ticket_messages
                    ADD COLUMN event_type VARCHAR(30) NULL
                    """
                )

            # 3) Status-Migration: 'closed' → 'resolved'
            # Zuerst prüfen ob ENUM noch 'closed' enthält
            await cur.execute(
                """
                SELECT COLUMN_TYPE
                FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_SCHEMA = %s
                  AND TABLE_NAME = %s
                  AND COLUMN_NAME = 'status'
                """,
                (settings.DB_NAME, "support_tickets"),
            )
            row = await cur.fetchone()
            if row and row[0] and 'closed' in str(row[0]):
                # Migriere bestehende closed-Tickets zu resolved
                await cur.execute(
                    "UPDATE support_tickets SET status='resolved', closed_at=IFNULL(closed_at, NOW()) WHERE status='closed'"
                )
                # ENUM-Typ ändern: 'closed' entfernen
                await cur.execute(
                    """
                    ALTER TABLE support_tickets
                    MODIFY COLUMN status ENUM('open','in_progress','resolved') NOT NULL DEFAULT 'open'
                    """
                )

            # 4) Erste Nachricht jedes Tickets als Opening-Post markieren (event_type='ticket_created')
            # Nur für Nachrichten die noch keinen event_type haben
            await cur.execute(
                """
                UPDATE support_ticket_messages m
                INNER JOIN (
                    SELECT MIN(id) AS first_id
                    FROM support_ticket_messages
                    GROUP BY ticket_id
                ) sub ON m.id = sub.first_id
                SET m.event_type = 'ticket_created', m.message_type = 'user'
                WHERE m.event_type IS NULL
                """
            )

            # 5) Server-Changelog für serverbezogene Konfigurationsänderungen
            await cur.execute(
                """
                CREATE TABLE IF NOT EXISTS server_changelog (
                    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                    guild_id VARCHAR(20) NOT NULL,
                    user_id VARCHAR(20) NOT NULL,
                    module VARCHAR(100) NOT NULL,
                    action VARCHAR(100) NOT NULL,
                    description VARCHAR(500) NOT NULL,
                    old_value TEXT NULL,
                    new_value TEXT NULL,
                    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    INDEX idx_guild (guild_id),
                    INDEX idx_guild_created (guild_id, created_at),
                    INDEX idx_user (user_id)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                """
            )

            # 6) Likes für Dokumentationsartikel (idempotent)
            await cur.execute(
                """
                CREATE TABLE IF NOT EXISTS docs_article_likes (
                    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                    article_slug VARCHAR(100) NOT NULL,
                    user_id VARCHAR(20) NULL,
                    visitor_id VARCHAR(100) NULL,
                    value TINYINT NOT NULL DEFAULT 1, -- 1 = like, -1 = dislike
                    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE KEY uniq_article_user (article_slug, user_id),
                    UNIQUE KEY uniq_article_visitor (article_slug, visitor_id),
                    INDEX idx_article (article_slug),
                    INDEX idx_user (user_id),
                    INDEX idx_visitor (visitor_id)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                """
            )

            # idempotente Migration: VALUE-Spalte ergänzen, falls in Bestands-DB nicht vorhanden
            await cur.execute(
                """
                SELECT COUNT(*)
                FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_SCHEMA = %s AND TABLE_NAME = %s AND COLUMN_NAME = 'value'
                """,
                (settings.DB_NAME, "docs_article_likes"),
            )
            row = await cur.fetchone()
            if not (row and row[0] and int(row[0]) > 0):
                await cur.execute("ALTER TABLE docs_article_likes ADD COLUMN value TINYINT NOT NULL DEFAULT 1")

    logger.info("Datenbanktabellen initialisiert")
