# Astra Dashboard

Modernes, responsives Web-Dashboard für den Discord-Bot `Astra` mit React/TypeScript-Frontend und FastAPI-Backend.

## Überblick
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4
- **Backend:** FastAPI, MySQL-gestützte Sessions, interner Astra-API-Client
- **Auth:** Discord OAuth2 mit serverseitigen Sessions (HttpOnly-Cookies)
- **Module:** Serverübersicht, Moderation/Automod, Tickets (User + Admin), Rollen, Personalisierung, Status/Monitoring, Changelog, Docs

## Projektstruktur
- `src/` – Frontend (Seiten, Komponenten, Services)
- `backend/` – FastAPI-Backend (Router, Services, DB)
- `docs/` – technische Projektdokumentation
- `tests/` – visuelle Tests (Playwright)

## Entwicklung starten

### Voraussetzungen
- Node.js `20.20.2+`
- npm `10.8.2+`
- Python `3.9+`
- laufende MySQL-Datenbank für das Backend

### Setup
1. Abhängigkeiten installieren:
   ```bash
   npm install
   ```
2. Backend konfigurieren:
   - `backend/.env.example` nach `backend/.env` kopieren
   - benötigte Variablen setzen (Discord OAuth, DB, Secrets)
3. Entwicklungsmodus starten (Frontend + Backend parallel):
   ```bash
   npm run dev
   ```

## Qualitätschecks
- TypeScript-Check:
  ```bash
  npx tsc --noEmit
  ```
- Build:
  ```bash
  npm run build
  ```

## Bekannter aktueller Hinweis
- Der Build ist derzeit projektweit durch einen bestehenden Importfehler in `src/components/ui/EmojiPicker.tsx` blockiert (`flag-icons/css/flag-icons.min.css` nicht auflösbar). Dieser Zustand ist dokumentiert und nicht durch die Ticket-Responsive-Änderungen verursacht.