
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Loader2,
  AlertTriangle,
  Archive,
  Plus,
  Trash2,
  RotateCcw,
  Clock,
  HardDrive,
  Info,
  ChevronDown,
  ChevronUp,
  Hash,
  Download,
  Shield,
  FolderTree,
  FileText,
  CheckCircle2,
  Database,
  CalendarDays,
  Layers3,
  Copy,
  RefreshCw,
  Server,
} from 'lucide-react';

import {
  backupsApi,
  BackupsApiError,
  type Backup,
  type FullBackupDataMeta,
  type BackupRoleEntry,
  type BackupCategoryEntry,
  type BackupChannelEntry,
} from '@/services/backups-api';

import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';

type DetailState = {
  loading: boolean;
  error: string | null;
  data: FullBackupDataMeta | null;
};

const BackupsPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const navigate = useNavigate();

  const [backups, setBackups] = useState<Backup[]>([]);
  const [statusInfo, setStatusInfo] = useState<{
    status?: string;
    progress?: number;
    error?: string;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [detailMap, setDetailMap] = useState<Record<string, DetailState>>({});
  const [fullView, setFullView] = useState<Record<string, boolean>>({});

  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Backup | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<Backup | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Sichtbarkeits- und Kopierstatus für Spoiler-Codes je Backup
  const [revealedCodes, setRevealedCodes] = useState<Record<string, boolean>>({});
  const [copiedCodes, setCopiedCodes] = useState<Record<string, boolean>>({});

  const activeGuildRef = useRef(guildId);
  const loadRequestRef = useRef(0);

  const loadData = useCallback(async (gid: string) => {
    const requestId = ++loadRequestRef.current;

    setLoading(true);
    setError(null);

    try {
      const [backupData, statusData] = await Promise.all([
        backupsApi.list(gid),
        backupsApi.status(gid).catch(() => null),
      ]);

      if (
          activeGuildRef.current !== gid ||
          requestId !== loadRequestRef.current
      ) {
        return;
      }

      setBackups(backupData.backups || []);
      setStatusInfo(statusData);
    } catch (err) {
      if (
          activeGuildRef.current !== gid ||
          requestId !== loadRequestRef.current
      ) {
        return;
      }

      setError(
          err instanceof BackupsApiError
              ? err.message
              : 'Backups konnten nicht geladen werden.',
      );
    } finally {
      if (
          activeGuildRef.current === gid &&
          requestId === loadRequestRef.current
      ) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    activeGuildRef.current = guildId;
    setExpandedCode(null);
    setDetailMap({});
    setFullView({});
    setFeedback(null);

    if (guildId) {
      void loadData(guildId);
    } else {
      setLoading(false);
    }

    return () => {
      loadRequestRef.current += 1;
    };
  }, [guildId, loadData]);

  const handleCreate = async () => {
    if (!guildId || creating) return;

    setCreating(true);
    setFeedback(null);

    try {
      await backupsApi.create(guildId);
      await loadData(guildId);

      setFeedback({
        type: 'success',
        message: 'Backup wird erstellt.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
            err instanceof BackupsApiError
                ? err.message
                : 'Fehler beim Erstellen des Backups.',
      });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!guildId || !deleteTarget || actionLoading) return;

    setActionLoading(true);

    try {
      await backupsApi.remove(guildId, deleteTarget.code);

      setDeleteTarget(null);
      setExpandedCode((current) =>
          current === deleteTarget.code ? null : current,
      );

      setDetailMap((current) => {
        const next = { ...current };
        delete next[deleteTarget.code];
        return next;
      });

      await loadData(guildId);

      setFeedback({
        type: 'success',
        message: 'Backup wurde erfolgreich gelöscht.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
            err instanceof BackupsApiError
                ? err.message
                : 'Fehler beim Löschen des Backups.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!guildId || !restoreTarget || actionLoading) return;

    setActionLoading(true);

    try {
      await backupsApi.restore(guildId, restoreTarget.code);
      setRestoreTarget(null);

      await loadData(guildId);

      setFeedback({
        type: 'success',
        message: 'Wiederherstellung wurde gestartet.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
            err instanceof BackupsApiError
                ? err.message
                : 'Fehler bei der Wiederherstellung.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const toggleExpand = async (code: string) => {
    if (!guildId) return;

    if (expandedCode === code) {
      setExpandedCode(null);
      return;
    }

    setExpandedCode(code);

    if (detailMap[code]?.data || detailMap[code]?.loading) {
      return;
    }

    setDetailMap((current) => ({
      ...current,
      [code]: {
        loading: true,
        error: null,
        data: null,
      },
    }));

    try {
      const result = await backupsApi.detailFull(guildId, code);

      if (activeGuildRef.current !== guildId) return;

      setDetailMap((current) => ({
        ...current,
        [code]: {
          loading: false,
          error: null,
          data: result.data,
        },
      }));

      setFullView((current) => ({
        ...current,
        [code]: current[code] ?? false,
      }));
    } catch (err) {
      if (activeGuildRef.current !== guildId) return;

      setDetailMap((current) => ({
        ...current,
        [code]: {
          loading: false,
          error:
              err instanceof BackupsApiError
                  ? err.message
                  : 'Details konnten nicht geladen werden.',
          data: null,
        },
      }));
    }
  };

  const retryDetails = async (code: string) => {
    if (!guildId) return;

    setDetailMap((current) => ({
      ...current,
      [code]: {
        loading: true,
        error: null,
        data: null,
      },
    }));

    try {
      const result = await backupsApi.detailFull(guildId, code);

      if (activeGuildRef.current !== guildId) return;

      setDetailMap((current) => ({
        ...current,
        [code]: {
          loading: false,
          error: null,
          data: result.data,
        },
      }));
    } catch (err) {
      setDetailMap((current) => ({
        ...current,
        [code]: {
          loading: false,
          error:
              err instanceof BackupsApiError
                  ? err.message
                  : 'Details konnten nicht geladen werden.',
          data: null,
        },
      }));
    }
  };

  const humanizeBytes = (n?: number) => {
    if (n === undefined || n === null) return '–';

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let value = n;
    let unitIndex = 0;

    while (value >= 1024 && unitIndex < units.length - 1) {
      value /= 1024;
      unitIndex++;
    }

    return `${value.toFixed(value < 10 && unitIndex > 0 ? 1 : 0)} ${units[unitIndex]}`;
  };

  // Datums-Parser: akzeptiert ISO-Strings sowie Sekunden-/Millisekunden-Timestamps
  const parseAstraDate = (input: string | number | Date): Date => {
    if (input instanceof Date) return input;
    if (typeof input === 'number') {
      const ms = input < 1e12 ? input * 1000 : input; // Sekunden -> ms
      return new Date(ms);
    }
    const trimmed = input.trim();
    if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) {
      const num = Number(trimmed);
      const ms = Math.abs(num) < 1e12 ? num * 1000 : num;
      return new Date(ms);
    }
    return new Date(trimmed);
  };

  const formatDate = (date: string | number) => {
    const parsed = parseAstraDate(date);

    if (Number.isNaN(parsed.getTime())) return String(date);

    return parsed.toLocaleString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Anzeige-Name: "Backup vom 21. Dezember 2026"
  const formatDisplayName = (dateIso: string | number) => {
    try {
      const d = parseAstraDate(dateIso);
      if (Number.isNaN(d.getTime())) return 'Backup';
      const str = d.toLocaleDateString('de-DE', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
      return `Backup vom ${str}`;
    } catch {
      return 'Backup';
    }
  };

  // Spoiler: nur anzeigen
  const revealCode = (code: string) => {
    setRevealedCodes((m) => ({ ...m, [code]: true }));
  };

  // In Zwischenablage kopieren (separat vom Anzeigen)
  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCodes((m) => ({ ...m, [code]: true }));
      window.setTimeout(() => {
        setCopiedCodes((m) => ({ ...m, [code]: false }));
      }, 1600);
    } catch {
      // ignore error silently
    }
  };

  const channelTypeLabel = (type?: number) => {
    if (type === 0) return 'Text';
    if (type === 2) return 'Voice';
    if (type === 4) return 'Kategorie';
    if (type === 5) return 'Ankündigung';
    if (type === 13) return 'Stage';
    if (type === 15) return 'Forum';
    return `Typ ${type ?? '-'}`;
  };

  const isNSFW = (nsfw?: boolean) =>
      nsfw ? (
          <span className="ml-1.5 inline-flex items-center rounded-md border border-rose-500/25 bg-rose-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-rose-300">
        NSFW
      </span>
      ) : null;

  const topicText = (topic?: string | null) =>
      topic ? (
          <p className="mt-0.5 truncate pl-0.5 text-[11px] text-[#747d9d]">
            {topic}
          </p>
      ) : null;

  const overwriteBadge = (count: number) => (
      <span className="ml-1.5 inline-flex items-center rounded-md border border-[#353c56] bg-[#1d2238] px-1.5 py-0.5 text-[9px] text-[#aeb7d5]">
      {count} Rechte
    </span>
  );

  const isRunning = statusInfo?.status === 'running';

  if (loading) {
    return (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-astra-cyan/20 bg-astra-cyan/10">
            <Loader2 className="h-6 w-6 animate-spin text-astra-cyan" />
          </div>
          <p className="text-sm font-medium text-[#cbd2eb]">
            Backups werden geladen …
          </p>
          <p className="text-xs text-[#737b9c]">
            Server-Sicherungen werden abgerufen.
          </p>
        </div>
    );
  }

  if (error) {
    return (
        <div className="flex min-h-64 flex-col items-center justify-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/10 text-rose-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-[#dbe3ff]">
              Backups konnten nicht geladen werden
            </p>
            <p className="mt-1 max-w-md text-sm text-[#858ba8]">{error}</p>
          </div>
          <StyledButton
              variant="secondary"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={() => guildId && void loadData(guildId)}
          >
            Erneut versuchen
          </StyledButton>
        </div>
    );
  }

  return (
      <div className="space-y-5 pb-8">
        <SettingsPageHeader
            heading="Backups"
            description="Erstelle, überprüfe und verwalte deine Server-Sicherungen."
            backTo={`/servers/${guildId}/modules/backups`}
            backLabel="Übersicht"
        />

        {/* Feedback */}
        {feedback && (
            <div
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
                    feedback.type === 'success'
                        ? 'border-emerald-500/20 bg-emerald-500/[0.06] text-emerald-300'
                        : 'border-rose-500/20 bg-rose-500/[0.06] text-rose-300'
                }`}
            >
              {feedback.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
              <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  className="ml-auto text-xs opacity-70 transition-opacity hover:opacity-100"
              >
                Schließen
              </button>
            </div>
        )}

        {/* Compact page summary */}
        <div className="relative overflow-hidden rounded-2xl border border-[#303650] bg-gradient-to-br from-[#171b30] via-[#13172a] to-[#111426]">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-astra-purple/15 blur-[85px]" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-astra-cyan/[0.07] blur-[75px]" />

          <div className="relative flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan">
                <Archive className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[#e5e9f8]">
                    Server-Sicherungen
                  </h3>
                  <span className="rounded-full border border-[#39415f] bg-[#20263c] px-2 py-0.5 text-[10px] font-medium text-[#aeb7d5]">
                  {backups.length} {backups.length === 1 ? 'Backup' : 'Backups'}
                </span>
                </div>
                <p className="mt-1 text-xs text-[#858ba8]">
                  Verwalte deine gespeicherten Serverzustände.
                </p>
              </div>
            </div>

            <StyledButton
                onClick={() => void handleCreate()}
                disabled={creating || isRunning}
                leftIcon={
                  creating ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                      <Plus className="h-4 w-4" />
                  )
                }
            >
              {creating ? 'Erstelle Backup …' : 'Neues Backup'}
            </StyledButton>
          </div>
        </div>

        {/* Running status */}
        {isRunning && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.045] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-500/20 bg-amber-500/10 text-amber-400">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-amber-200">
                    Backup-Vorgang läuft
                  </p>
                  <p className="mt-0.5 text-xs text-[#a39a91]">
                    {statusInfo?.progress !== undefined
                        ? `Fortschritt: ${statusInfo.progress}%`
                        : 'Der Backup-Dienst verarbeitet aktuell eine Aufgabe.'}
                  </p>
                </div>
                {statusInfo?.progress !== undefined && (
                    <span className="text-sm font-bold tabular-nums text-amber-300">
                {statusInfo.progress}%
              </span>
                )}
              </div>

              {statusInfo?.progress !== undefined && (
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#292538]">
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all"
                        style={{
                          width: `${Math.min(100, Math.max(0, statusInfo.progress))}%`,
                        }}
                    />
                  </div>
              )}

              {statusInfo?.error && (
                  <p className="mt-3 text-xs text-rose-300">{statusInfo.error}</p>
              )}
            </div>
        )}

        {/* Backup list */}
        <SettingsCard
            header={
              <div className="flex w-full items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-astra-cyan/15 bg-astra-cyan/[0.07] text-astra-cyan">
                    <Database className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#dbe3ff]">
                      Gespeicherte Backups
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#737b9c]">
                      {backups.length} {backups.length === 1 ? 'Eintrag' : 'Einträge'}
                    </p>
                  </div>
                </div>
                <button
                    type="button"
                    onClick={() => guildId && void loadData(guildId)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#303650] bg-[#171b2d] text-[#929bb8] transition-all hover:border-astra-cyan/30 hover:text-astra-cyan"
                    title="Liste aktualisieren"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </div>
            }
        >
          {backups.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#303650] bg-[#171b2d] text-[#747d9d]">
                  <Archive className="h-6 w-6" />
                </div>
                <p className="text-sm font-semibold text-[#cbd2eb]">
                  Noch keine Backups vorhanden
                </p>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#737b9c]">
                  Erstelle eine Sicherung, um den aktuellen Zustand deines Servers
                  zu speichern.
                </p>
                <div className="mt-4">
                  <StyledButton
                      size="sm"
                      onClick={() => void handleCreate()}
                      disabled={creating || isRunning}
                      leftIcon={<Plus className="h-4 w-4" />}
                  >
                    Erstes Backup erstellen
                  </StyledButton>
                </div>
              </div>
          ) : (
              <div className="space-y-3">
                {backups.map((backup) => {
                  const expanded = expandedCode === backup.code;
                  const detail = detailMap[backup.code];
                  const data = detail?.data;
                  const payload = data?.payload;
                  const isFullView = !!fullView[backup.code];

                  return (
                      <article
                          key={backup.code}
                          className={`group overflow-hidden rounded-xl border bg-[#101426] transition-colors duration-200 ${
                              expanded
                                  ? 'border-astra-purple/40 shadow-[0_0_24px_rgba(75,70,200,0.07)]'
                                  : 'border-[#2d3246] hover:border-[#414b6d]'
                          }`}
                      >
                        {/* Backup header */}
                        <div className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                                    expanded
                                        ? 'border-astra-cyan/25 bg-astra-cyan/10 text-astra-cyan'
                                        : 'border-[#303650] bg-[#191e32] text-[#929bb8] group-hover:border-astra-cyan/20 group-hover:text-astra-cyan'
                                }`}
                            >
                              <HardDrive className="h-[18px] w-[18px]" />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex min-w-0 flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => void toggleExpand(backup.code)}
                                    className="min-w-0 max-w-full truncate text-left text-sm font-semibold text-[#e1e6f8] transition-colors hover:text-astra-cyan"
                                >
                                  {formatDisplayName(backup.created_at)}
                                </button>

                                {/* Backup-Code Spoiler */}
                                <span className="hidden h-1 w-1 shrink-0 rounded-full bg-[#606987] sm:inline-block" />
                                <div className="mt-0.5 flex items-center gap-2 text-[11px]">
                                  <span className="shrink-0 text-[#858ba8]">Backup-Code</span>
                                  <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        revealCode(backup.code);
                                      }}
                                      className="inline-flex items-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-left transition-colors hover:border-astra-cyan/30 hover:bg-astra-cyan/5"
                                      title="Backup-Code anzeigen"
                                  >
                                    <span
                                        className={`rounded-sm px-1 py-0.5 font-mono tracking-wide ${
                                            revealedCodes[backup.code]
                                                ? 'bg-[#252b43] text-[#dbe3ff]'
                                                : 'bg-[#252b43] text-transparent [text-shadow:0_0_8px_rgba(219,227,255,0.9)]'
                                        }`}
                                    >
                                      {backup.code}
                                    </span>
                                  </button>
                                  <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        void copyCode(backup.code);
                                      }}
                                      className="inline-flex items-center justify-center rounded-md border border-transparent p-1 transition-colors hover:border-astra-cyan/30 hover:bg-astra-cyan/5"
                                      title="Backup-Code kopieren"
                                  >
                                    {copiedCodes[backup.code] ? (
                                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                    ) : (
                                        <Copy className="h-3.5 w-3.5 text-[#858ba8]" />
                                    )}
                                  </button>
                                </div>

                                {backup.status && (
                                    <span
                                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                            backup.status === 'completed'
                                                ? 'border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300'
                                                : backup.status === 'failed'
                                                    ? 'border-rose-500/20 bg-rose-500/[0.07] text-rose-300'
                                                    : 'border-[#39415f] bg-[#20263c] text-[#aeb7d5]'
                                        }`}
                                    >
                              {backup.status}
                            </span>
                                )}
                              </div>

                              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#7d86a6]">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="h-3 w-3" />
                            {formatDate(backup.created_at)}
                          </span>

                                {backup.size !== undefined && (
                                    <span className="inline-flex items-center gap-1.5">
                              <HardDrive className="h-3 w-3" />
                                      {humanizeBytes(backup.size)}
                            </span>
                                )}

                                {backup.channels !== undefined && (
                                    <span className="inline-flex items-center gap-1.5">
                              <Layers3 className="h-3 w-3" />
                                      {backup.channels} Kanäle
                            </span>
                                )}

                                {backup.roles !== undefined && (
                                    <span className="inline-flex items-center gap-1.5">
                              <Shield className="h-3 w-3" />
                                      {backup.roles} Rollen
                            </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2 pl-[52px] sm:pl-0">
                            <button
                                type="button"
                                onClick={() => void toggleExpand(backup.code)}
                                className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-all ${
                                    expanded
                                        ? 'border-astra-purple/30 bg-astra-purple/10 text-[#c3c0ff]'
                                        : 'border-[#303650] bg-[#171b2d] text-[#8e96b4] hover:border-astra-cyan/25 hover:text-astra-cyan'
                                }`}
                                title={expanded ? 'Details schließen' : 'Details öffnen'}
                            >
                              {expanded ? (
                                  <ChevronUp className="h-4 w-4" />
                              ) : (
                                  <ChevronDown className="h-4 w-4" />
                              )}
                            </button>

                            <StyledButton
                                size="sm"
                                variant="secondary"
                                onClick={() => setRestoreTarget(backup)}
                                disabled={actionLoading || isRunning}
                                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                            >
                              Wiederherstellen
                            </StyledButton>

                            <StyledButton
                                size="sm"
                                variant="danger"
                                onClick={() => setDeleteTarget(backup)}
                                disabled={actionLoading}
                                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                            >
                              Löschen
                            </StyledButton>
                          </div>
                        </div>

                        {/* Expanded detail area */}
                        {expanded && (
                            <div className="border-t border-[#2b3148] bg-[#0d1120]/70 p-3 sm:p-4">
                              {detail?.loading && (
                                  <div className="flex items-center justify-center gap-3 py-10">
                                    <Loader2 className="h-5 w-5 animate-spin text-astra-cyan" />
                                    <span className="text-sm text-[#9aa3c7]">
                            Backup-Details werden geladen …
                          </span>
                                  </div>
                              )}

                              {detail?.error && (
                                  <div className="flex flex-col items-center gap-3 py-8 text-center">
                                    <AlertTriangle className="h-6 w-6 text-rose-400" />
                                    <p className="text-sm text-rose-300">
                                      {detail.error}
                                    </p>
                                    <StyledButton
                                        size="sm"
                                        variant="secondary"
                                        leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                                        onClick={() => void retryDetails(backup.code)}
                                    >
                                      Erneut laden
                                    </StyledButton>
                                  </div>
                              )}

                              {data && (
                                  <div className="space-y-4">
                                    {/* Metadata */}
                                    <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3">
                                      {/* Backup-Code als Spoiler mit separatem Copy */}
                                      <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-[#293149] bg-[#141a2d] px-3 py-2.5">
                                        <div className="shrink-0 text-astra-cyan">
                                          <Hash className="h-4 w-4" />
                                        </div>
                                        <div className="min-w-0">
                                          <p className="text-[10px] font-medium text-[#737b9c]">Backup-Code</p>
                                          <div className="mt-0.5 flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => revealCode(backup.code)}
                                                className="inline-flex items-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-left transition-colors hover:border-astra-cyan/30 hover:bg-astra-cyan/5"
                                                title="Backup-Code anzeigen"
                                            >
                                              <span
                                                  className={`rounded-sm px-1 py-0.5 font-mono text-[0.72rem] tracking-wide ${
                                                      revealedCodes[backup.code]
                                                          ? 'bg-[#252b43] text-[#dbe3ff]'
                                                          : 'bg-[#252b43] text-transparent [text-shadow:0_0_8px_rgba(219,227,255,0.9)]'
                                                  }`}
                                              >
                                                {backup.code}
                                              </span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => void copyCode(backup.code)}
                                                className="inline-flex items-center justify-center rounded-md border border-transparent p-1 transition-colors hover:border-astra-cyan/30 hover:bg-astra-cyan/5"
                                                title="Backup-Code kopieren"
                                            >
                                              {copiedCodes[backup.code] ? (
                                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                              ) : (
                                                  <Copy className="h-3.5 w-3.5 text-[#858ba8]" />
                                              )}
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                      <MetaItem
                                          icon={<Clock className="h-4 w-4" />}
                                          label="Erstellt"
                                          value={
                                            data.created_at
                                                ? formatDate(data.created_at)
                                                : '–'
                                          }
                                      />
                                      <MetaItem
                                          icon={<Database className="h-4 w-4" />}
                                          label="Dateigröße"
                                          value={humanizeBytes(data.size_bytes)}
                                      />
                                      <MetaItem
                                          icon={<Shield className="h-4 w-4" />}
                                          label="Version"
                                          value={String(data.version ?? '–')}
                                      />
                                      {data.hash && (
                                          <MetaItem
                                              icon={<FileText className="h-4 w-4" />}
                                              label="SHA-Hash"
                                              value={`${data.hash.slice(0, 16)}…`}
                                              mono
                                          />
                                      )}
                                    </div>

                                    {/* Included content */}
                                    {data.includes_list &&
                                        data.includes_list.length > 0 && (
                                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-[#737b9c]">
                                  Enthalten
                                </span>
                                              {data.includes_list.map((item) => (
                                                  <span
                                                      key={item}
                                                      className="rounded-md border border-[#353c56] bg-[#1a2035] px-2 py-1 text-[10px] font-medium text-[#b8c2df]"
                                                  >
                                    {item}
                                  </span>
                                              ))}
                                            </div>
                                        )}

                                    {/* Export actions */}
                                    {data.export?.urls && (
                                        <div className="flex flex-wrap items-center gap-2">
                              <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-[#737b9c]">
                                Export
                              </span>

                                          {(['zst', 'gz', 'json'] as const).map((format) => {
                                            const url = data.export?.urls?.[format];

                                            return (
                                                <a
                                                    key={format}
                                                    href={
                                                        url ||
                                                        (guildId
                                                            ? backupsApi.getExportUrl(
                                                                guildId,
                                                                backup.code,
                                                                format,
                                                            )
                                                            : '#')
                                                    }
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#303650] bg-[#171b2d] px-2.5 py-1.5 text-[11px] font-medium text-[#b8c2df] transition-all hover:border-astra-cyan/30 hover:bg-astra-cyan/[0.05] hover:text-astra-cyan"
                                                >
                                                  <Download className="h-3 w-3" />
                                                  {format.toUpperCase()}
                                                </a>
                                            );
                                          })}
                                        </div>
                                    )}

                                    {/* Payload */}
                                    {payload && (
                                        <div className="space-y-3">
                                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#252b40] pt-3">
                                            <div>
                                              <p className="text-xs font-semibold text-[#cbd2eb]">
                                                Backup-Inhalt
                                              </p>
                                              <p className="mt-0.5 text-[10px] text-[#737b9c]">
                                                {isFullView
                                                    ? 'Vollständige Struktur'
                                                    : 'Kompakte Vorschau'}
                                              </p>
                                            </div>

                                            <StyledButton
                                                size="sm"
                                                variant="secondary"
                                                onClick={() =>
                                                    setFullView((current) => ({
                                                      ...current,
                                                      [backup.code]: !current[backup.code],
                                                    }))
                                                }
                                            >
                                              {isFullView
                                                  ? 'Vorschau anzeigen'
                                                  : 'Alle anzeigen'}
                                            </StyledButton>
                                          </div>

                                          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                                            {/* Roles */}
                                            <div className="min-w-0 overflow-hidden rounded-xl border border-[#2c334b] bg-[#111629]">
                                              <div className="flex items-center justify-between border-b border-[#252c42] px-3.5 py-2.5">
                                                <div className="flex items-center gap-2">
                                                  <Shield className="h-3.5 w-3.5 text-astra-cyan" />
                                                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#bfc8e3]">
                                        Rollen
                                      </span>
                                                </div>
                                                <span className="rounded-md bg-[#20263c] px-1.5 py-0.5 text-[10px] tabular-nums text-[#929bb8]">
                                      {payload.roles?.length ?? 0}
                                    </span>
                                              </div>

                                              <div className="p-3">
                                                {payload.roles &&
                                                payload.roles.length > 0 ? (
                                                    <div className="max-h-[420px] overflow-y-auto pr-1">
                                                      <ul className="space-y-2">
                                                      {(isFullView
                                                              ? payload.roles
                                                              : payload.roles.slice(0, 5)
                                                      ).map(
                                                          (
                                                              role: BackupRoleEntry,
                                                              index: number,
                                                          ) => (
                                                              <li
                                                                  key={`${role.name}-${index}`}
                                                                  className="flex min-w-0 items-center gap-2 text-xs text-[#c1c7de]"
                                                              >
                                                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-astra-cyan shadow-[0_0_7px_rgba(125,227,255,0.4)]" />
                                                                <span className="truncate">
                                                {role.name}
                                              </span>
                                                              </li>
                                                          ),
                                                      )}

                                                      {!isFullView &&
                                                          payload.roles.length > 5 && (
                                                              <li className="pt-1 text-[10px] text-[#737b9c]">
                                                                + {payload.roles.length - 5} weitere
                                                                Rollen
                                                              </li>
                                                          )}
                                                      </ul>
                                                    </div>
                                                ) : (
                                                    <EmptyContent text="Keine Rollen im Backup." />
                                                )}
                                              </div>
                                            </div>

                                            {/* Channel structure */}
                                            <div className="min-w-0 overflow-hidden rounded-xl border border-[#2c334b] bg-[#111629]">
                                              <div className="flex items-center justify-between border-b border-[#252c42] px-3.5 py-2.5">
                                                <div className="flex items-center gap-2">
                                                  <FolderTree className="h-3.5 w-3.5 text-astra-cyan" />
                                                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#bfc8e3]">
                                        Kanalstruktur
                                      </span>
                                                </div>
                                                <span className="rounded-md bg-[#20263c] px-1.5 py-0.5 text-[10px] tabular-nums text-[#929bb8]">
                                      {payload.categories?.length ?? 0} Kategorien
                                    </span>
                                              </div>

                                              <div className="max-h-[420px] overflow-y-auto p-3">
                                                {payload.categories &&
                                                payload.categories.length > 0 ? (
                                                    <ul className="space-y-3">
                                                      {(isFullView
                                                              ? payload.categories
                                                              : payload.categories.slice(0, 2)
                                                      ).map(
                                                          (
                                                              category: BackupCategoryEntry,
                                                              categoryIndex: number,
                                                          ) => (
                                                              <li
                                                                  key={`${category.name}-${categoryIndex}`}
                                                                  className="min-w-0"
                                                              >
                                                                <div className="flex min-w-0 items-center gap-2">
                                                                  <FolderTree className="h-3.5 w-3.5 shrink-0 text-astra-cyan" />
                                                                  <span className="truncate text-xs font-semibold text-[#d0d7ef]">
                                                  {category.name}
                                                </span>
                                                                  <span className="shrink-0 text-[10px] text-[#737b9c]">
                                                  {category.channels?.length ?? 0}
                                                </span>
                                                                </div>

                                                                {category.channels &&
                                                                    category.channels.length > 0 && (
                                                                        <ul className="ml-5 mt-2 space-y-2 border-l border-[#303750] pl-3">
                                                                          {(isFullView
                                                                                  ? category.channels
                                                                                  : category.channels.slice(
                                                                                      0,
                                                                                      3,
                                                                                  )
                                                                          ).map(
                                                                              (
                                                                                  channel: BackupChannelEntry,
                                                                                  channelIndex: number,
                                                                              ) => (
                                                                                  <li
                                                                                      key={`${category.name}-${channelIndex}`}
                                                                                      className="min-w-0"
                                                                                  >
                                                                                    <div className="flex min-w-0 items-center gap-1.5">
                                                            <span className="shrink-0 text-[10px] font-medium text-astra-cyan">
                                                              {channelTypeLabel(
                                                                  channel.type,
                                                              )}
                                                            </span>
                                                                                      <span className="min-w-0 truncate text-xs text-[#c1c7de]">
                                                              {channel.name}
                                                            </span>
                                                                                      {isNSFW(channel.nsfw)}
                                                                                      {channel.overwrites
                                                                                          ?.length
                                                                                          ? overwriteBadge(
                                                                                              channel
                                                                                                  .overwrites
                                                                                                  .length,
                                                                                          )
                                                                                          : null}
                                                                                    </div>
                                                                                    {topicText(
                                                                                        channel.topic ||
                                                                                        undefined,
                                                                                    )}
                                                                                  </li>
                                                                              ),
                                                                          )}

                                                                          {!isFullView &&
                                                                              category.channels.length >
                                                                              3 && (
                                                                                  <li className="text-[10px] text-[#737b9c]">
                                                                                    +{' '}
                                                                                    {category.channels
                                                                                        .length - 3}{' '}
                                                                                    weitere Kanäle
                                                                                  </li>
                                                                              )}
                                                                        </ul>
                                                                    )}
                                                              </li>
                                                          ),
                                                      )}

                                                      {!isFullView &&
                                                          payload.categories.length > 2 && (
                                                              <li className="pt-1 text-[10px] text-[#737b9c]">
                                                                + {payload.categories.length - 2}{' '}
                                                                weitere Kategorien
                                                              </li>
                                                          )}
                                                    </ul>
                                                ) : (
                                                    <EmptyContent text="Keine Kategorien im Backup." />
                                                )}

                                                {/* Uncategorized channels */}
                                                {payload.uncategorized &&
                                                    payload.uncategorized.length > 0 && (
                                                        <div className="mt-4 border-t border-[#252c42] pt-3">
                                                          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#858eac]">
                                                            Ohne Kategorie
                                                            <span className="ml-1.5 font-normal text-[#737b9c]">
                                              ({payload.uncategorized.length})
                                            </span>
                                                          </p>

                                                          <ul className="space-y-2">
                                                            {(isFullView
                                                                    ? payload.uncategorized
                                                                    : payload.uncategorized.slice(
                                                                        0,
                                                                        3,
                                                                    )
                                                            ).map(
                                                                (
                                                                    channel: BackupChannelEntry,
                                                                    index: number,
                                                                ) => (
                                                                    <li
                                                                        key={`uncategorized-${index}`}
                                                                        className="min-w-0"
                                                                    >
                                                                      <div className="flex min-w-0 items-center gap-1.5">
                                                    <span className="shrink-0 text-[10px] font-medium text-astra-cyan">
                                                      {channelTypeLabel(
                                                          channel.type,
                                                      )}
                                                    </span>
                                                                        <span className="min-w-0 truncate text-xs text-[#c1c7de]">
                                                      {channel.name}
                                                    </span>
                                                                        {isNSFW(channel.nsfw)}
                                                                        {channel.overwrites?.length
                                                                            ? overwriteBadge(
                                                                                channel.overwrites
                                                                                    .length,
                                                                            )
                                                                            : null}
                                                                      </div>
                                                                      {topicText(
                                                                          channel.topic || undefined,
                                                                      )}
                                                                    </li>
                                                                ),
                                                            )}

                                                            {!isFullView &&
                                                                payload.uncategorized.length >
                                                                3 && (
                                                                    <li className="text-[10px] text-[#737b9c]">
                                                                      +{' '}
                                                                      {payload.uncategorized.length -
                                                                          3}{' '}
                                                                      weitere Kanäle
                                                                    </li>
                                                                )}
                                                          </ul>
                                                        </div>
                                                    )}
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                    )}
                                  </div>
                              )}
                            </div>
                        )}
                      </article>
                  );
                })}
              </div>
          )}
        </SettingsCard>

        {/* Confirmation dialogs */}
        <AstraConfirmDialog
            open={!!deleteTarget}
            title="Backup löschen"
            description={`Möchtest du das Backup „${deleteTarget ? formatDisplayName(deleteTarget.created_at) : ''}“ wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
            confirmLabel="Löschen"
            cancelLabel="Abbrechen"
            loading={actionLoading}
            onConfirm={() => void handleDelete()}
            onCancel={() => !actionLoading && setDeleteTarget(null)}
        />

        <AstraConfirmDialog
            open={!!restoreTarget}
            title="Backup wiederherstellen"
            description={`Möchtest du das Backup „${restoreTarget ? formatDisplayName(restoreTarget.created_at) : ''}“ wirklich wiederherstellen? Aktuelle Servereinstellungen können überschrieben werden.`}
            confirmLabel="Wiederherstellen"
            cancelLabel="Abbrechen"
            loading={actionLoading}
            onConfirm={() => void handleRestore()}
            onCancel={() => !actionLoading && setRestoreTarget(null)}
        />
      </div>
  );
};

const MetaItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}> = ({ icon, label, value, mono = false }) => (
    <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-[#293149] bg-[#141a2d] px-3 py-2.5">
      <div className="shrink-0 text-astra-cyan">{icon}</div>
      <div className="min-w-0">
        <p className="text-[10px] font-medium text-[#737b9c]">{label}</p>
        <p
            className={`mt-0.5 truncate text-xs font-medium text-[#cbd3eb] ${
                mono ? 'font-mono' : ''
            }`}
            title={value}
        >
          {value}
        </p>
      </div>
    </div>
);

const EmptyContent: React.FC<{ text: string }> = ({ text }) => (
    <p className="py-2 text-xs text-[#737b9c]">{text}</p>
);

export default BackupsPage;
