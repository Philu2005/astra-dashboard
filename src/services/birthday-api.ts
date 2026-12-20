import { apiClient } from '@/lib/api-client';

export interface BirthdayConfig {
  success: boolean;
  channel_id: string | null;
  message_template: string;
  send_hour: number;
  send_minute: number;
  tz_name: string;
  use_embed: boolean;
  enabled: boolean;
}

export interface BirthdayUpdatePayload {
  channel_id?: string;
  message_template?: string;
  send_hour?: number;
  send_minute?: number;
  tz_name?: string;
  use_embed?: boolean;
}

function ensureJson<T = unknown>(res: Response): Promise<T> {
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return res.text().then((t) => {
    const preview = t.slice(0, 160).replace(/\s+/g, ' ').trim();
    throw new Error(`Unerwartete Antwort (${res.status}): ${preview}`);
  });
}

export const birthdayApi = {
  async getConfig(guildId: string): Promise<BirthdayConfig> {
    const res = await apiClient.get(`/birthday/${guildId}`);
    if (!res.ok) throw new Error(`Birthday-Konfiguration konnte nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async updateConfig(guildId: string, payload: BirthdayUpdatePayload): Promise<{ success: boolean }> {
    const res = await apiClient.put(`/birthday/${guildId}`, payload);
    if (!res.ok) {
      const data = await ensureJson<{ error?: string }>(res);
      throw new Error(data.error || `Fehler beim Speichern (${res.status})`);
    }
    return ensureJson(res);
  },

  async setEnabled(guildId: string, enabled: boolean): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/birthday/${guildId}/enabled`, { enabled });
    if (!res.ok) {
      const data = await ensureJson<{ error?: string }>(res);
      throw new Error(data.error || `Fehler beim Aktivieren/Deaktivieren (${res.status})`);
    }
    return ensureJson(res);
  },
};

export default birthdayApi;
