import { apiClient } from '@/lib/api-client';
import type {
  PermissionsSummaryResponse,
  PermissionsDetailsResponse,
  PermissionsAuditResponse,
  FixRequestBody,
  FixResponseBody,
  ApiErrorPayload,
} from '@/types/permissions';

class ApiError extends Error {
  status: number;
  code?: string;
  payload?: ApiErrorPayload | unknown;
  constructor(status: number, code?: string, message?: string, payload?: ApiErrorPayload | unknown) {
    super(message || code || `API-Fehler (${status})`);
    this.status = status;
    this.code = code;
    this.payload = payload;
  }
}

async function parseJson<T = unknown>(res: Response): Promise<T> {
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  const text = await res.text();
  return JSON.parse(JSON.stringify({ text })) as T;
}

async function ensureOkJson<T = unknown>(res: Response): Promise<T> {
  if (res.ok) return parseJson<T>(res);
  const body = await parseJson<ApiErrorPayload | { error?: string; message?: string } | unknown>(res);
  const code = (body as any)?.error as string | undefined;
  const message = (body as any)?.message as string | undefined;
  throw new ApiError(res.status, code, message, body);
}

export const permissionsApi = {
  async getSummary(guildId: string, opts?: { force?: boolean }): Promise<PermissionsSummaryResponse> {
    const q = new URLSearchParams();
    if (opts?.force) q.set('force', '1');
    const res = await apiClient.get(`/servers/${guildId}/permissions/summary${q.toString() ? `?${q.toString()}` : ''}`);
    return ensureOkJson(res);
  },

  async getDetails(guildId: string, moduleId: string): Promise<PermissionsDetailsResponse> {
    const q = new URLSearchParams({ module: moduleId });
    const res = await apiClient.get(`/servers/${guildId}/permissions/details?${q.toString()}`);
    return ensureOkJson(res);
  },

  async getAudit(guildId: string, opts?: { limit?: number; cursor?: string | null }): Promise<PermissionsAuditResponse> {
    const q = new URLSearchParams();
    if (opts?.limit) q.set('limit', String(opts.limit));
    if (opts?.cursor) q.set('cursor', String(opts.cursor));
    const res = await apiClient.get(`/servers/${guildId}/permissions/audit${q.toString() ? `?${q.toString()}` : ''}`);
    return ensureOkJson(res);
  },

  async postFix(guildId: string, body: FixRequestBody): Promise<FixResponseBody> {
    const res = await apiClient.post(`/servers/${guildId}/permissions/fix`, body);
    return ensureOkJson(res);
  },
};

export type { ApiError };
