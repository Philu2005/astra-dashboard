import { apiClient } from '@/lib/api-client';

export interface DailyStats {
  date: string;
  messages: number;
  voice_minutes: number;
}

export interface ServerStats30d {
  success: boolean;
  guild_id: string;
  members: number;
  messages_30d: number;
  voice_minutes_30d: number;
  daily: DailyStats[];
}

export const serverStatsApi = {
  async getStats30d(guildId: string, userId: string): Promise<ServerStats30d> {
    const res = await apiClient.get(`/servers/${guildId}/stats30d?user_id=${userId}`);
    if (!res.ok) throw new Error(`Stats konnten nicht geladen werden (${res.status})`);
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) return res.json();
    const text = await res.text();
    throw new Error(`Unerwartete Antwort (${res.status}): ${text.slice(0, 160)}`);
  },
};
