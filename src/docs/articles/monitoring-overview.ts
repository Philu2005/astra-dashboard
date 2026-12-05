import type { DocArticle } from '../types';

export const monitoringOverview: DocArticle = {
  slug: 'monitoring-overview',
  title: 'Monitoring & Health',
  description: 'Statusendpunkte, Incidents und Heartbeat (X-API-Key). Stand: 05.12.2026',
  category: 'Technik & API',
  categorySlug: 'technik',
  readingTime: 4,
  sections: [
    {
      id: 'status',
      title: 'Öffentliche Statusendpunkte',
      level: 2,
      content: `- **GET /status/** – Aggregierter Gesamtstatus für die Statusseite\n- **GET /status/services** – Status aller Dienste\n- **GET /status/incidents** – Störungshistorie\n\nAlle diese Endpunkte sind öffentlich erreichbar und geben ausschließlich nicht‑sensible Informationen zurück.`,
    },
    {
      id: 'heartbeat',
      title: 'Interner Heartbeat',
      level: 2,
      content: `**POST /status/heartbeat** – Empfängt Heartbeats vom Astra Bot.\n\n- **Header:** \`X-API-Key\` mit internem Schlüssel\n- **Erfolg:** \`{ "status": "ok" }\`\n- **Fehler:** \`401\` (ungültiger Schlüssel), \`503\` (nicht konfiguriert)`,
    },
  ],
};
