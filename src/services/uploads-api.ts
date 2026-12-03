import { apiClient } from '@/lib/api-client';

export interface UploadResult {
  success: boolean;
  url: string;
}

export const uploadsApi = {
  async uploadReactionRoleImage(guildId: string, file: File, kind: 'image' | 'thumbnail' = 'image'):
    Promise<UploadResult> {
    const formData = new FormData();
    formData.append('file', file);

    const base = apiClient.getBaseUrl();
    const url = `${base}/uploads/reactionroles/${guildId}?kind=${encodeURIComponent(kind)}`;
    const res = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    if (!res.ok) {
      let detail = 'Upload fehlgeschlagen';
      try {
        const j = await res.json();
        if (j?.detail) detail = j.detail;
      } catch {}
      throw new Error(detail);
    }
    return res.json() as Promise<UploadResult>;
  },
};
