# API-Routing-Architektur

## Ziel
Diese Datei beschreibt die **aktuelle Routing-Logik** zwischen Frontend, Reverse-Proxy und FastAPI-Backend.

## Backend-Routing (FastAPI)

### Basisprinzip
- Auth-Endpunkte laufen **ohne** `/api`-Prefix:
  - `/auth/*`
- Modul-Endpunkte laufen **mit** `/api`-Prefix:
  - `/api/*`
- Health-Checks existieren doppelt:
  - `/health` (direkt)
  - `/api/health` (Proxy-konform)

### Wichtige öffentliche Pfade (Auszug)

| Pfad | Zweck |
|------|------|
| `/auth/discord/login` | OAuth2-Login starten |
| `/auth/discord/callback` | OAuth2-Callback |
| `/auth/me` | Session/User prüfen |
| `/auth/logout` | Session beenden |
| `/api/servers` | Serverliste |
| `/api/support/*` | User-/Admin-Ticketsystem |
| `/api/status/*` | Monitoring- und Statusdaten |
| `/api/tickets/*` | Ticket-Panel-Konfiguration |
| `/api/guilds/{guild_id}/autorole` | Autorole-Endpunkte |
| `/api/docs` | Swagger UI |
| `/api/openapi.json` | OpenAPI-Spezifikation |

### Frontend API-Client

Der `apiClient` in `src/lib/api-client.ts` verwendet `API_BASE_URL = '/api'` als Basis.

**Regel:** Endpoints, die an `apiClient.get()` / `apiClient.post()` übergeben werden, dürfen **nicht** mit `/api/` beginnen, da der Prefix bereits in der Basis-URL enthalten ist.

Beispiele:
- ✅ `apiClient.get('/servers')` → `/api/servers`
- ✅ `apiClient.get('/support/tickets')` → `/api/support/tickets`
- ✅ `apiClient.get('/auth/me')` → `/auth/me` (Auth-Endpunkte nutzen separate Basis)
- ❌ `apiClient.get('/api/servers')` → `/api/api/servers` (doppeltes Prefix!)

Ein Dev-Guard (`assertNoDoubleApiPrefix`) warnt in der Entwicklungsumgebung bei Verstößen.

### Apache Reverse-Proxy (VPS-Konfiguration)

Die folgenden ProxyPass-Regeln müssen auf dem VPS konfiguriert sein:

```apache
# API-Endpunkte → FastAPI (Pfad wird 1:1 weitergeleitet)
ProxyPass /api/ http://127.0.0.1:8000/api/
ProxyPassReverse /api/ http://127.0.0.1:8000/api/

# Auth-Endpunkte → FastAPI
ProxyPass /auth/ http://127.0.0.1:8000/auth/
ProxyPassReverse /auth/ http://127.0.0.1:8000/auth/

# Alle anderen Pfade → Frontend (SPA)
# (z.B. über DocumentRoot oder separaten ProxyPass auf den Vite-Build)
```

**Wichtig:** Apache leitet `/api/*` und `/auth/*` **ohne Pfad-Umschreibung** an FastAPI weiter. Die Pfade auf FastAPI-Seite müssen exakt den öffentlichen URLs entsprechen.

### Interaktive API-Referenz

- Swagger UI: `https://<domain>/api/docs` (lokal ausgeliefert, CSP‑konform, ohne externe CDNs)
- OpenAPI JSON: `https://<domain>/api/openapi.json`
