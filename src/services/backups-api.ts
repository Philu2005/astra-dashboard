import { apiClient } from '@/lib/api-client';

export interface Backup {
  code: string;
  name?: string;
  created_at: string;
  size?: number;
  status?: string;
  channels?: number;
  roles?: number;
}

export interface BackupsResponse {
  success: boolean;
  backups: Backup[];
}

export interface BackupDetailResponse {
  success: boolean;
  backup: Backup;
}

export interface BackupStatusResponse {
  success: boolean;
  status?: string;
  progress?: number;
  error?: string;
}

class BackupsApiError extends Error {
  constructor(message: string, public readonly statusCode: number) {
    super(message);
    this.name = 'BackupsApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 401) {
    throw new BackupsApiError('Sitzung abgelaufen. Bitte erneut anmelden.', 401);
  }
  if (response.status === 403) {
    throw new BackupsApiError('Keine Berechtigung für diese Aktion.', 403);
  }
  if (response.status === 503) {
    throw new BackupsApiError('Astra ist derzeit nicht erreichbar.', 503);
  }
  if (!response.ok) {
    let message = 'Ein unerwarteter Fehler ist aufgetreten.';
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      else if (body?.detail) message = body.detail;
    } catch {
      // ignore
    }
    throw new BackupsApiError(message, response.status);
  }
  return response.json() as Promise<T>;
}

export const backupsApi = {
  async list(guildId: string): Promise<BackupsResponse> {
    const res = await apiClient.get(`/backups/${guildId}`);
    return handleResponse<BackupsResponse>(res);
  },

  async detail(guildId: string, code: string): Promise<BackupDetailResponse> {
    const res = await apiClient.get(`/backups/${guildId}/${code}`);
    return handleResponse<BackupDetailResponse>(res);
  },

  async create(guildId: string): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/backups/${guildId}`, {});
    return handleResponse<{ success: boolean }>(res);
  },

  async remove(guildId: string, code: string): Promise<{ success: boolean }> {
    const res = await apiClient.delete(`/backups/${guildId}/${code}`);
    return handleResponse<{ success: boolean }>(res);
  },

  async restore(guildId: string, code: string): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/backups/${guildId}/${code}/restore`, { confirm: true });
    return handleResponse<{ success: boolean }>(res);
  },

  async status(guildId: string): Promise<BackupStatusResponse> {
    const res = await apiClient.get(`/backups/${guildId}/status`);
    return handleResponse<BackupStatusResponse>(res);
  },

  /**
   * Returns a fully-qualified URL for exporting a backup file. Can be used in
   * an <a href> or window.open to trigger browser download with credentials.
   * fmt: 'zst' | 'gz' | 'json' (default is 'zst' server-side)
   */
  getExportUrl(guildId: string, code: string, fmt: 'zst' | 'gz' | 'json' = 'zst'): string {
    const base = apiClient.getBaseUrl();
    const q = fmt ? `?fmt=${encodeURIComponent(fmt)}` : '';
    return `${base}/backups/${encodeURIComponent(guildId)}/${encodeURIComponent(code)}/export${q}`;
  },

  /**
   * Import a backup file via multipart/form-data. Optional overwrite flag.
   * Note: We bypass apiClient.post to avoid forcing JSON Content-Type.
   */
  async importFile(
    guildId: string,
    file: File,
    overwrite: boolean,
  ): Promise<{ success: boolean; code?: string }> {
    const base = apiClient.getBaseUrl();
    const form = new FormData();
    form.append('file', file);
    form.append('overwrite', String(overwrite));

    const response = await fetch(`${base}/backups/${encodeURIComponent(guildId)}/import`, {
      method: 'POST',
      credentials: 'include',
      body: form,
    });

    return handleResponse<{ success: boolean; code?: string }>(response);
  },
};

export { BackupsApiError };
