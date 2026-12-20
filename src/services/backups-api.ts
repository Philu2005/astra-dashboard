import { apiClient } from '@/lib/api-client';

export interface Backup {
  id: string;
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

export interface BackupJob {
  id: string;
  type: 'create' | 'restore';
  status: 'running' | 'completed' | 'failed';
  progress?: number;
  error?: string;
  created_at: string;
}

export interface BackupJobsResponse {
  success: boolean;
  jobs: BackupJob[];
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

  async detail(guildId: string, backupId: string): Promise<BackupDetailResponse> {
    const res = await apiClient.get(`/backups/${guildId}/${backupId}`);
    return handleResponse<BackupDetailResponse>(res);
  },

  async create(guildId: string, name?: string): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/backups/${guildId}`, name ? { name } : {});
    return handleResponse<{ success: boolean }>(res);
  },

  async remove(guildId: string, backupId: string): Promise<{ success: boolean }> {
    const res = await apiClient.delete(`/backups/${guildId}/${backupId}`);
    return handleResponse<{ success: boolean }>(res);
  },

  async restore(guildId: string, backupId: string): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/backups/${guildId}/${backupId}/restore`);
    return handleResponse<{ success: boolean }>(res);
  },

  async jobs(guildId: string): Promise<BackupJobsResponse> {
    const res = await apiClient.get(`/backups/${guildId}/jobs`);
    return handleResponse<BackupJobsResponse>(res);
  },
};

export { BackupsApiError };
