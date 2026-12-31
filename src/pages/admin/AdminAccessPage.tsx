
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Shield,
  Plus,
  Trash2,
  RefreshCw,
  Users,
  ShieldCheck,
  UserPlus,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Fingerprint,
  Sparkles,
  ChevronRight,
  UserRound,
  X,
} from 'lucide-react';

import { apiClient } from '@/lib/api-client';
import { StaticInfoPage } from '@/pages/StaticInfoPage';
import { cn } from '@/lib/utils';

import { MiniLoader } from '@/components/ui/MiniLoader';

type PermissionKey = 'updates_manage' | 'support_tickets';

interface AdminAssignment {
  user_id: string;
  permissions: PermissionKey[];
}

interface ResolvedProfile {
  user_id: string;
  display_name: string | null;
  username: string | null;
  global_name: string | null;
  avatar_url: string | null;
}

interface PageStatus {
  type: 'success' | 'error';
  message: string;
}

const PERMISSION_LABELS: Record<PermissionKey, string> = {
  updates_manage: 'Update-Manager',
  support_tickets: 'Support-Tickets',
};

const PERMISSION_DESCRIPTIONS: Record<PermissionKey, string> = {
  updates_manage: 'Updates und Ankündigungen verwalten',
  support_tickets: 'Support-Tickets verwalten',
};

const getDefaultAvatarUrl = (userId: string) => {
  try {
    if (!/^\d+$/.test(userId)) {
      return 'https://cdn.discordapp.com/embed/avatars/0.png';
    }

    const index = Number((BigInt(userId) >> 22n) % 6n);
    return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
  } catch {
    return 'https://cdn.discordapp.com/embed/avatars/0.png';
  }
};

const getErrorMessage = (error: unknown, fallback: string) => {
  return error instanceof Error ? error.message : fallback;
};

export const AdminAccessPage: React.FC = () => {
  const MIN_LOADING_MS = 550;
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  const [ownerId, setOwnerId] = useState('');
  const [assignments, setAssignments] = useState<AdminAssignment[]>([]);
  const [permissionsCatalog, setPermissionsCatalog] = useState<PermissionKey[]>([]);

  const [profiles, setProfiles] = useState<Record<string, ResolvedProfile>>({});
  const [avatarErrors, setAvatarErrors] = useState<Record<string, boolean>>({});
  const [resolvingProfiles, setResolvingProfiles] = useState<string[]>([]);
  const [busyUsers, setBusyUsers] = useState<string[]>([]);

  const [newUserId, setNewUserId] = useState('');
  const [status, setStatus] = useState<PageStatus | null>(null);

  const loadAdmins = useCallback(async () => {
    const startedAt = Date.now();
    setLoading(true);

    try {
      const permissionsRes = await apiClient.get('/admin/me/permissions');

      if (!permissionsRes.ok) {
        throw new Error('Du hast keine Berechtigung, diesen Bereich aufzurufen.');
      }

      const permissionsData = await permissionsRes.json();
      setIsOwner(Boolean(permissionsData?.isOwner));

      const listRes = await apiClient.get('/admin/admins');

      if (!listRes.ok) {
        throw new Error('Die Administratoren konnten nicht geladen werden.');
      }

      const data = await listRes.json();

      setOwnerId(typeof data?.ownerId === 'string' ? data.ownerId : '');
      setPermissionsCatalog(
          Array.isArray(data?.permissionsCatalog) ? data.permissionsCatalog : []
      );
      setAssignments(Array.isArray(data?.assignments) ? data.assignments : []);
      setStatus(null);
    } catch (error) {
      setStatus({
        type: 'error',
        message: getErrorMessage(error, 'Fehler beim Laden der Admin-Rechte.'),
      });
    } finally {
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, MIN_LOADING_MS - elapsed);
      if (remaining > 0) {
        await new Promise(resolve => setTimeout(resolve, remaining));
      }
      setLoading(false);
    }
  }, []);

  const resolveProfiles = useCallback(async (userIds: string[]) => {
    const uniqueIds = [...new Set(userIds)].filter(
        (id) => id && id !== ownerId
    );

    if (uniqueIds.length === 0) return;

    setResolvingProfiles((previous) => [
      ...new Set([...previous, ...uniqueIds]),
    ]);

    try {
      const res = await apiClient.post('/admin/admins/resolve-profiles', {
        user_ids: uniqueIds,
      });

      if (!res.ok) {
        throw new Error('Profile konnten nicht aufgelöst werden.');
      }

      const data = await res.json();
      const map: Record<string, ResolvedProfile> = {};

      for (const profile of Array.isArray(data?.profiles) ? data.profiles : []) {
        if (typeof profile?.user_id !== 'string') continue;

        map[profile.user_id] = {
          user_id: profile.user_id,
          display_name: profile.display_name ?? null,
          username: profile.username ?? null,
          global_name: profile.global_name ?? null,
          avatar_url: profile.avatar_url ?? null,
        };
      }

      setProfiles((previous) => ({ ...previous, ...map }));
    } catch {
      // Die Benutzer-ID bleibt auch ohne aufgelöstes Profil sichtbar.
    } finally {
      setResolvingProfiles((previous) =>
          previous.filter((id) => !uniqueIds.includes(id))
      );
    }
  }, [ownerId]);

  useEffect(() => {
    loadAdmins();
  }, [loadAdmins]);

  useEffect(() => {
    const userIds = assignments
        .map((assignment) => assignment.user_id)
        .filter((id) => id && id !== ownerId && !profiles[id]);

    if (userIds.length > 0) {
      resolveProfiles(userIds);
    }
  }, [assignments, ownerId, profiles, resolveProfiles]);

  const assignmentMap = useMemo(() => {
    const map: Record<string, PermissionKey[]> = {};

    for (const entry of assignments) {
      map[entry.user_id] = Array.isArray(entry.permissions)
          ? entry.permissions
          : [];
    }

    return map;
  }, [assignments]);

  const enabledPermissionCount = useMemo(
      () =>
          assignments.reduce(
              (total, assignment) =>
                  total + (assignmentMap[assignment.user_id]?.length ?? 0),
              0
          ),
      [assignments, assignmentMap]
  );

  const getAvatarUrl = (userId: string) => {
    if (avatarErrors[userId]) {
      return getDefaultAvatarUrl(userId);
    }

    return profiles[userId]?.avatar_url || getDefaultAvatarUrl(userId);
  };

  const setUserBusy = (userId: string, busy: boolean) => {
    setBusyUsers((previous) =>
        busy
            ? [...new Set([...previous, userId])]
            : previous.filter((id) => id !== userId)
    );
  };

  const handleAddAdmin = async (event: React.FormEvent) => {
    event.preventDefault();

    const userId = newUserId.trim();

    if (!/^\d+$/.test(userId)) {
      setStatus({
        type: 'error',
        message: 'Bitte gib eine gültige numerische Discord User-ID ein.',
      });
      return;
    }

    if (assignments.some((assignment) => assignment.user_id === userId)) {
      setStatus({
        type: 'error',
        message: 'Dieser Benutzer ist bereits als Administrator eingetragen.',
      });
      return;
    }

    setIsAdding(true);
    setStatus(null);

    try {
      const res = await apiClient.post('/admin/admins', {
        user_id: userId,
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(
            error?.detail || 'Der Administrator konnte nicht hinzugefügt werden.'
        );
      }

      const data = await res.json();

      setAssignments(
          Array.isArray(data?.assignments) ? data.assignments : []
      );

      setNewUserId('');

      setStatus({
        type: 'success',
        message: 'Der Administrator wurde erfolgreich hinzugefügt.',
      });
    } catch (error) {
      setStatus({
        type: 'error',
        message: getErrorMessage(
            error,
            'Der Administrator konnte nicht hinzugefügt werden.'
        ),
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveAdmin = async (userId: string) => {
    if (busyUsers.includes(userId)) return;

    setUserBusy(userId, true);
    setStatus(null);

    try {
      const res = await apiClient.delete(
          `/admin/admins/${encodeURIComponent(userId)}`
      );

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(
            error?.detail || 'Der Administrator konnte nicht entfernt werden.'
        );
      }

      const data = await res.json();

      setAssignments(
          Array.isArray(data?.assignments) ? data.assignments : []
      );

      setStatus({
        type: 'success',
        message: 'Der Administrator wurde entfernt.',
      });
    } catch (error) {
      setStatus({
        type: 'error',
        message: getErrorMessage(
            error,
            'Der Administrator konnte nicht entfernt werden.'
        ),
      });
    } finally {
      setUserBusy(userId, false);
    }
  };

  const togglePermission = async (
      userId: string,
      permission: PermissionKey
  ) => {
    if (busyUsers.includes(userId)) return;

    const current = assignmentMap[userId] || [];

    const next = current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission];

    setUserBusy(userId, true);
    setStatus(null);

    try {
      const res = await apiClient.put(
          `/admin/admins/${encodeURIComponent(userId)}/permissions`,
          {
            user_id: userId,
            permissions: next,
          }
      );

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(
            error?.detail || 'Die Berechtigungen konnten nicht gespeichert werden.'
        );
      }

      const data = await res.json();

      setAssignments(
          Array.isArray(data?.assignments) ? data.assignments : []
      );

      setStatus({
        type: 'success',
        message: 'Die Berechtigungen wurden aktualisiert.',
      });
    } catch (error) {
      setStatus({
        type: 'error',
        message: getErrorMessage(
            error,
            'Die Berechtigungen konnten nicht gespeichert werden.'
        ),
      });
    } finally {
      setUserBusy(userId, false);
    }
  };

  if (loading) {
    return (
        <div className="min-h-screen bg-[#080b16] p-6 text-white">
          <div className="mx-auto max-w-7xl animate-pulse space-y-8">
            <div className="h-36 rounded-3xl border border-white/[0.06] bg-[#101629]" />
            <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
              <div className="h-72 rounded-2xl bg-[#101629]" />
              <div className="h-72 rounded-2xl bg-[#101629]" />
            </div>
          </div>
        </div>
    );
  }

  if (!isOwner) {
    return (
        <StaticInfoPage
            title="Kein Zugriff"
            description="Dieser Bereich ist ausschließlich für den Haupt-Administrator verfügbar."
            showHomeActions
        />
    );
  }

  return (
      <div className="relative isolate min-h-screen w-full bg-transparent text-[#e5eaff]">
        {/* Full-viewport background: stays behind the page and is not clipped by content height. */}
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[radial-gradient(ellipse_at_18%_0%,rgba(75,70,200,0.16),transparent_42%),radial-gradient(ellipse_at_88%_38%,rgba(125,227,255,0.055),transparent_38%),linear-gradient(180deg,#0b0e1c_0%,#080b16_48%,#080b16_100%)]"
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          {/* Header */}
          <header className="relative overflow-hidden rounded-[26px] border border-white/[0.09] bg-gradient-to-br from-[#171c3a] via-[#11182d] to-[#0d1426] p-6 shadow-[0_24px_80px_-42px_rgba(75,70,200,0.55)] sm:p-8">
            <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-[#7de3ff]/[0.07]" />
            <div className="pointer-events-none absolute -right-4 -top-16 h-64 w-64 rounded-full border border-[#7de3ff]/[0.06]" />
            <div className="pointer-events-none absolute bottom-0 right-[18%] h-32 w-64 rounded-full bg-[#4b46c8]/20 blur-[80px]" />

            <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#7de3ff]/20 bg-[#7de3ff]/[0.07] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-[#9beaff]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Owner Control Center
                  <span className="h-1 w-1 rounded-full bg-[#7de3ff] shadow-[0_0_8px_#7de3ff]" />
                </div>

                <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Admin-Verwaltung
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-[#9aa7c9]">
                  Verwalte den Zugriff auf dein Astra-Dashboard. Weise
                  Administratoren gezielte Berechtigungen zu und behalte die
                  Kontrolle über alle Zugänge.
                </p>

                {ownerId && (
                    <div className="mt-5 inline-flex max-w-full items-center gap-2 rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2">
                      <Fingerprint className="h-3.5 w-3.5 shrink-0 text-[#7de3ff]" />
                      <span className="text-[11px] text-[#8592b5]">
                    Haupt-Administrator
                  </span>
                      <span className="truncate font-mono text-[11px] text-[#cbd6f5]">
                    {ownerId}
                  </span>
                    </div>
                )}
              </div>

              <button
                  type="button"
                  onClick={loadAdmins}
                  disabled={loading}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.045] px-4 text-sm font-semibold text-[#dce5ff] transition-all hover:border-[#7de3ff]/25 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4" />
                Aktualisieren
              </button>
            </div>
          </header>

          {/* Feedback */}
          {status && (
              <div
                  className={cn(
                      'mt-5 flex items-start gap-3 rounded-xl border px-4 py-3.5 text-sm',
                      status.type === 'success'
                          ? 'border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-300'
                          : 'border-red-400/20 bg-red-400/[0.07] text-red-300'
                  )}
              >
                {status.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}

                <span className="flex-1">{status.message}</span>

                <button
                    type="button"
                    onClick={() => setStatus(null)}
                    className="rounded-md p-0.5 opacity-60 transition-opacity hover:opacity-100"
                    aria-label="Meldung schließen"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
          )}

          {/* Overview */}
          <section className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.07] bg-[#101629]/90 p-4 shadow-[0_12px_35px_-25px_rgba(0,0,0,0.8)]">
              <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#8996b8]">
                Zusätzliche Administratoren
              </span>
                <div className="rounded-lg border border-[#7de3ff]/15 bg-[#7de3ff]/[0.07] p-2">
                  <Users className="h-4 w-4 text-[#7de3ff]" />
                </div>
              </div>
              <div className="mt-3 flex items-end gap-2">
              <span className="text-3xl font-bold tracking-tight text-white tabular-nums">
                {assignments.length}
              </span>
                <span className="mb-1 text-xs text-[#7784a6]">eingetragen</span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#101629]/90 p-4 shadow-[0_12px_35px_-25px_rgba(0,0,0,0.8)]">
              <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#8996b8]">
                Aktive Berechtigungen
              </span>
                <div className="rounded-lg border border-[#a99cff]/15 bg-[#a99cff]/[0.07] p-2">
                  <LockKeyhole className="h-4 w-4 text-[#b8aaff]" />
                </div>
              </div>
              <div className="mt-3 flex items-end gap-2">
              <span className="text-3xl font-bold tracking-tight text-white tabular-nums">
                {enabledPermissionCount}
              </span>
                <span className="mb-1 text-xs text-[#7784a6]">zugewiesen</span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#101629]/90 p-4 shadow-[0_12px_35px_-25px_rgba(0,0,0,0.8)]">
              <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#8996b8]">
                Verfügbare Rechte
              </span>
                <div className="rounded-lg border border-emerald-400/15 bg-emerald-400/[0.07] p-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-300" />
                </div>
              </div>
              <div className="mt-3 flex items-end gap-2">
              <span className="text-3xl font-bold tracking-tight text-white tabular-nums">
                {permissionsCatalog.length}
              </span>
                <span className="mb-1 text-xs text-[#7784a6]">Rechte-Typen</span>
              </div>
            </div>
          </section>

          {/* Main content */}
          <main className="mt-6 grid items-start gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
            {/* Add administrator */}
            <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101629]/95 shadow-[0_18px_50px_-35px_rgba(0,0,0,0.9)]">
              <div className="border-b border-white/[0.06] px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#7de3ff]/15 bg-gradient-to-br from-[#7de3ff]/10 to-[#4b46c8]/15">
                    <UserPlus className="h-5 w-5 text-[#8ce6ff]" />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-white">
                      Admin hinzufügen
                    </h2>
                    <p className="mt-0.5 text-xs text-[#7784a6]">
                      Neuen Zugang erstellen
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5">
                <form onSubmit={handleAddAdmin}>
                  <label
                      htmlFor="admin-user-id"
                      className="mb-2 block text-xs font-semibold text-[#aeb9d8]"
                  >
                    Discord User-ID
                  </label>

                  <div className="relative">
                    <Fingerprint className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#657394]" />

                    <input
                        id="admin-user-id"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={newUserId}
                        onChange={(event) => setNewUserId(event.target.value)}
                        placeholder="123456789012345678"
                        disabled={isAdding}
                        className="h-12 w-full rounded-xl border border-white/[0.09] bg-[#090e1c] pl-10 pr-3 text-sm text-white outline-none transition-all placeholder:text-[#56617f] hover:border-white/[0.15] focus:border-[#7771ed]/70 focus:ring-4 focus:ring-[#4b46c8]/15 disabled:opacity-50"
                    />
                  </div>

                  <p className="mt-2 text-[11px] leading-5 text-[#7784a6]">
                    Verwende die numerische Discord-ID des gewünschten
                    Benutzers.
                  </p>

                  <button
                      type="submit"
                      disabled={isAdding || !newUserId.trim()}
                      className="group mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#827cff]/30 bg-gradient-to-r from-[#4b46c8] to-[#625ce0] px-4 text-sm font-semibold text-white shadow-[0_8px_24px_-12px_rgba(75,70,200,0.9)] transition-all hover:brightness-110 hover:shadow-[0_10px_28px_-10px_rgba(75,70,200,0.8)] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
                  >
                    {isAdding ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Wird hinzugefügt …
                        </>
                    ) : (
                        <>
                          <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                          Administrator hinzufügen
                        </>
                    )}
                  </button>
                </form>

                <div className="mt-5 rounded-xl border border-[#7de3ff]/10 bg-[#7de3ff]/[0.035] p-3.5">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#7de3ff]" />
                    <div>
                      <p className="text-xs font-semibold text-[#c5eaff]">
                        Granulare Zugriffsrechte
                      </p>
                      <p className="mt-1 text-[11px] leading-5 text-[#8191b2]">
                        Neue Administratoren erhalten nur die Berechtigungen,
                        die du ihnen ausdrücklich zuweist.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Administrator list */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101629]/95 shadow-[0_18px_50px_-35px_rgba(0,0,0,0.9)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-5 sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#a99cff]/15 bg-[#a99cff]/[0.07]">
                    <Shield className="h-5 w-5 text-[#b8aaff]" />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-white">
                      Zugewiesene Administratoren
                    </h2>
                    <p className="mt-0.5 text-xs text-[#7784a6]">
                      Zugänge und Berechtigungen verwalten
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.035] px-2.5 py-1.5 text-xs font-semibold text-[#b9c5e4]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7de3ff]" />
                  {assignments.length} {assignments.length === 1 ? 'Admin' : 'Admins'}
              </span>
              </div>

              <div className="p-4 sm:p-5 relative">
                {loading && (
                  <div className="absolute inset-0 z-50 bg-[#101629]/80 backdrop-blur-[2px] flex items-start justify-center pt-20">
                    <MiniLoader label="Administratoren werden geladen..." />
                  </div>
                )}
                {assignments.length === 0 ? (
                    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-[#090e1c]/60 px-5 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#7de3ff]/15 bg-[#7de3ff]/[0.06]">
                        <Users className="h-6 w-6 text-[#7de3ff]" />
                      </div>

                      <h3 className="mt-4 text-sm font-semibold text-white">
                        Noch keine weiteren Administratoren
                      </h3>

                      <p className="mt-1.5 max-w-xs text-xs leading-5 text-[#7784a6]">
                        Hier erscheinen alle Benutzer, denen du zusätzliche
                        Dashboard-Rechte zugewiesen hast.
                      </p>

                      <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8f9cbd]">
                        Über das Formular hinzufügen
                        <ChevronRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                ) : (
                    <div className="space-y-3">
                      {assignments.map((entry) => {
                        const profile = profiles[entry.user_id];
                        const displayName =
                            profile?.display_name ||
                            profile?.global_name ||
                            profile?.username ||
                            `User ${entry.user_id}`;

                        const isResolving = resolvingProfiles.includes(entry.user_id);
                        const isBusy = busyUsers.includes(entry.user_id);
                        const activePermissions =
                            assignmentMap[entry.user_id] || [];

                        return (
                            <article
                                key={entry.user_id}
                                className="group rounded-xl border border-white/[0.07] bg-[#0b1120]/75 p-4 transition-all duration-200 hover:border-[#7771ed]/25 hover:bg-[#111a30]/90 sm:p-5"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-4">
                                <div className="flex min-w-0 items-center gap-3.5">
                                  <div className="relative shrink-0">
                                    <img
                                        src={getAvatarUrl(entry.user_id)}
                                        alt={displayName}
                                        className="h-12 w-12 rounded-full border border-white/[0.12] bg-[#171e35] object-cover shadow-[0_4px_15px_-8px_rgba(0,0,0,0.8)]"
                                        onError={() =>
                                            setAvatarErrors((previous) => ({
                                              ...previous,
                                              [entry.user_id]: true,
                                            }))
                                        }
                                    />

                                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#0b1120] bg-emerald-400" />
                                  </div>

                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <p className="truncate text-sm font-bold text-white">
                                        {displayName}
                                      </p>

                                      {isResolving && (
                                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7de3ff]" />
                                      )}
                                    </div>

                                    <div className="mt-1 flex min-w-0 items-center gap-1.5">
                                      <UserRound className="h-3 w-3 shrink-0 text-[#667493]" />
                                      <span className="truncate font-mono text-[11px] text-[#8190b2]">
                                  {profile?.username
                                      ? `@${profile.username}`
                                      : entry.user_id}
                                </span>
                                    </div>

                                    {profile?.username && (
                                        <p className="mt-1 font-mono text-[10px] text-[#596782]">
                                          ID: {entry.user_id}
                                        </p>
                                    )}
                                  </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleRemoveAdmin(entry.user_id)}
                                    disabled={isBusy}
                                    title="Administrator entfernen"
                                    className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-red-400/15 bg-red-400/[0.035] px-3 text-xs font-semibold text-red-300/80 transition-all hover:border-red-400/30 hover:bg-red-400/[0.09] hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {isBusy ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                      <Trash2 className="h-3.5 w-3.5" />
                                  )}
                                  Entfernen
                                </button>
                              </div>

                              <div className="my-4 h-px bg-white/[0.055]" />

                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#697796]">
                                    Zugewiesene Berechtigungen
                                  </p>
                                  <p className="mt-1 text-[11px] text-[#7784a6]">
                                    {activePermissions.length} von {permissionsCatalog.length} aktiviert
                                  </p>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                  {permissionsCatalog.map((permission) => {
                                    const key = permission as PermissionKey;
                                    const enabled = activePermissions.includes(key);

                                    return (
                                        <button
                                            key={key}
                                            type="button"
                                            onClick={() =>
                                                togglePermission(entry.user_id, key)
                                            }
                                            disabled={isBusy}
                                            title={
                                                PERMISSION_DESCRIPTIONS[key] || key
                                            }
                                            className={cn(
                                                'inline-flex min-h-8 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40',
                                                enabled
                                                    ? 'border-emerald-400/25 bg-emerald-400/[0.09] text-emerald-300 shadow-[inset_0_0_12px_rgba(52,211,153,0.035)] hover:border-emerald-300/40 hover:bg-emerald-400/[0.14]'
                                                    : 'border-white/[0.08] bg-white/[0.025] text-[#8794b4] hover:border-[#7de3ff]/20 hover:bg-[#7de3ff]/[0.05] hover:text-[#b9eaff]'
                                            )}
                                        >
                                          {enabled ? (
                                              <CheckCircle2 className="h-3 w-3" />
                                          ) : (
                                              <Plus className="h-3 w-3" />
                                          )}
                                          {PERMISSION_LABELS[key] || key}
                                        </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </article>
                        );
                      })}
                    </div>
                )}
              </div>
            </section>
          </main>

          <footer className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.055] pt-4">
            <div className="flex items-center gap-2 text-[11px] text-[#667493]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#7de3ff]/70" />
              Astra Access Management
            </div>

            <span className="text-[10px] text-[#56617d]">
            Administrative Control · Owner Only
          </span>
          </footer>
        </div>
      </div>
  );
};
