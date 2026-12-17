# Astra Backend - Setup & Dokumentation

Dieses Backend stellt die API- und Authentifizierungsfunktionen für das Astra Dashboard bereit (Discord OAuth2, Session-Management, Modul-Endpoints, Monitoring).

## Voraussetzungen

- Python 3.9+
- MySQL-Datenbank
- Discord Developer Application

## Installation

1. Navigiere in das `backend`-Verzeichnis:
   ```bash
   cd backend
   ```

2. Erstelle eine virtuelle Umgebung (optional, empfohlen):
   ```bash
   python -m venv .venv
   # Linux/macOS
   source .venv/bin/activate
   # Windows (PowerShell)
   .\.venv\Scripts\Activate.ps1
   ```

3. Installiere die Abhängigkeiten:
   ```bash
   pip install -r requirements.txt
   ```

4. Konfiguriere die Umgebungsvariablen:
   - Kopiere `.env.example` nach `.env`
   - Setze mindestens Discord OAuth-Daten, `SESSION_SECRET` (>= 32 Zeichen) und DB-Zugangsdaten

## Discord Developer Portal Einstellungen

Um den Login zu ermöglichen, müssen folgende Einstellungen im [Discord Developer Portal](https://discord.com/developers/applications) vorgenommen werden:

1. Wähle deine Application aus.
2. Gehe zu **OAuth2** -> **General**.
3. Füge unter **Redirects** folgende URI hinzu:
   `http://127.0.0.1:8000/auth/discord/callback`
4. Kopiere die **Client ID** und das **Client Secret** in deine `.env` Datei.

## Starten des Backends

```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Das Backend ist dann unter `http://127.0.0.1:8000` erreichbar.

## API-Endpunkte (Auszug)

### Auth
- `GET /auth/discord/login`
- `GET /auth/discord/callback`
- `GET /auth/me`
- `POST /auth/logout`

### Health & Doku
- `GET /health`
- `GET /api/health`
- `GET /api/docs`
- `GET /api/openapi.json`

### Module (Auszug)
- `GET /api/servers`
- `GET /api/support/tickets`
- `GET /api/status/services`
- `GET /api/guilds/{guild_id}/autorole`

## Sicherheit

- **HttpOnly Cookies**: Session-IDs sind nicht über JavaScript zugänglich.
- **State-Validierung**: Schutz gegen CSRF während des OAuth-Flows.
- **MySQL Sessions**: Sessions werden persistent in MySQL gespeichert (SHA-256 Token-Hashing, TTL, Inaktivitäts-Timeout).
- **CORS**: Streng konfigurierte Origins (nur das Frontend hat Zugriff).

## Hinweis
- Die vollständige und aktuelle API-Übersicht befindet sich in `docs/api-routing.md` sowie in der OpenAPI-Doku unter `/api/docs`.
