import { apiClient } from '@/lib/api-client';

class LevelsApiError extends Error {
  constructor(message: string, public readonly statusCode: number) {
    super(message);
    this.name = 'LevelsApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 401) throw new LevelsApiError('Sitzung abgelaufen. Bitte erneut anmelden.', 401);
  if (response.status === 403) throw new LevelsApiError('Keine Berechtigung für diese Aktion.', 403);
  if (response.status === 404) throw new LevelsApiError('Nicht gefunden.', 404);
  if (response.status === 503) throw new LevelsApiError('Astra ist derzeit nicht erreichbar.', 503);
  if (!response.ok) {
    let message = 'Ein unerwarteter Fehler ist aufgetreten.';
    try {
      const body = await response.json();
      if (body?.detail) message = body.detail;
    } catch {
      // ignore
    }
    throw new LevelsApiError(message, response.status);
  }
  return response.json() as Promise<T>;
}

export type LevelsStatusResponse = { success: true; enabled: boolean };
export type LevelsConfig = {
  xp_boost?: boolean;
  xp_boost_enabled?: boolean;
  xp_multiplier?: number;
  channel_type?: string;
  level_message?: string | null;
};
export type LevelsConfigResponse = { success: true; config: Required<LevelsConfig> };
export type LevelsStyleResponse = { success: true; style: string };
export type LevelsRolesAddResponse = { success: true };
export type LevelsRolesDeleteResponse = { success: true; deleted: number };

export const levelsApi = {
  async getStatus(guildId: string, userId: string): Promise<{ success: true; enabled: boolean; status?: number }> {
    const res = await apiClient.get(`/guilds/${guildId}/levels/status?user_id=${encodeURIComponent(userId)}`);
    return handleResponse(res);
  },
  async getConfig(
    guildId: string,
    userId: string,
  ): Promise<{ success: true; config: { xp_boost: boolean; xp_multiplier: number; channel_type: string; level_message: string | null } }> {
    const res = await apiClient.get(`/guilds/${guildId}/levels/config?user_id=${encodeURIComponent(userId)}`);
    return handleResponse(res);
  },
  async putStatus(guildId: string, enabled: boolean): Promise<LevelsStatusResponse> {
    const res = await apiClient.put(`/guilds/${guildId}/levels/status`, { enabled });
    return handleResponse<LevelsStatusResponse>(res);
  },
  async putConfig(guildId: string, config: LevelsConfig): Promise<LevelsConfigResponse> {
    const res = await apiClient.put(`/guilds/${guildId}/levels/config`, config);
    return handleResponse<LevelsConfigResponse>(res);
  },
  async putStyle(guildId: string, userId: string, style: string): Promise<LevelsStyleResponse> {
    const res = await apiClient.put(`/guilds/${guildId}/levels/style/${userId}`, { style });
    return handleResponse<LevelsStyleResponse>(res);
  },
  async addRole(guildId: string, roleId: string | number, level: number): Promise<LevelsRolesAddResponse> {
    const res = await apiClient.post(`/guilds/${guildId}/levels/roles`, { role_id: roleId, level });
    return handleResponse<LevelsRolesAddResponse>(res);
  },
  async deleteRoles(guildId: string, payload: { role_id?: string | number; level?: number }): Promise<LevelsRolesDeleteResponse> {
    const res = await apiClient.delete(`/guilds/${guildId}/levels/roles`, payload);
    return handleResponse<LevelsRolesDeleteResponse>(res);
  },
};

export type { LevelsApiError };
