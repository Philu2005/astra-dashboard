import { apiClient } from '@/lib/api-client';
import { toBool, toIdOrNull, toNumber } from '@/lib/normalizers';

export interface CountingConfig {
  success: boolean;
  enabled: boolean;
  channel_id: string | null;
  current: number;
}

function ensureJson<T = unknown>(res: Response): Promise<T> {
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return res.text().then((t) => {
    const preview = t.slice(0, 160).replace(/\s+/g, ' ').trim();
    throw new Error(`Unerwartete Antwort (${res.status}): ${preview}`);
  });
}

export const countingApi = {
  async getConfig(guildId: string): Promise<CountingConfig> {
    const res = await apiClient.get(`/counting/${guildId}`);
    if (!res.ok) throw new Error(`Counting konnte nicht geladen werden (${res.status})`);
    const raw = await ensureJson<Partial<CountingConfig> & Record<string, unknown>>(res);
    // API kann die Nutzdaten unter `data` kapseln – unterstütze beides
    const payload: Record<string, unknown> = (raw as any)?.data ?? (raw as any);
    // Behandle historische/abweichende Feldnamen defensiv
    const rawEnabled =
      payload?.enabled ??
      payload?.active ??
      (payload as any)?.is_enabled ??
      (payload as any)?.status; // kann bool, 0/1, "on/off" etc. sein

    const rawChannel =
      (payload as any)?.channel_id ??
      (payload as any)?.channelId ??
      (payload as any)?.channel ??
      (payload as any)?.channelID;

    const rawCurrent =
      (payload as any)?.current ??
      (payload as any)?.last ??
      (payload as any)?.last_number ??
      (payload as any)?.lastNumber;

    return {
      success: toBool((raw as any)?.success) || true, // default to true when endpoint responds 200
      enabled: toBool(rawEnabled),
      channel_id: toIdOrNull(rawChannel),
      current: toNumber(rawCurrent, 0),
    };
  },

  async setChannel(guildId: string, channelId: string): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/counting/${guildId}`, { channel_id: channelId });
    if (!res.ok) {
      const data = await ensureJson<{ error?: string }>(res);
      throw new Error(data.error || `Fehler beim Speichern (${res.status})`);
    }
    return ensureJson(res);
  },

  async disable(guildId: string): Promise<{ success: boolean }> {
    const res = await apiClient.delete(`/counting/${guildId}`);
    if (!res.ok) {
      const data = await ensureJson<{ error?: string }>(res);
      throw new Error(data.error || `Fehler beim Deaktivieren (${res.status})`);
    }
    return ensureJson(res);
  },
};

export default countingApi;
