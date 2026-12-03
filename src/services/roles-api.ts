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
  }
};
