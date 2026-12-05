import type { DocArticle } from '../types';

export const apiReference: DocArticle = {
  slug: 'api-reference',
  title: 'API-Referenz',
  description: 'Vollständige Dokumentation aller HTTP-Endpunkte. Interaktive Referenz: /api/docs · Stand: 05.12.2026',
  category: 'Technik & API',
  categorySlug: 'technik',
  readingTime: 8,
  popular: true,
  sections: [
    {
      id: 'swagger',
      title: 'Interaktive Swagger-Dokumentation',
      level: 2,
      content: `Die vollständige, interaktive API-Referenz steht lokal unter \`/api/docs\` bereit (CSP‑kompatibel, ohne externe CDNs).\n\nHinweis: Diese Text‑Referenz fasst die wichtigsten Endpunkte zusammen. Verbindlich ist die OpenAPI‑Spezifikation unter \`/api/openapi.json\`.`,
    },
    {
      id: 'ueberblick',
      title: 'Endpunkt-Übersicht',
      level: 2,
      content: `| Endpunkt | Methode | Auth | Beschreibung |
|---|---|---|---|
| \`/auth/discord/login\` | GET | – | OAuth2-Login starten |
| \`/auth/discord/callback\` | GET | – | OAuth2-Callback |
| \`/auth/exchange\` | POST | – | Exchange-Token einlösen |
| \`/auth/me\` | GET | Session | Benutzerdaten abrufen |
| \`/auth/logout\` | POST | Session | Abmelden |
| \`/api/servers\` | GET | Session | Serverliste |
| \`/api/servers/{guild_id}\` | GET | Session | Serverdetails |
| \`/api/servers/{guild_id}/stats30d\` | GET | Session | 30‑Tage‑Statistiken |
| \`/api/guilds/{guild_id}/autorole\` | GET/PUT | Session | Autorole lesen/aktualisieren |
| \`/api/guilds/{guild_id}/reactionroles\` | GET/POST | Session | Reaction‑Role Nachrichten auflisten/erstellen |
| \`/api/guilds/{guild_id}/reactionroles/{message_id}\` | GET/DELETE | Session | Details/Löschen einer Reaction‑Role |
| \`/api/guilds/{guild_id}/reactionroles/{message_id}/meta\` | PATCH | Session | Metadaten anpassen |
| \`/api/guilds/{guild_id}/reactionroles/{message_id}/entries\` | PUT | Session | Einträge ersetzen |
| \`/api/uploads/reactionroles/{guild_id}\` | POST | Session | Bild/Thumbnail hochladen (öffentlich abrufbare URL) |
| \`/api/changelog/{guild_id}\` | GET | Session | Serverbezogene Changelog‑Einträge |
| \`/status/\` | GET | – | Öffentlicher Gesamtstatus |
| \`/status/services\` | GET | – | Öffentlicher Dienststatus |
| \`/status/incidents\` | GET | – | Öffentliche Störungshistorie |
| \`/status/heartbeat\` | POST | X‑API‑Key | Interner Heartbeat‑Endpunkt |
| \`/docs/articles/{slug}/likes\` | GET | – | Likes‑Zähler + persönl. Zustand (Like/Dislike) |
| \`/docs/articles/{slug}/like\` | POST/DELETE | Same‑Origin | Like setzen/entfernen |
| \`/docs/articles/{slug}/dislike\` | POST/DELETE | Same‑Origin | Dislike setzen/entfernen |
| \`/support/tickets\` | GET/POST | Session | Eigene Tickets auflisten/erstellen |
| \`/support/tickets/{id}\` | GET | Session | Ticketdetails |
| \`/support/tickets/{id}/reply\` | POST | Session+Same‑Origin | Antwort posten |
| \`/support/tickets/{id}/reopen\` | POST | Session+Same‑Origin | Ticket wieder öffnen |
| \`/support/admin/counters\` | GET | Admin | Ticketzähler |
| \`/support/admin/tickets\` | GET | Admin | Alle Tickets (mit Filtern) |
| \`/support/admin/tickets/{id}/status\` | POST | Admin+Same‑Origin | Ticketstatus ändern |
| \`/support/admin/tickets/{id}/priority\` | POST | Admin+Same‑Origin | Ticketpriorität ändern |
| \`/support/admin/tickets/{id}\` | DELETE | Admin+Same‑Origin | Ticket löschen |
| \`/support/admin/tickets/{id}/user-info\` | GET | Admin | Benutzerprofil zum Ticket |
| \`/support/admin/tickets/{id}/user-history\` | GET | Admin | Tickethistorie des Benutzers |`,
    },
    {
      id: 'auth-me',
      title: 'GET /auth/me',
      level: 2,
      content: `Gibt die Benutzerdaten der aktuellen Session zurück.

**Authentifizierung:** Session-Cookie (\`session_id\`)

**Response (200):**
\`\`\`json
{
  "authenticated": true,
  "user": {
    "id": "123456789",
    "username": "beispielnutzer",
    "display_name": "Beispiel Nutzer",
    "avatar_url": "https://cdn.discordapp.com/avatars/123456789/abc123.png"
  }
}
\`\`\`

**Fehler:** \`401\` – Kein Cookie oder Session abgelaufen`,
    },
    {
      id: 'auth-exchange',
      title: 'POST /auth/exchange',
      level: 2,
      content: `Tauscht ein einmaliges Exchange-Token gegen ein Session-Cookie.

**Request-Body:**
\`\`\`json
{
  "token": "exchange_token_string"
}
\`\`\`

**Response (200):** Benutzerdaten (wie \`/auth/me\`) + setzt \`session_id\`-Cookie

**Fehler:** \`400\` – Fehlendes Token | \`401\` – Token ungültig oder abgelaufen`,
    },
    {
      id: 'auth-logout',
      title: 'POST /auth/logout',
      level: 2,
      content: `Beendet die aktuelle Session und löscht das Cookie.

**Zusätzliche Prüfung:** Origin-Header gegen CORS-Whitelist

**Response (200):**
\`\`\`json
{
  "success": true
}
\`\`\`

**Fehler:** \`403\` – Origin nicht in Whitelist`,
    },
    {
      id: 'api-servers',
      title: 'GET /api/servers',
      level: 2,
      content: `Gibt die Serverliste des angemeldeten Nutzers zurück.

**Authentifizierung:** Session-Cookie

**Response (200):**
\`\`\`json
{
  "servers": [
    { "id": "111222333444555", "name": "Mein Server", "icon": "https://cdn.discordapp.com/icons/.../icon.png" }
  ]
}
\`\`\`

**Fehler:** \`401\` | \`403\` | \`502\` | \`503\` | \`504\``,
    },
    {
      id: 'api-server-detail',
      title: 'GET /api/servers/{guild_id}',
      level: 2,
      content: `Gibt Detailinformationen zu einem Server zurück.

**Pfad-Parameter:** \`guild_id\` (string) – Discord Guild-ID

**Response (200):**
\`\`\`json
{
  "id": "111222333444555",
  "name": "Mein Server",
  "owner_id": "999888777666555"
}
\`\`\`

**Fehler:** \`401\` | \`403\` | \`404\` | \`502\` | \`503\` | \`504\``,
    },
    {
      id: 'api-stats30d',
      title: 'GET /api/servers/{guild_id}/stats30d',
      level: 2,
      content: `Gibt aggregierte Serverstatistiken der letzten 30 Tage zurück.

**Authentifizierung:** Session‑Cookie

**Response (200) – Beispiel (vereinfacht):**
\`\`\`json
{
  "guild_id": "111222333444555",
  "members": { "count": 1234 },
  "activity": { "messages": 45678 },
  "top_channels": [ { "id": "123", "name": "allgemein" } ]
}
\`\`\`

Fehler: \`401\` | \`403\` | \`404\` | \`502\` | \`503\` | \`504\``,
    },
    // Monitoring (öffentlich)
    {
      id: 'public-status',
      title: 'GET /status/',
      level: 2,
      content: `Aggregierter öffentlicher Status für die Statusseite. **Keine Authentifizierung erforderlich.**

**Response (200) – Beispiel:**
\`\`\`json
{
  "overall": { "status": "ok", "label": "Alle Systeme laufen" },
  "incidents": [],
  "last_updated": "2026-12-05T12:00:00Z"
}
\`\`\`
`,
    },
    {
      id: 'public-services',
      title: 'GET /status/services',
      level: 2,
      content: `Liste aller öffentlichen Dienste mit Status. **Keine Authentifizierung erforderlich.**`,
    },
    {
      id: 'public-incidents',
      title: 'GET /status/incidents',
      level: 2,
      content: `Öffentliche Störungshistorie. **Keine Authentifizierung erforderlich.**`,
    },
    {
      id: 'status-heartbeat',
      title: 'POST /status/heartbeat',
      level: 2,
      content: `Interner Heartbeat‑Endpunkt.

**Header:** \`X-API-Key\` (interner Schlüssel)

**Response (200):** \`{ "status": "ok" }\`

**Fehler:** \`401\` (ungültiger Schlüssel), \`503\` (nicht konfiguriert)`,
    },
    // Support (jetzt unter /support)
    {
      id: 'fehlerbehandlung',
      title: 'Fehlerbehandlung',
      level: 2,
      content: `Fehler der internen Bot-API werden wie folgt umgewandelt:

| Bot-API-Status | Dashboard-Status | Bedeutung |
|---|---|---|
| 401 | 502 | Interner Auth-Fehler (API-Key ungültig) |
| 403 | 403 | Keine Berechtigung |
| 404 | 404 | Server nicht gefunden |
| 503 | 503 | Bot nicht bereit |
| Timeout | 504 | Zeitüberschreitung |
| Connect-Error | 503 | Bot nicht erreichbar |

Interne Details werden nie an den Client weitergegeben.`,
    },
    {
      id: 'support-tickets',
      title: 'Support-Endpunkte (Benutzer)',
      level: 2,
      content: `**GET /support/tickets** – Eigene Tickets auflisten

Query-Parameter: \`offset\` (int), \`limit\` (int, Standard: 50)

**POST /support/tickets** – Neues Ticket erstellen

Request-Body:
\`\`\`json
{
  "subject": "Betreff",
  "category": "Fehler melden",
  "description": "Beschreibung des Anliegens"
}
\`\`\`

Erlaubte Kategorien: \`Fehler melden\`, \`Problem mit einem Befehl\`, \`Problem mit einer Funktion\`, \`Verbesserungsvorschlag\`, \`Allgemeine Frage\`, \`Sonstiges\`

**GET /support/tickets/{id}** – Ticketdetails inkl. Nachrichtenverlauf

Zugriff nur für den Ticket-Ersteller oder Administratoren.

**POST /support/tickets/{id}/reply** – Nachricht senden

Request-Body: \`{ "message": "Nachrichtentext" }\`

Fehler: \`400\` wenn Ticket gelöst ist.

**POST /support/tickets/{id}/reopen** – Gelöstes Ticket wieder öffnen

Nur der Ticket-Ersteller kann ein gelöstes Ticket wieder öffnen. Fehler: \`400\` wenn Ticket nicht gelöst ist, \`403\` wenn nicht der Ersteller.`,
    },
    {
      id: 'support-admin',
      title: 'Support-Endpunkte (Administration)',
      level: 2,
      content: `Alle Admin-Endpunkte erfordern Administrator-Berechtigung (\`403\` bei fehlendem Zugriff).

**GET /support/admin/counters** – Ticketzähler

Response: \`{ "open": 5, "in_progress": 2, "resolved": 10, "total": 17 }\`

**GET /support/admin/tickets** – Alle Tickets auflisten

| Parameter | Typ | Beschreibung |
|---|---|---|
| \`status\` | string | Filtern nach Status (\`open\`, \`in_progress\`, \`resolved\`) |
| \`category\` | string | Filtern nach Kategorie |
| \`priority\` | string | Filtern nach Priorität |
| \`search\` | string | Suche in Ticketnummer, Betreff, Benutzername |
| \`exclude_status\` | string | Status ausschließen (z. B. \`resolved\`) |
| \`offset\` | int | Pagination-Offset |
| \`limit\` | int | Maximale Anzahl (Standard: 50) |

**POST /support/admin/tickets/{id}/status** – Status ändern

Request-Body: \`{ "status": "in_progress" }\`

Erlaubte Werte: \`open\`, \`in_progress\`, \`resolved\`

**POST /support/admin/tickets/{id}/priority** – Priorität ändern

Request-Body: \`{ "priority": "high" }\`

Erlaubte Werte: \`low\`, \`normal\`, \`high\`, \`critical\`

**DELETE /support/admin/tickets/{id}** – Ticket dauerhaft löschen

**GET /support/admin/tickets/{id}/user-info** – Benutzerprofil und Ticketstatistiken

**GET /support/admin/tickets/{id}/user-history** – Alle anderen Tickets des Benutzers`,
    },
  ],
};
