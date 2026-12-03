import { apiClient } from '@/lib/api-client';

export interface GuildRole {
  id: string;
  name: string;
  color?: number;
}

export interface GuildChannel {
  id: string;
  name: string;
  type: number;
  parent_id: string | null;
  position: number;
}

export interface GuildCategory {
  id: string;
  name: string;
  position: number;
}

export interface DiscordEmoji {
  id: string | null; // null für Standard-Emojis
  name: string;
  animated: boolean;
  url?: string; // nur für Custom Emojis
}

// Neue, explizite Typen für Server‑Emojis (Custom‑Emojis)
export interface ServerEmoji {
  id: string;
  name: string;
  animated: boolean;
  url: string;
}

export interface ServerEmojiResponse {
  success: boolean;
  server_emojis: ServerEmoji[];
}

// Vollständiger Emoji-Katalog (für Discord-ähnlichen Picker)
export interface EmojiCatalog {
  success?: boolean;
  server_emojis: Array<{
    id: string;
    name: string;
    animated: boolean;
    url: string;
  }>;
  standard_emojis_full: string[]; // Primäre Quelle für Unicode-Emojis
  // optional rückwärtskompatibel vorhanden
  standard_emojis?: string[];
}

function ensureJson<T = unknown>(res: Response): Promise<T> {
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return res.text().then((t) => {
    const preview = t.slice(0, 160).replace(/\s+/g, ' ').trim();
    throw new Error(`Unerwartete Antwort (${res.status}): ${preview}`);
  });
}

export const serversApi = {
  async getRoles(guildId: string): Promise<{ roles: GuildRole[] }> {
    const res = await apiClient.get(`/servers/${guildId}/roles`);
    if (!res.ok) throw new Error(`Rollen konnten nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async getChannels(guildId: string): Promise<{ channels: GuildChannel[] }> {
    const res = await apiClient.get(`/servers/${guildId}/channels`);
    if (!res.ok) throw new Error(`Kanäle konnten nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async getCategories(guild_id: string): Promise<{ categories: GuildCategory[] }> {
    const res = await apiClient.get(`/servers/${guild_id}/categories`);
    if (!res.ok) throw new Error(`Kategorien konnten nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async getEmojis(guildId: string, standard: boolean = false): Promise<{ emojis: DiscordEmoji[] }> {
    const res = await apiClient.get(`/servers/${guildId}/emojis?standard=${standard ? 1 : 0}`);
    if (!res.ok) throw new Error(`Emojis konnten nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  // Ausschließlich Custom‑Emojis der aktuellen Guild laden – primär für den neuen Emoji‑Picker
  async getServerEmojis(guildId: string): Promise<ServerEmojiResponse> {
    const res = await apiClient.get(`/servers/${guildId}/emojis`);
    if (!res.ok) throw new Error(`Server‑Emojis konnten nicht geladen werden (${res.status})`);
    const raw = await ensureJson<any>(res);
    // Der Upstream kann unterschiedliche Formen liefern:
    // 1) { server_emojis: [...] }
    // 2) { emojis: [...] } (gemischt: standard + custom) → wir filtern auf Custom (mit id & url)
    const fromServer: any[] = Array.isArray(raw?.server_emojis)
      ? raw.server_emojis
      : Array.isArray(raw?.emojis)
        ? raw.emojis.filter((e: any) => e && typeof e.id === 'string' && !!e.url)
        : [];

    const normalized: ServerEmoji[] = fromServer.map((e: any) => ({
      id: String(e.id),
      name: String(e.name || ''),
      animated: Boolean(e.animated),
      url: String(e.url || ''),
    })).filter(e => e.id && e.name && e.url);

    return {
      success: raw?.success !== false,
      server_emojis: normalized,
    } as ServerEmojiResponse;
  },

  // Neuer Endpunkt für den vollständigen Katalog inkl. standard_emojis_full
  async getEmojiCatalog(guildId: string): Promise<EmojiCatalog> {
    // standard=1 anfordern, damit server + full unicode vom Backend/Upstream bereitgestellt werden
    const res = await apiClient.get(`/servers/${guildId}/emojis?standard=1`);
    if (!res.ok) throw new Error(`Emoji-Katalog konnte nicht geladen werden (${res.status})`);
    return ensureJson<EmojiCatalog>(res);
  },
};

export default serversApi;
