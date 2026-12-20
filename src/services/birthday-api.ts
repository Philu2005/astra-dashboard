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
    // Viele Endpunkte kapseln Daten unter `data` oder `config` – unterstütze beides (config > data > root)
    const payload: Record<string, unknown> =
      (raw as any)?.config ?? (raw as any)?.data ?? (raw as any);

    const rawEnabled =
      (payload as any)?.enabled ??
      (payload as any)?.active ??
      (payload as any)?.is_enabled ??
      (payload as any)?.status;

    const rawChannel =
      (payload as any)?.channel_id ??
      (payload as any)?.channelId ??
      (payload as any)?.channel ??
      (payload as any)?.channelID;

    const rawTemplate = (payload as any)?.message_template;
    const rawHour = (payload as any)?.send_hour;
    const rawMinute = (payload as any)?.send_minute;
    const rawTz = (payload as any)?.tz_name;
    const rawEmbed = (payload as any)?.use_embed ?? (payload as any)?.embed ?? (payload as any)?.useEmbed;

    return {
      success: toBool((raw as any)?.success) || true,
      channel_id: toIdOrNull(rawChannel),
      message_template: typeof rawTemplate === 'string' ? rawTemplate : '',
      send_hour: typeof rawHour === 'number' ? (rawHour as number) : 9,
      send_minute: typeof rawMinute === 'number' ? (rawMinute as number) : 0,
      tz_name: typeof rawTz === 'string' ? (rawTz as string) : 'UTC',
      use_embed: toBool(rawEmbed),
      enabled: toBool(rawEnabled),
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
