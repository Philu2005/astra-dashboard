import { apiClient } from '@/lib/api-client';

export type GoalConditionType =
    | 'messages'
    | 'voice_minutes'
    | 'xp'
    | 'levelups'
    | 'new_users'
    | 'ban_free'
    | 'commands_used';

export interface GoalCondition {
  type: GoalConditionType;
  target: number;
  current?: number;
  progress?: number;
  announced?: boolean;
}

export type GoalStatus = 'active' | 'paused' | 'completed' | 'expired' | 'cancelled';

export interface CommunityGoal {
  id: string;
  goal_id?: string;
  guild_id?: string;
  channel_id: string;
  message_id?: string | null;
  started_at: number;
  ends_at: number;
  finished_at?: number | null;
  created_by?: string | null;
  reward_role_id?: string | null;
  reward_text?: string | null;
  reward_granted?: boolean;
  conditions: GoalCondition[];
  status: GoalStatus;
  active: boolean;
  finished: boolean;
}

export interface GoalsResponse {
  success: boolean;
  goals: CommunityGoal[];
}

export interface GoalStatusResponse {
  success: boolean;
  active_goal?: CommunityGoal | null;
  active?: number;
  finished?: number;
}

export interface GoalConditionInput {
  type: GoalConditionType;
  target: number;
}

export interface GoalPayload {
  channel_id: string;
  ends_at: string | number;
  reward_role_id?: string;
  reward_text?: string;
  conditions: GoalConditionInput[];
}

async function readJson<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return response.json() as Promise<T>;
  const body = await response.text();
  throw new Error(`Unerwartete Antwort (${response.status}): ${body.slice(0, 180).replace(/\s+/g, ' ')}`);
}

async function throwApiError(response: Response, fallback: string): Promise<never> {
  let message = fallback;
  try {
    const data = await readJson<{ error?: string; detail?: string; code?: string }>(response);
    message = data.error || data.detail || data.code || fallback;
  } catch {
    // Keep the readable fallback if the server returned a non-JSON response.
  }
  throw new Error(`${message} (${response.status})`);
}

export const goalsApi = {
  async getGoals(guildId: string, includeFinished = false): Promise<GoalsResponse> {
    const query = includeFinished ? '?include_finished=true' : '';
    const response = await apiClient.get(`/goals/${guildId}${query}`);
    if (!response.ok) return throwApiError(response, 'Community Goals konnten nicht geladen werden.');
    return readJson<GoalsResponse>(response);
  },

  async getStatus(guildId: string): Promise<GoalStatusResponse> {
    const response = await apiClient.get(`/goals/${guildId}/status`);
    if (!response.ok) return throwApiError(response, 'Der Goal-Status konnte nicht geladen werden.');
    return readJson<GoalStatusResponse>(response);
  },

  async createGoal(guildId: string, payload: GoalPayload): Promise<{ success: boolean; goal_id?: string }> {
    const response = await apiClient.post(`/goals/${guildId}`, payload);
    if (!response.ok) return throwApiError(response, 'Community Goal konnte nicht erstellt werden.');
    return readJson(response);
  },

  async updateGoal(guildId: string, goalId: string, payload: GoalPayload): Promise<{ success: boolean }> {
    const response = await apiClient.patch(`/goals/${guildId}/${goalId}`, payload);
    if (!response.ok) return throwApiError(response, 'Community Goal konnte nicht gespeichert werden.');
    return readJson(response);
  },

  async setActive(guildId: string, goalId: string, active: boolean): Promise<{ success: boolean }> {
    const response = await apiClient.post(`/goals/${guildId}/${goalId}/active`, { active });
    if (!response.ok) return throwApiError(response, 'Der Goal-Status konnte nicht geändert werden.');
    return readJson(response);
  },

  async finishGoal(guildId: string, goalId: string): Promise<{ success: boolean }> {
    const response = await apiClient.post(`/goals/${guildId}/${goalId}/finish`, {});
    if (!response.ok) return throwApiError(response, 'Community Goal konnte nicht beendet werden.');
    return readJson(response);
  },

  async deleteGoal(guildId: string, goalId: string): Promise<{ success: boolean }> {
    const response = await apiClient.delete(`/goals/${guildId}/${goalId}`);
    if (!response.ok) return throwApiError(response, 'Community Goal konnte nicht gelöscht werden.');
    return readJson(response);
  },
};

export default goalsApi;
