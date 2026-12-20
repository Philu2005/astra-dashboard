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

// Full detail structures for ?full=1
export interface BackupExportUrls {
  zst?: string;
  gz?: string;
  json?: string;
  [k: string]: string | undefined;
}

export interface BackupOverwrite {
  target_name: string; // role or user name
  target_type: 'role' | 'member' | string;
  allow: number;
  deny: number;
}

export interface BackupChannelEntry {
  type: number; // 0=text, 2=voice, etc.
  name: string;
  topic?: string | null;
  position: number;
  nsfw?: boolean;
  overwrites?: BackupOverwrite[];
}

export interface BackupCategoryEntry {
  name: string;
  position: number;
  overwrites?: BackupOverwrite[];
  channels?: BackupChannelEntry[];
}

export interface BackupRoleEntry {
  name: string;
  color?: number;
  permissions?: number;
  position?: number;
  hoist?: boolean;
  mentionable?: boolean;
}

export interface BackupPayload {
  version: number;
  roles?: BackupRoleEntry[];
  categories?: BackupCategoryEntry[];
  uncategorized?: BackupChannelEntry[];
  // allow arbitrary future fields without breaking types
  [k: string]: unknown;
}

export interface FullBackupDataMeta {
  code: string;
  guild_id: string | number;
  created_at: string; // normalized ISO string
  version: number;
  size_bytes?: number;
  hash?: string;
  includes?: string;
  includes_list?: string[];
  export?: {
    urls?: BackupExportUrls;
    available_formats?: string[];
    filenames?: Record<string, string>;
    mimetypes?: Record<string, string>;
    [k: string]: unknown;
  };
  payload?: BackupPayload;
}

export interface BackupFullDetailResponse {
  success: boolean;
  data: FullBackupDataMeta;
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
  /**
   * Normalisiert einzelne Backup-Objekte auf die im Frontend erwartete Form.
   * - created_at: Epoch Sekunden -> ISO/String beibehalten
   * - size: übernimmt size_bytes, falls size fehlt
   */
  _normalizeBackup(input: any): Backup {
    const createdRaw = input?.created_at;
    const created_at: string = typeof createdRaw === 'number'
      ? new Date(createdRaw * 1000).toISOString()
      : (createdRaw ?? '') as string;

    const size: number | undefined =
      typeof input?.size === 'number' ? input.size
      : typeof input?.size_bytes === 'number' ? input.size_bytes
      : undefined;

    return {
      code: String(input?.code ?? ''),
      name: input?.name,
      created_at,
      size,
      status: input?.status,
      channels: input?.channels,
      roles: input?.roles,
    };
  },
  async list(guildId: string): Promise<BackupsResponse> {
    const res = await apiClient.get(`/backups/${guildId}`);
    const raw = await handleResponse<any>(res);
    const backupsIn: any[] = raw?.backups ?? raw?.data ?? [];
    const backups: Backup[] = Array.isArray(backupsIn)
      ? backupsIn.map((b) => backupsApi._normalizeBackup(b))
      : [];
    return { success: (raw?.success ?? true) as boolean, backups };
  },

  async detail(guildId: string, code: string): Promise<BackupDetailResponse> {
    const res = await apiClient.get(`/backups/${guildId}/${code}`);
    const raw = await handleResponse<any>(res);
    const backupIn = raw?.backup ?? raw?.data ?? raw;
    const backup = backupsApi._normalizeBackup(backupIn);
    return { success: (raw?.success ?? true) as boolean, backup };
  },

  async detailFull(guildId: string, code: string): Promise<BackupFullDetailResponse> {
    const res = await apiClient.get(`/backups/${guildId}/${code}?full=1`);
    // Parse as unknown first to allow normalization of evolving backend shapes
    const raw = await handleResponse<any>(res);

    const dataIn = raw?.data ?? raw;

    // Normalize created_at (epoch seconds -> ISO string)
    const createdAtRaw = dataIn?.created_at;
    const createdAtIso: string = typeof createdAtRaw === 'number'
      ? new Date(createdAtRaw * 1000).toISOString()
      : (createdAtRaw ?? '') as string;

    // Normalize payload nesting: backend may return { payload: { backup_version, ... , payload: { version, roles, categories, uncategorized }}}
    const payloadContainer = dataIn?.payload ?? undefined;
    const innerPayload = payloadContainer?.payload ?? payloadContainer ?? undefined;
    const normalizedPayload: BackupPayload | undefined = innerPayload
      ? {
          version: Number(
            innerPayload.version ??
            payloadContainer?.backup_version ??
            dataIn?.version ?? 1,
          ) || 1,
          roles: innerPayload.roles,
          categories: innerPayload.categories,
          uncategorized: innerPayload.uncategorized,
        }
      : undefined;

    const normalized: FullBackupDataMeta = {
      code: dataIn?.code,
      guild_id: dataIn?.guild_id,
      created_at: createdAtIso,
      version: Number(dataIn?.version ?? payloadContainer?.format_version ?? payloadContainer?.backup_version ?? 1) || 1,
      size_bytes: dataIn?.size_bytes,
      hash: dataIn?.hash,
      includes: dataIn?.includes,
      includes_list: dataIn?.includes_list,
      export: dataIn?.export,
      payload: normalizedPayload,
    };

    return { success: !!raw?.success, data: normalized };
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

    // Timeout/Abort zum Schutz gegen hängende Requests
    const controller = new AbortController();
    const timeoutMs = 120_000; // 120s
    const to = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(
        `${base}/backups/${encodeURIComponent(guildId)}/import`,
        {
          method: 'POST',
          credentials: 'include',
          body: form,
          signal: controller.signal,
        },
      );

      return handleResponse<{ success: boolean; code?: string }>(response);
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        throw new BackupsApiError('Upload abgebrochen (Zeitüberschreitung).', 408);
      }
      throw e;
    } finally {
      clearTimeout(to);
    }
  },
};

export { BackupsApiError };
