import { apiClient } from '@/lib/api-client';

export interface GoalCondition {
  type: string;
  target: number;
  current?: number;
}

export interface CommunityGoal {
  id: string;
  channel_id: string;
  ends_at: string;
  reward_role_id?: string | null;
  reward_text?: string | null;
  conditions: GoalCondition[];
  active?: boolean;
  finished?: boolean;
}

export interface GoalsResponse {
  success: boolean;
  goals: CommunityGoal[];
}

export interface GoalStatusResponse {
  success: boolean;
  goal?: CommunityGoal | null;
}

export interface CreateGoalPayload {
  channel_id: string;
  ends_at: string;
  reward_role_id?: string;
  reward_text?: string;
  conditions: { type: string; target: number }[];
}

function ensureJson<T = unknown>(res: Response): Promise<T> {
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return res.text().then((t) => {
    const preview = t.slice(0, 160).replace(/\s+/g, ' ').trim();
    throw new Error(`Unerwartete Antwort (${res.status}): ${preview}`);
  });
}

export const goalsApi = {
  async getGoals(guildId: string, includeFinished = false): Promise<GoalsResponse> {
    const qs = includeFinished ? '?include_finished=true' : '';
    const res = await apiClient.get(`/goals/${guildId}${qs}`);
    if (!res.ok) throw new Error(`Ziele konnten nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async getStatus(guildId: string): Promise<GoalStatusResponse> {
    const res = await apiClient.get(`/goals/${guildId}/status`);
    if (!res.ok) throw new Error(`Ziel-Status konnte nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async createGoal(guildId: string, payload: CreateGoalPayload): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/goals/${guildId}`, payload);
    if (!res.ok) {
      const data = await ensureJson<{ error?: string }>(res);
      throw new Error(data.error || `Fehler beim Erstellen (${res.status})`);
    }
    return ensureJson(res);
  },

  async setActive(guildId: string, goalId: string, active: boolean): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/goals/${guildId}/${goalId}/active`, { active });
    if (!res.ok) {
      const data = await ensureJson<{ error?: string }>(res);
      throw new Error(data.error || `Fehler beim Aktivieren/Deaktivieren (${res.status})`);
    }
    return ensureJson(res);
  },

  async deleteGoal(guildId: string, goalId: string): Promise<{ success: boolean }> {
    const res = await apiClient.delete(`/goals/${guildId}/${goalId}`);
    if (!res.ok) {
      const data = await ensureJson<{ error?: string }>(res);
      throw new Error(data.error || `Fehler beim Löschen (${res.status})`);
    }
    return ensureJson(res);
  },
};

export default goalsApi;
