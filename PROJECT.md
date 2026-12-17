# PROJECT.md - Astra Dashboard

## Projektziel
Entwicklung eines modernen, hochwertigen und vollständig responsiven Web-Dashboards für den Discord-Bot "Astra". Das Dashboard dient zur Verwaltung von Server-Einstellungen, Statistiken und Community-Features.

## Technologie-Stack
- **Frontend:** React 19, TypeScript, Vite 8
- **Styling:** Tailwind CSS 4, shadcn/ui, Lucide Icons
- **Backend:** FastAPI (Python), HTTPX, python-dotenv
- **Entwicklungsumgebung:** Node.js 20.20.2+, npm 10.8.2+

## Architektur
Das Projekt besteht aus einem React-Frontend und einem FastAPI-Backend.
- **Authentifizierung:** Discord OAuth2 (identify scope).
- **Session-Management:** Serverseitige, persistente MySQL-Sessions mit HttpOnly-Cookies.
- **Sicherheit:** OAuth2-State-Validierung, CORS-Whitelist, konfigurierbare Secure-Cookies.
- **Zustand:** Das Frontend nutzt einen zentralen `AuthContext` zur Verwaltung des Authentifizierungsstatus.
- **Consent-Management:** Zentrales Cookie-Consent-System mit Banner, Einstellungsdialog, Versionierung und Widerrufmöglichkeit über „Cookie-Einstellungen".
- **Monitoring:** Öffentliche Statusseite und Monitoring-Backend mit periodischen Service-Checks.
- **Dokumentation im Produkt:** Eigene `/docs`-Plattform im Frontend sowie OpenAPI/Swagger unter `/api/docs`.

## Infrastruktur (Ziel)
- **Betriebssystem:** Ubuntu 24.04 LTS
- **Webserver:** Apache2
- **Domains:**
  - test.astra-bot.de
  - api-test.astra-bot.de
  - astra-bot.de
