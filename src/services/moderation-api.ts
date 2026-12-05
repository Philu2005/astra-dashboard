import { apiClient } from '@/lib/api-client';
import type { AutomodConfig, AutomodResponse, ModlogResponse, WarnsResponse, MemberLookupResponse } from '@/types/moderation';

class ModerationApiError extends Error {
  constructor(message: string, public readonly statusCode: number) {
    super(message);
    this.name = 'ModerationApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 401) throw new ModerationApiError('Sitzung abgelaufen. Bitte erneut anmelden.', 401);
  if (response.status === 403) throw new ModerationApiError('Keine Berechtigung für diese Aktion.', 403);
  if (response.status === 404) throw new ModerationApiError('Nicht gefunden.', 404);
  if (response.status === 503) throw new ModerationApiError('Astra ist derzeit nicht erreichbar.', 503);

  if (!response.ok) {
    let message = 'Ein unerwarteter Fehler ist aufgetreten.';
    try {
      const body = await response.json();
      if (body?.detail) message = body.detail;
    } catch {
      // ignore
    }
    throw new ModerationApiError(message, response.status);
  }
  return response.json() as Promise<T>;
}

export const moderationApi = {
  // AutoMod
  async getAutomod(guildId: string): Promise<AutomodResponse> {
    const res = await apiClient.get(`/moderation/automod/${guildId}`);
    return handleResponse<AutomodResponse>(res);
  },
  async putAutomod(guildId: string, config: AutomodConfig | Record<string, unknown>): Promise<AutomodResponse> {
    const res = await apiClient.put(`/moderation/automod/${guildId}`, config);
    return handleResponse<AutomodResponse>(res);
  },

  // Blacklist
  async getBlacklist(guildId: string): Promise<{ success: boolean; enabled: boolean }> {
    const res = await apiClient.get(`/moderation/blacklist/${guildId}`);
    return handleResponse<{ success: boolean; enabled: boolean }>(res);
  },
  async updateBlacklistStatus(guildId: string, enabled: boolean): Promise<{ success: boolean; enabled: boolean }> {
    const res = await apiClient.post(`/moderation/blacklist/${guildId}/status`, { enabled });
    return handleResponse<{ success: boolean; enabled: boolean }>(res);
  },
  async getBlacklistWords(guildId: string): Promise<{ success: boolean; words: string[] }> {
    const res = await apiClient.get(`/moderation/blacklist/${guildId}/words`);
    return handleResponse<{ success: boolean; words: string[] }>(res);
  },
  async addBlacklistWords(guildId: string, words: string[]): Promise<{ success: boolean; words: string[] }> {
    const res = await apiClient.post(`/moderation/blacklist/${guildId}/words`, { words });
    return handleResponse<{ success: boolean; words: string[] }>(res);
  },
  async deleteBlacklistWords(guildId: string, words: string[]): Promise<{ success: boolean; words: string[] }> {
    const res = await apiClient.delete(`/moderation/blacklist/${guildId}/words`, { words });
    return handleResponse<{ success: boolean; words: string[] }>(res);
  },

  // Modlog
  async getModlog(guildId: string): Promise<ModlogResponse> {
    const res = await apiClient.get(`/moderation/modlog/${guildId}`);
    return handleResponse<ModlogResponse>(res);
  },
  async putModlog(guildId: string, channelId?: string, status?: 0 | 1): Promise<ModlogResponse> {
    const body: Record<string, unknown> = {};
    if (typeof channelId === 'string') body.channel_id = channelId;
    if (typeof status !== 'undefined') body.status = status;
    const res = await apiClient.put(`/moderation/modlog/${guildId}`, body);
    return handleResponse<ModlogResponse>(res);
  },
  async deleteModlog(guildId: string): Promise<ModlogResponse> {
    const res = await apiClient.delete(`/moderation/modlog/${guildId}`);
    return handleResponse<ModlogResponse>(res);
  },

  // Warns
  async getGuildWarns(guildId: string): Promise<WarnsResponse> {
    const res = await apiClient.get(`/moderation/warns/${guildId}`);
    return handleResponse<WarnsResponse>(res);
  },
  async getWarns(guildId: string, memberId: string): Promise<WarnsResponse> {
    const res = await apiClient.get(`/moderation/warns/${guildId}/${memberId}`);
    return handleResponse<WarnsResponse>(res);
  },
  async deleteWarn(guildId: string, memberId: string, warnId: string): Promise<WarnsResponse> {
    const res = await apiClient.delete(`/moderation/warns/${guildId}/${memberId}?warn_id=${encodeURIComponent(warnId)}`);
    return handleResponse<WarnsResponse>(res);
  },
  async deleteAllWarnsGuild(guildId: string): Promise<WarnsResponse> {
    const res = await apiClient.delete(`/moderation/warns/${guildId}`);
    return handleResponse<WarnsResponse>(res);
  },
  async deleteAllWarns(guildId: string, memberId: string): Promise<WarnsResponse> {
    const res = await apiClient.delete(`/moderation/warns/${guildId}/${memberId}?all=true`);
    return handleResponse<WarnsResponse>(res);
  },

  // Member Lookup
  async lookupMembers(guildId: string, memberIds: string[]): Promise<MemberLookupResponse> {
    if (memberIds.length === 0) return { success: true, members: {} };
    const res = await apiClient.get(`/servers/${guildId}/members/lookup?member_ids=${encodeURIComponent(memberIds.join(','))}`);
    return handleResponse<MemberLookupResponse>(res);
  },
};

export type { ModerationApiError };
