import { apiClient } from '@/lib/api-client';

export interface TempVoiceConfig {
  success: boolean;
  enabled: boolean;
  hub_channel_id: string | null;
  category_id: string | null;
  visibility: 'jeder' | 'rolle' | 'privat';
}

export interface TempVoiceUpdatePayload {
  visibility: 'jeder' | 'rolle' | 'privat';
  role_id?: string;
}

function ensureJson<T = unknown>(res: Response): Promise<T> {
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return res.text().then((t) => {
    const preview = t.slice(0, 160).replace(/\s+/g, ' ').trim();
    throw new Error(`Unerwartete Antwort (${res.status}): ${preview}`);
  });
}

export const tempVoiceApi = {
  async getConfig(guildId: string): Promise<TempVoiceConfig> {
    const res = await apiClient.get(`/tempvoice/${guildId}`);
    if (!res.ok) throw new Error(`Temporary Voice konnte nicht geladen werden (${res.status})`);
    // Backend liefert { success: boolean, data: { ...actual config... } }
    const payload = await ensureJson<{ success: boolean; data: Omit<TempVoiceConfig, 'success'> }>(res);
    return { success: payload.success, ...payload.data };
  },

  async updateConfig(guildId: string, payload: TempVoiceUpdatePayload): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/tempvoice/${guildId}`, payload);
    if (!res.ok) {
      const data = await ensureJson<{ error?: string }>(res);
      throw new Error(data.error || `Fehler beim Speichern (${res.status})`);
    }
    return ensureJson(res);
  },

  async deleteConfig(guildId: string): Promise<{ success: boolean }> {
    const res = await apiClient.delete(`/tempvoice/${guildId}`);
    if (!res.ok) {
      const data = await ensureJson<{ error?: string }>(res);
      throw new Error(data.error || `Fehler beim Deaktivieren (${res.status})`);
    }
    return ensureJson(res);
  },
};

export default tempVoiceApi;
