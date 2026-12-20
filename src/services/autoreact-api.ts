import { apiClient } from '@/lib/api-client';

export interface AutoReactRule {
  channel_id: string;
  emoji: string;
}

export interface AutoReactResponse {
  success: boolean;
  rules: AutoReactRule[];
}

function ensureJson<T = unknown>(res: Response): Promise<T> {
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return res.text().then((t) => {
    const preview = t.slice(0, 160).replace(/\s+/g, ' ').trim();
    throw new Error(`Unerwartete Antwort (${res.status}): ${preview}`);
  });
}

export const autoReactApi = {
  async getRules(guildId: string): Promise<AutoReactResponse> {
    const res = await apiClient.get(`/autoreact/${guildId}`);
    if (!res.ok) throw new Error(`AutoReact-Regeln konnten nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async upsertRule(guildId: string, rule: AutoReactRule): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/autoreact/${guildId}`, rule);
    if (!res.ok) {
      const data = await ensureJson<{ error?: string }>(res);
      throw new Error(data.error || `Fehler beim Speichern (${res.status})`);
    }
    return ensureJson(res);
  },

  async deleteRule(guildId: string, channelId: string): Promise<{ success: boolean }> {
    const res = await apiClient.delete(`/autoreact/${guildId}`, { channel_id: channelId });
    if (!res.ok) {
      const data = await ensureJson<{ error?: string }>(res);
      throw new Error(data.error || `Fehler beim Löschen (${res.status})`);
    }
    return ensureJson(res);
  },
};

export default autoReactApi;
