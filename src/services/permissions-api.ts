import { apiClient } from '@/lib/api-client';
import type {
  PermissionsSummaryResponse,
  PermissionsDetailsResponse,
  PermissionsAuditResponse,
  FixRequestBody,
  FixResponseBody,
} from '@/types/permissions';

function ensureJson<T = unknown>(res: Response): Promise<T> {
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return res.text().then((t) => { throw new Error(`Unerwartete Antwort (${res.status} ${ct}): ${t.slice(0, 160)}`); });
}

export const permissionsApi = {
  async getSummary(guildId: string, opts?: { force?: boolean }): Promise<PermissionsSummaryResponse> {
    const q = new URLSearchParams();
    if (opts?.force) q.set('force', '1');
    const res = await apiClient.get(`/servers/${guildId}/permissions/summary${q.toString() ? `?${q.toString()}` : ''}`);
    if (!res.ok) throw new Error(`Summary konnte nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async getDetails(guildId: string, moduleId: string): Promise<PermissionsDetailsResponse> {
    const q = new URLSearchParams({ module: moduleId });
    const res = await apiClient.get(`/servers/${guildId}/permissions/details?${q.toString()}`);
    if (!res.ok) throw new Error(`Details konnten nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async getAudit(guildId: string, opts?: { limit?: number; cursor?: string | null }): Promise<PermissionsAuditResponse> {
    const q = new URLSearchParams();
    if (opts?.limit) q.set('limit', String(opts.limit));
    if (opts?.cursor) q.set('cursor', String(opts.cursor));
    const res = await apiClient.get(`/servers/${guildId}/permissions/audit${q.toString() ? `?${q.toString()}` : ''}`);
    if (!res.ok) throw new Error(`Audit konnte nicht geladen werden (${res.status})`);
    return ensureJson(res);
  },

  async postFix(guildId: string, body: FixRequestBody): Promise<FixResponseBody> {
    const res = await apiClient.post(`/servers/${guildId}/permissions/fix`, body);
    if (!res.ok) throw new Error(`Fix-Flow konnte nicht erzeugt werden (${res.status})`);
    return ensureJson(res);
  },
};
