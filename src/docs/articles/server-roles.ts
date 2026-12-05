import type { DocArticle } from '../types';

export const serverRoles: DocArticle = {
  slug: 'server-roles',
  title: 'Serverrollen',
  description: 'Rollen eines Discord-Servers einsehen und verwalten (Autorole & Reaction Roles).',
  category: 'Serververwaltung',
  categorySlug: 'serververwaltung',
  readingTime: 2,
  sections: [
    {
      id: 'ueberblick',
      title: 'Überblick',
      level: 2,
      content: `Für jeden Server können die Discord-Rollen abgerufen werden. Die API liefert folgende Informationen pro Rolle:

| Feld | Typ | Beschreibung |
|---|---|---|
| **id** | string | Discord-Rollen-ID |
| **name** | string | Rollenname |
| **color** | number | Farbe als Integer |
| **position** | number | Position in der Rollenhierarchie |
| **permissions** | string | Discord-Berechtigungsbitfeld |
| **managed** | boolean | Ob die Rolle von einer Integration verwaltet wird |
| **mentionable** | boolean | Ob die Rolle erwähnbar ist |`,
    },
    {
      id: 'autorole',
      title: 'Autorole – Endpunkte',
      level: 2,
      content: `\n- **GET /api/guilds/{guild_id}/autorole** – Aktuelle Autorole-Konfiguration abrufen\n- **PUT /api/guilds/{guild_id}/autorole** – Autorole-Konfiguration aktualisieren\n\nFelder:\n- \`join_enabled\`: boolean\n- \`join_role_id\`: string (Discord-Rollen-ID)\n- \`bot_enabled\`: boolean\n- \`bot_role_id\`: string (Discord-Rollen-ID)`,
    },
    {
      id: 'reaction-roles',
      title: 'Reaction Roles – Endpunkte',
      level: 2,
      content: `\n- **GET /api/guilds/{guild_id}/reactionroles** – Alle Reaction-Role Nachrichten auflisten\n- **POST /api/guilds/{guild_id}/reactionroles** – Neue Reaction-Role Nachricht erstellen\n- **GET /api/guilds/{guild_id}/reactionroles/{message_id}** – Details abrufen\n- **DELETE /api/guilds/{guild_id}/reactionroles/{message_id}** – Reaction-Role entfernen\n- **PATCH /api/guilds/{guild_id}/reactionroles/{message_id}/meta** – Metadaten (Titel, Beschreibung, Farben, Bilder) ändern\n- **PUT /api/guilds/{guild_id}/reactionroles/{message_id}/entries** – Einträge ersetzen (Rolle/Label/Emoji)\n\nUploads für Bilder/Thumbnails über:\n- **POST /api/uploads/reactionroles/{guild_id}** → Antwort enthält öffentliche URL für Embeds.`,
    },
    {
      id: 'verwaltete-rollen',
      title: 'Verwaltete Rollen',
      level: 2,
      content: `Rollen mit \`managed: true\` werden von Discord-Integrationen (Bots, Boosts etc.) automatisch verwaltet. Diese Rollen können nicht manuell zugewiesen oder entfernt werden.

> **Hinweis:** Die direkte Auflistung aller Serverrollen ist kein eigener Endpunkt mehr; die Rolleninformationen werden kontextbezogen über die internen Bot‑Antworten bereitgestellt. Verwaltung ist über Autorole/Reaction‑Roles möglich.`,
    },
  ],
};
