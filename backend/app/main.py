
import asyncio
import logging
from contextlib import asynccontextmanager
import httpx

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, HTMLResponse, RedirectResponse, JSONResponse
from pathlib import Path

from app.config import settings
from app.auth.router import router as auth_router
from app.servers.router import router as servers_router
from app.database import init_pool, close_pool, init_tables
from app.auth.service import discord_service
from app.services.astra_client import astra_client
from app.auth.sessions import session_manager
from app.support.router import router as support_router
from app.monitoring.router import router as monitoring_router
from app.docs_likes.router import router as docs_likes_router
from app.monitoring.service import start_scheduler, stop_scheduler
from app.moderation.router import router as moderation_router
from app.tickets.router import router as tickets_router
from app.personalization.router import router as personalization_router
from app.changelog.router import router as changelog_router
from app.roles.router import router as roles_router
from app.levels.router import router as levels_router
from app.uploads.router import router as uploads_router
from app.modules.router import router as modules_router
from app.integrations.router import router as integrations_router
from app.admin.router import router as admin_router
from app.admin.updates_public import router as updates_public_router
from app.profile.router import router as profile_router


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("astra")


async def _cleanup_loop():
    """Periodische Bereinigung abgelaufener Sessions, States und Exchange-Tokens."""
    while True:
        try:
            await asyncio.sleep(3600)  # Jede Stunde
            await session_manager.cleanup()
        except asyncio.CancelledError:
            break
        except Exception:
            logger.exception("Fehler bei der periodischen Bereinigung")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_pool()
    await init_tables()

    # Langlebige HTTPX-Clients (Connection Reuse / Keep-Alive)
    limits = httpx.Limits(max_connections=100, max_keepalive_connections=20)
    shared_client = httpx.AsyncClient(limits=limits, timeout=httpx.Timeout(10.0, connect=5.0))
    # In Services injizieren
    discord_service.set_client(shared_client)
    astra_client.set_client(shared_client)

    cleanup_task = asyncio.create_task(_cleanup_loop())

    # Monitoring-Scheduler starten
    await start_scheduler(interval=120)

    # Seed updates only if the JSON file was just created (empty)
    try:
        from app.admin.updates_store import get_all_updates, import_updates
        from app.admin.updates_seed import SEED_UPDATES
        existing = get_all_updates()
        if len(existing) == 0:
            added = import_updates(SEED_UPDATES)
            logger.info("Updates-Migration: %d Einträge initial importiert", added)
        else:
            logger.info("Updates-Datei enthält bereits %d Einträge, Seed übersprungen", len(existing))
    except Exception:
        logger.exception("Fehler bei der Updates-Migration")

    logger.info("Astra Dashboard Backend gestartet")

    yield

    # Shutdown
    # HTTPX-Client schließen
    try:
        await shared_client.aclose()
    except Exception:
        logger.exception("Fehler beim Schließen des HTTPX-Clients")
    await stop_scheduler()
    cleanup_task.cancel()
    try:
        await cleanup_task
    except asyncio.CancelledError:
        pass

    await close_pool()

    logger.info("Astra Dashboard Backend heruntergefahren")


# Validate configuration at startup (before lifespan)
settings.validate()


# FastAPI application
# Automatic Swagger documentation is disabled because we provide
# our own Swagger UI route with the correct OpenAPI URL.
app = FastAPI(
    title="Astra Dashboard Backend",
    description=(
        "HTTP API für das Astra Dashboard und den Bot-Proxy.\n\n"
        "Diese API stellt Endpunkte für Authentifizierung, Server‑Verwaltung, Module, Rollen, Levels, Moderation, \n"
        "Uploads und weitere Verwaltungsfunktionen bereit. Die Spezifikation ist über /api/openapi.json abrufbar."
    ),
    version="1.0.0",
    contact={
        "name": "Astra Team",
        "url": "https://astra.bot/",
        "email": "support@astra.bot",
    },
    license_info={
        "name": "Proprietary",
        "identifier": "Proprietary",
    },
    lifespan=lifespan,
    docs_url=None,
)


# Swagger UI – CSP‑kompatibel, lokal ausgeliefert
DOCS_DIR = Path(__file__).parent / "docs"
ASSETS_DIR = DOCS_DIR / "assets"

# Statische Assets mounten (CSS/JS/Favicon)
app.mount("/api/docs/assets", StaticFiles(directory=str(ASSETS_DIR)), name="swagger-assets")

# Öffentliche Uploads (für Reaction-Role-Embed-Bilder etc.)
UPLOADS_DIR = Path(__file__).parent.parent / "uploads_data"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")


@app.get("/api/docs", include_in_schema=False)
async def swagger_docs_page() -> FileResponse:
    # Liefert eine reine HTML-Datei ohne Inline-JS, die nur lokale Ressourcen referenziert
    return FileResponse(path=str(DOCS_DIR / "swagger.html"), media_type="text/html")


@app.get("/api/docs/swagger-init.js", include_in_schema=False)
async def swagger_init_js() -> FileResponse:
    # Liefert die lokale Initialisierungsdatei (ohne Inline-JS)
    return FileResponse(path=str(DOCS_DIR / "swagger-init.js"), media_type="application/javascript")


@app.get("/docs", include_in_schema=False)
async def legacy_docs_redirect():
    # Bewahrt Abwärtskompatibilität, ohne die Seite doppelt zu pflegen
    return RedirectResponse(url="/api/docs", status_code=307)


# Alias, damit die OpenAPI-Spezifikation lokal auch unter /api/openapi.json verfügbar ist
@app.get("/api/openapi.json", include_in_schema=False)
async def openapi_alias() -> JSONResponse:
    # Generiere (und cache) ein erweitertes OpenAPI‑Dokument mit Tag‑Beschreibungen
    if not getattr(app, "_cached_openapi", None):
        schema = app.openapi()
        # Ergänze Tag‑Beschreibungen nur einmal
        tag_docs = [
            {"name": "Auth", "description": "Login/Logout‑Flows über Discord OAuth2 und Session‑Infos."},
            {"name": "Servers", "description": "Lesender Zugriff auf verwaltbare Discord‑Server (Guilds) des angemeldeten Nutzers."},
            {"name": "Bot-Module", "description": "Proxy‑Endpunkte zu internen Bot‑Modulen (best effort Weiterleitung)."},
            {"name": "Roles", "description": "Rollenbezogene Verwaltungsfunktionen (lesen/ändern), sofern vom Bot unterstützt."},
            {"name": "Levels", "description": "Level‑/XP‑bezogene Lesefunktionen und Einstellungen."},
            {"name": "Moderation", "description": "Moderationsmodule wie AutoReact, Automod‑Regeln, usw."},
            {"name": "Support", "description": "Support‑Formulare und Hilfsendpunkte des Dashboards."},
            {"name": "Tickets", "description": "Ticket‑System Endpunkte (erstellen, listen, Status)."},
            {"name": "Personalization", "description": "Personalisierungs‑ und Branding‑bezogene Endpunkte."},
            {"name": "Changelog", "description": "Änderungsprotokoll‑Endpunkte des Dashboards."},
            {"name": "Monitoring", "description": "Zustands‑/Monitoring‑Endpunkte für Statusanzeigen."},
            {"name": "Uploads", "description": "Uploads statischer Ressourcen und deren Auslieferung."},
            {"name": "Docs", "description": "Dokumentations‑bezogene Hilfsendpunkte (Likes/Artikel)."},
            {"name": "Health", "description": "Einfache Health‑Checks des Dienstes."},
        ]
        names_in_schema = {t.get("name") for t in schema.get("tags", [])}
        for t in tag_docs:
            if t["name"] not in names_in_schema:
                schema.setdefault("tags", []).append(t)
        # Externe Doku/Serverfelder ergänzen (nicht sicherheitskritisch)
        schema.setdefault("externalDocs", {
            "description": "Swagger UI",
            "url": "/api/docs",
        })
        schema.setdefault("servers", [
            {"url": "/", "description": "Standard (gleiches Origin)"},
            {"url": "/api", "description": "API‑Präfix"},
        ])
        app._cached_openapi = schema
    return JSONResponse(app._cached_openapi)


# Security-Header-Middleware
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request as StarletteRequest
from starlette.responses import Response as StarletteResponse


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: StarletteRequest, call_next) -> StarletteResponse:
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        response.headers["X-Frame-Options"] = "DENY"
        if settings.SESSION_COOKIE_SECURE:
            response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains"
        # Cache-Control für Auth-Antworten
        if request.url.path.startswith("/auth/"):
            response.headers["Cache-Control"] = "no-store"
        return response


app.add_middleware(SecurityHeadersMiddleware)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "OPTIONS", "DELETE"],
    allow_headers=["Content-Type", "Accept"],
)


# API routers
# Auth bleibt bewusst ohne /api-Prefix, da die bestehende Infrastruktur /auth/* direkt zum Backend proxied
app.include_router(auth_router)
app.include_router(servers_router)

# Support-API wird unter /api/support/* bereitgestellt, damit der Frontend-Client
# (Basis /api) konsistent darauf zugreifen kann und Apache /api/* → FastAPI weiterleitet
app.include_router(support_router, prefix="/api")
app.include_router(monitoring_router, prefix="/api")
app.include_router(moderation_router)
app.include_router(docs_likes_router, prefix="/api")
app.include_router(tickets_router)
app.include_router(personalization_router)
app.include_router(changelog_router)
app.include_router(roles_router)
app.include_router(levels_router)
app.include_router(uploads_router)
app.include_router(modules_router, prefix="/api")
app.include_router(integrations_router)
app.include_router(admin_router)
app.include_router(updates_public_router)
app.include_router(profile_router)


# Health check – available at both /health (direct) and /api/health (via reverse proxy)
@app.get(
    "/health",
    tags=["Health"],
    summary="Health‑Check (Root)",
    description="Einfacher Health‑Check des Backends; gibt den Zustand des Dienstes zurück.",
)
async def health_check():
    return {"status": "healthy"}


@app.get(
    "/api/health",
    tags=["Health"],
    summary="Health‑Check (API‑Pfad)",
    description="Gleicher Health‑Check wie /health; wird über den Reverse‑Proxy unter /api/health bereitgestellt.",
)
async def api_health_check():
    return {"status": "healthy"}


# Local development
if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
    )
