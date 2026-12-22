import logging
from urllib.parse import urlsplit
from fastapi import HTTPException, Request
from app.config import settings

logger = logging.getLogger("astra.security")


async def verify_same_origin(request: Request) -> None:
    """
    Zentrale Browser-Origin-Prüfung für CSRF-Schutz.

    - Liest den Origin-Header aus.
    - Vergleicht ihn exakt mit settings.CORS_ORIGINS.
    - Fehlt der Origin oder ist nicht erlaubt → 403.

    Hinweis: Diese Prüfung ist für browserbasierte, session-authentifizierte
    Schreibzugriffe gedacht und kann als FastAPI-Dependency genutzt werden.
    """
    if request.method.upper() in {"GET", "HEAD", "OPTIONS"}:
        return None

    origin = request.headers.get("origin")
    if not origin:
        logger.warning("Anfrage ohne Origin-Header blockiert (Pfad: %s)", request.url.path)
        raise HTTPException(status_code=403, detail="Forbidden origin")

    try:
        origin_parts = urlsplit(origin)
    except Exception:
        logger.warning("Ungültiger Origin-Header blockiert: %s (Pfad: %s)", origin, request.url.path)
        raise HTTPException(status_code=403, detail="Forbidden origin")

    if origin_parts.scheme not in {"http", "https"} or not origin_parts.hostname:
        logger.warning("Origin ohne gültiges Schema/Host blockiert: %s (Pfad: %s)", origin, request.url.path)
        raise HTTPException(status_code=403, detail="Forbidden origin")

    # Exakter Abgleich gegen konfigurierte Browser-Origins
    if origin not in settings.CORS_ORIGINS:
        logger.warning("Anfrage mit nicht erlaubter Origin blockiert: %s (Pfad: %s)", origin, request.url.path)
        raise HTTPException(status_code=403, detail="Forbidden origin")

    # Host-Konsistenz: schützt gegen fehlerhafte Host-Header
    host_header = request.headers.get("host", "")
    if not host_header:
        logger.warning("Anfrage ohne Host-Header blockiert (Pfad: %s)", request.url.path)
        raise HTTPException(status_code=403, detail="Forbidden origin")

    host_only = host_header.split(":", 1)[0].strip().lower()
    request_host = (request.url.hostname or "").strip().lower()
    if host_only and request_host and host_only != request_host:
        logger.warning(
            "Host-Header-Mismatch blockiert: host=%s request_host=%s (Pfad: %s)",
            host_header,
            request_host,
            request.url.path,
        )
        raise HTTPException(status_code=403, detail="Forbidden origin")

    # Erfolgsfall: einfach zurückkehren
    return None
