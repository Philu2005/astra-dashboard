import React, { useEffect, useMemo, useState } from 'react';
import { Shield, Plus, Trash2, RefreshCw } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { StaticInfoPage } from '@/pages/StaticInfoPage';
import { cn } from '@/lib/utils';

type PermissionKey = 'updates_manage' | 'support_tickets';

interface AdminAssignment {
  user_id: string;
  permissions: PermissionKey[];
}

interface ResolvedProfile {
  user_id: string;
  username: string | null;
  global_name: string | null;
  avatar_url: string | null;
}

const PERMISSION_LABELS: Record<PermissionKey, string> = {
  updates_manage: 'Update-Manager',
  support_tickets: 'Support-Tickets',
};

export const AdminAccessPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [ownerId, setOwnerId] = useState('');
  const [assignments, setAssignments] = useState<AdminAssignment[]>([]);
  const [permissionsCatalog, setPermissionsCatalog] = useState<PermissionKey[]>([]);
  const [profiles, setProfiles] = useState<Record<string, ResolvedProfile>>({});
  const [avatarErrors, setAvatarErrors] = useState<Record<string, boolean>>({});
  const [newUserId, setNewUserId] = useState('');
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadAdmins = async () => {
    setLoading(true);
    try {
      const permissionsRes = await apiClient.get('/admin/me/permissions');
      if (!permissionsRes.ok) throw new Error('Keine Berechtigung.');
      const permissionsData = await permissionsRes.json();
      setIsOwner(Boolean(permissionsData?.isOwner));

      const listRes = await apiClient.get('/admin/admins');
      if (!listRes.ok) throw new Error('Admins konnten nicht geladen werden.');
      const data = await listRes.json();
      setOwnerId(typeof data?.ownerId === 'string' ? data.ownerId : '');
      setPermissionsCatalog(Array.isArray(data?.permissionsCatalog) ? data.permissionsCatalog : []);
      setAssignments(Array.isArray(data?.assignments) ? data.assignments : []);
    } catch (error: any) {
      setStatus({ type: 'error', message: error?.message || 'Fehler beim Laden der Admin-Rechte.' });
    } finally {
      setLoading(false);
    }
  };

  const resolveProfiles = async (userIds: string[]) => {
    if (userIds.length === 0) return;
    try {
      const res = await apiClient.post('/admin/admins/resolve-profiles', { user_ids: userIds });
      if (!res.ok) return;
      const data = await res.json();
      const map: Record<string, ResolvedProfile> = {};
      for (const profile of Array.isArray(data?.profiles) ? data.profiles : []) {
        if (typeof profile?.user_id === 'string') {
          map[profile.user_id] = {
            user_id: profile.user_id,
            username: profile.username ?? null,
            global_name: profile.global_name ?? null,
            avatar_url: profile.avatar_url ?? null,
          };
        }
      }
      setProfiles((prev) => ({ ...prev, ...map }));
    } catch {
      // still show IDs if resolving fails
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  useEffect(() => {
    const userIds = assignments.map((a) => a.user_id).filter((id) => id && id !== ownerId);
    resolveProfiles(userIds);
  }, [assignments, ownerId]);

  const assignmentMap = useMemo(() => {
    const map: Record<string, PermissionKey[]> = {};
    for (const entry of assignments) {
      map[entry.user_id] = Array.isArray(entry.permissions) ? entry.permissions : [];
    }
    return map;
  }, [assignments]);

  const getAvatarUrl = (userId: string) => {
    if (avatarErrors[userId]) {
      return `https://cdn.discordapp.com/embed/avatars/${(BigInt(userId || '0') >> 22n) % 6n}.png`;
    }
    const resolved = profiles[userId]?.avatar_url;
    if (resolved) return resolved;
    return `https://cdn.discordapp.com/embed/avatars/${(BigInt(userId || '0') >> 22n) % 6n}.png`;
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = newUserId.trim();
    if (!userId || !userId.match(/^\d+$/)) {
      setStatus({ type: 'error', message: 'Bitte gib eine gültige numerische Discord User-ID ein.' });
      return;
    }

    try {
      const res = await apiClient.post('/admin/admins', { user_id: userId });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.detail || 'Admin konnte nicht hinzugefügt werden.');
      }
      const data = await res.json();
      setAssignments(Array.isArray(data?.assignments) ? data.assignments : []);
      setNewUserId('');
      setStatus({ type: 'success', message: 'Admin wurde hinzugefügt.' });
    } catch (error: any) {
      setStatus({ type: 'error', message: error?.message || 'Admin konnte nicht hinzugefügt werden.' });
    }
  };

  const handleRemoveAdmin = async (userId: string) => {
    try {
      const res = await apiClient.delete(`/admin/admins/${encodeURIComponent(userId)}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.detail || 'Admin konnte nicht entfernt werden.');
      }
      const data = await res.json();
      setAssignments(Array.isArray(data?.assignments) ? data.assignments : []);
      setStatus({ type: 'success', message: 'Admin wurde entfernt.' });
    } catch (error: any) {
      setStatus({ type: 'error', message: error?.message || 'Admin konnte nicht entfernt werden.' });
    }
  };

  const togglePermission = async (userId: string, permission: PermissionKey) => {
    const current = assignmentMap[userId] || [];
    const next = current.includes(permission)
      ? current.filter((p) => p !== permission)
      : [...current, permission];

    try {
      const res = await apiClient.put(`/admin/admins/${encodeURIComponent(userId)}/permissions`, {
        user_id: userId,
        permissions: next,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.detail || 'Berechtigungen konnten nicht gespeichert werden.');
      }
      const data = await res.json();
      setAssignments(Array.isArray(data?.assignments) ? data.assignments : []);
      setStatus({ type: 'success', message: 'Berechtigungen aktualisiert.' });
    } catch (error: any) {
      setStatus({ type: 'error', message: error?.message || 'Berechtigungen konnten nicht gespeichert werden.' });
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-[#070912] text-white p-6">Lade Admin-Rechte…</div>;
  }

  if (!isOwner) {
    return (
      <StaticInfoPage
        title="Kein Zugriff"
        description="Diese Seite ist nur für den Haupt-Admin sichtbar."
        showHomeActions
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#070912] text-[#dbe3ff]">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#2d3553] bg-gradient-to-br from-[#101834] via-[#0e152c] to-[#0a1022] p-6 shadow-[0_20px_60px_-30px_rgba(77,70,200,0.5)] sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#3c4467] bg-[#18203f]/60 px-3 py-1 text-xs font-semibold text-[#b9c4f0]">
                <Shield className="h-3.5 w-3.5 text-astra-cyan" />
                Owner-Bereich
              </div>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">Admin-Rechte verwalten</h1>
              <p className="mt-2 max-w-2xl text-sm text-[#97a4cd]">
                Hier kannst du Discord-User als Dashboard-Admins hinzufügen und deren Rechte granular steuern.
              </p>
              {ownerId && (
                <p className="mt-2 text-xs text-[#7f8ab0]">
                  Haupt-Admin-ID: <span className="font-mono text-[#b8c4ed]">{ownerId}</span>
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={loadAdmins}
              className="inline-flex items-center gap-2 rounded-xl border border-[#3d466c] bg-[#131b38] px-3.5 py-2.5 text-sm font-semibold text-[#dce4ff] transition-colors hover:bg-[#1a2448]"
            >
              <RefreshCw className="h-4 w-4" /> Aktualisieren
            </button>
          </div>
        </div>

        {status && (
          <div
            className={cn(
              'mt-5 rounded-xl border px-4 py-3 text-sm',
              status.type === 'success'
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                : 'border-red-500/35 bg-red-500/10 text-red-300'
            )}
          >
            {status.message}
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(280px,360px)_1fr]">
          <div className="rounded-2xl border border-[#2d3553] bg-[#0e1427]/90 p-5 sm:p-6">
            <h2 className="text-base font-semibold text-white">Neuen Admin hinzufügen</h2>
            <p className="mt-1 text-xs text-[#8d99bf]">Gib eine numerische Discord User-ID ein.</p>
            <form onSubmit={handleAddAdmin} className="mt-4 space-y-3">
              <input
                type="text"
                value={newUserId}
                onChange={(e) => setNewUserId(e.target.value)}
                placeholder="z. B. 123456789012345678"
                className="w-full rounded-xl border border-[#2e3554] bg-[#0a1022] px-3 py-2.5 text-sm text-[#dbe3ff] outline-none transition-colors placeholder:text-[#6f7899] focus:border-[#625ce0]"
              />
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#5f59db]/55 bg-[#4b46c8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5a54d1]"
              >
                <Plus className="h-4 w-4" /> Admin hinzufügen
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-[#2d3553] bg-[#0e1427]/90 p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-white">Zugewiesene Admins</h2>
              <span className="rounded-full border border-[#3d466c] bg-[#141b36] px-2.5 py-1 text-xs text-[#9eabd1]">
                {assignments.length} Eintrag{assignments.length === 1 ? '' : 'e'}
              </span>
            </div>

            <div className="space-y-3">
              {assignments.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#323b5b] bg-[#0b1124] p-4 text-sm text-[#8f97b6]">
                  Noch keine zusätzlichen Admins konfiguriert.
                </p>
              ) : (
                assignments.map((entry) => {
                  const profile = profiles[entry.user_id];
                  const displayName = profile?.global_name || profile?.username || `User ${entry.user_id}`;

                  return (
                    <div key={entry.user_id} className="rounded-xl border border-[#2a314d] bg-[#0a1022]/80 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={getAvatarUrl(entry.user_id)}
                            alt={displayName}
                            className="h-11 w-11 shrink-0 rounded-full border border-[#3a4265] bg-[#171e35] object-cover"
                            onError={() => setAvatarErrors((prev) => ({ ...prev, [entry.user_id]: true }))}
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-white">{displayName}</p>
                            <p className="truncate font-mono text-xs text-[#8f97b6]">{entry.user_id}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveAdmin(entry.user_id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/30 px-2.5 py-1 text-xs font-semibold text-red-300 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Entfernen
                        </button>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {permissionsCatalog.map((permission) => {
                          const key = permission as PermissionKey;
                          const enabled = (assignmentMap[entry.user_id] || []).includes(key);
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => togglePermission(entry.user_id, key)}
                              className={cn(
                                'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                                enabled
                                  ? 'border-emerald-400/45 bg-emerald-500/10 text-emerald-300'
                                  : 'border-[#3b4261] bg-[#121932] text-[#9aa5c8] hover:bg-[#182142]'
                              )}
                            >
                              {PERMISSION_LABELS[key] || key}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
