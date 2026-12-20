import { apiClient } from '@/lib/api-client';

export interface Tag {
  name: string;
  content: string;
}

export interface TagsResponse {
  success: boolean;
  tags: Tag[];
}

function ensureJson<T = unknown>(res: Response): Promise<T> {
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return res.text().then((t) => {
    const preview = t.slice(0, 160).replace(/\s+/g, ' ').trim();
    throw new Error(`Unerwartete Antwort (${res.status}): ${preview}`);
  });
}

export const tagsApi = {
  async getTags(guildId: string): Promise<TagsResponse> {
    const res = await apiClient.get(`/tags/${guildId}`);
    if (!res.ok) throw new Error(`Tags konnten nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async getTag(guildId: string, name: string): Promise<Tag> {
    const res = await apiClient.get(`/tags/${guildId}/${encodeURIComponent(name)}`);
    if (!res.ok) throw new Error(`Tag konnte nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async upsertTag(guildId: string, tag: Tag): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/tags/${guildId}`, tag);
    if (!res.ok) {
      const data = await ensureJson<{ error?: string }>(res);
      throw new Error(data.error || `Fehler beim Speichern (${res.status})`);
    }
    return ensureJson(res);
  },

  async deleteTag(guildId: string, name: string): Promise<{ success: boolean }> {
    const res = await apiClient.delete(`/tags/${guildId}`, { name });
    if (!res.ok) {
      const data = await ensureJson<{ error?: string }>(res);
      throw new Error(data.error || `Fehler beim Löschen (${res.status})`);
    }
    return ensureJson(res);
  },
};

export default tagsApi;
