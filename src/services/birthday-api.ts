import { apiClient } from '@/lib/api-client';
import { toBool, toIdOrNull } from '@/lib/normalizers';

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
    const raw = await ensureJson<Partial<BirthdayConfig> & Record<string, unknown>>(res);
    return {
      success: toBool((raw as any)?.success) || true,
      channel_id: toIdOrNull(raw.channel_id),
      message_template: typeof raw.message_template === 'string' ? raw.message_template : '',
      send_hour: typeof raw.send_hour === 'number' ? raw.send_hour : 9,
      send_minute: typeof raw.send_minute === 'number' ? raw.send_minute : 0,
      tz_name: typeof raw.tz_name === 'string' ? raw.tz_name : 'UTC',
      use_embed: toBool(raw.use_embed),
      enabled: toBool(raw.enabled),
    };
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
