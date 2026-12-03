import { apiClient } from '@/lib/api-client';

export interface AutoroleConfig {
  success: boolean;
  join_role: {
    enabled: boolean;
    role_id: string | null;
    role_name: string | null;
  };
  bot_role: {
    enabled: boolean;
    role_id: string | null;
    role_name: string | null;
  };
}

export interface AutoroleUpdate {
  join_enabled?: boolean;
  join_role_id?: string | number | null;
  bot_enabled?: boolean;
  bot_role_id?: string | number | null;
}

export interface ReactionRolePanel {
  message_id: string;
  channel_id: string;
  style: 'buttons' | 'select';
  embed_title: string;
  embed_description: string | null;
  embed_color?: string | number | null;
  embed_image?: string | null;
  embed_thumbnail?: string | null;
  created_at: string | null;
}

export interface ReactionRoleEntry {
  id?: number;
  role_id: string;
  label: string;
  emoji: string | null;
}

export interface ReactionRoleDetail extends ReactionRolePanel {
  guild_id: string;
  entries: ReactionRoleEntry[];
}

export interface CreateReactionRoleRequest {
  channel_id: string;
  style: 'buttons' | 'select';
  embed_title: string;
  embed_description: string | null;
  embed_color?: string | number | null;
  embed_image?: string | null;
  embed_thumbnail?: string | null;
  entries: {
    role_id: string;
    label: string;
    emoji?: string | null;
  }[];
}

export interface UpdateReactionRoleMetaRequest {
  embed_title?: string;
  embed_description?: string | null;
  embed_color?: string | number | null;
  embed_image?: string | null;
  embed_thumbnail?: string | null;
  style?: 'buttons' | 'select';
}

export interface ReplaceReactionRoleEntriesRequest {
  entries: {
    role_id: string;
    label: string;
    emoji?: string | null;
  }[];
}

function ensureJson<T = unknown>(res: Response): Promise<T> {
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return res.text().then((t) => {
    const preview = t.slice(0, 160).replace(/\s+/g, ' ').trim();
    throw new Error(`Unerwartete Antwort (${res.status}): ${preview}`);
  });
}

export const rolesApi = {
  // Autorole
  async getAutorole(guildId: string, userId: string): Promise<AutoroleConfig> {
    const res = await apiClient.get(`/guilds/${guildId}/autorole?user_id=${userId}`);
    if (!res.ok) throw new Error(`Autorole-Konfiguration konnte nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async updateAutorole(guildId: string, userId: string, data: AutoroleUpdate): Promise<AutoroleConfig> {
    const res = await apiClient.put(`/guilds/${guildId}/autorole?user_id=${userId}`, data);
    if (!res.ok) throw new Error(`Autorole-Konfiguration konnte nicht gespeichert werden (${res.status})`);
    return ensureJson(res);
  },

  // Reactionroles
  async getReactionRoles(guildId: string, userId: string): Promise<{ success: boolean; panels: ReactionRolePanel[] }> {
    const res = await apiClient.get(`/guilds/${guildId}/reactionroles?user_id=${userId}`);
    if (!res.ok) throw new Error(`Reaction-Roles konnten nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async getReactionRoleDetail(guildId: string, messageId: string, userId: string): Promise<{ success: boolean; panel: ReactionRoleDetail }> {
    const res = await apiClient.get(`/guilds/${guildId}/reactionroles/${messageId}?user_id=${userId}`);
    if (!res.ok) throw new Error(`Reaction-Role Details konnten nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async createReactionRole(guildId: string, userId: string, data: CreateReactionRoleRequest): Promise<{ success: boolean; message_id: string }> {
    const res = await apiClient.post(`/guilds/${guildId}/reactionroles?user_id=${userId}`, data);
    if (!res.ok) throw new Error(`Reaction-Role Panel konnte nicht erstellt werden (${res.status})`);
    return ensureJson(res);
  },

  async deleteReactionRole(guildId: string, messageId: string, userId: string): Promise<{ success: boolean; deleted: number }> {
    const res = await apiClient.delete(`/guilds/${guildId}/reactionroles/${messageId}?user_id=${userId}`);
    if (!res.ok) throw new Error(`Reaction-Role Panel konnte nicht gelöscht werden (${res.status})`);
    return ensureJson(res);
  },

  async updateReactionRoleMeta(
    guildId: string,
    messageId: string,
    userId: string,
    data: UpdateReactionRoleMetaRequest
  ): Promise<{ success: boolean }> {
    const res = await apiClient.put(`/guilds/${guildId}/reactionroles/${messageId}?user_id=${userId}`, data);
    if (!res.ok) throw new Error(`Reaction-Role Panel konnte nicht aktualisiert werden (${res.status})`);
    return ensureJson(res);
  },

  async replaceReactionRoleEntries(
    guildId: string,
    messageId: string,
    userId: string,
    data: ReplaceReactionRoleEntriesRequest
  ): Promise<{ success: boolean }> {
    const res = await apiClient.put(`/guilds/${guildId}/reactionroles/${messageId}/entries?user_id=${userId}`, data);
    if (!res.ok) throw new Error(`Reaction-Role Einträge konnten nicht ersetzt werden (${res.status})`);
    return ensureJson(res);
  },

  async refreshReactionRole(
    guildId: string,
    messageId: string,
    userId: string
  ): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/guilds/${guildId}/reactionroles/${messageId}/refresh?user_id=${userId}`, {});
    if (!res.ok) throw new Error(`Reaction-Role Refresh fehlgeschlagen (${res.status})`);
    return ensureJson(res);
  },

  async republishReactionRole(
    guildId: string,
    messageId: string,
    userId: string,
    channelId: string
  ): Promise<{ success: boolean; message_id: string; channel_id: string }> {
    const res = await apiClient.post(`/guilds/${guildId}/reactionroles/${messageId}/republish?user_id=${userId}`, { channel_id: channelId });
    if (!res.ok) throw new Error(`Reaction-Role Republish fehlgeschlagen (${res.status})`);
    return ensureJson(res);
  }
};
