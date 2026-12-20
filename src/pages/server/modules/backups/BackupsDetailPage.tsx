
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Loader2,
  AlertTriangle,
  Clock,
  Trash2,
  RotateCcw,
  Archive,
  Activity,
  Database,
  RefreshCw,
  ShieldCheck,
  Layers3,
  CalendarDays,
  CheckCircle2,
  Copy,
  Server,
  Info,
} from 'lucide-react';

import {
  backupsApi,
  type Backup,
  BackupsApiError,
} from '@/services/backups-api';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';

type FormattedDate = {
  date: string;
  time: string;
};

const BackupsDetailPage: React.FC = () => {
  const { guildId, code } = useParams<{
    guildId: string;
    code: string;
  }>();

  const navigate = useNavigate();

  const [backup, setBackup] = useState<Backup | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusInfo, setStatusInfo] = useState<{
    status?: string;
    progress?: number;
    error?: string;
  } | null>(null);

  const [actionLoading, setActionLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [codeRevealed, setCodeRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const requestId = useRef(0);

  const load = useCallback(async (gid: string, backupCode: string) => {
    const currentRequest = ++requestId.current;

    setLoading(true);
    setError(null);

    try {
      const [detail, status] = await Promise.all([
        backupsApi.detail(gid, backupCode),
        backupsApi.status(gid).catch(() => null),
      ]);

      if (currentRequest !== requestId.current) return;

      setBackup(detail.backup);
      setStatusInfo(status);
    } catch (e: unknown) {
      if (currentRequest !== requestId.current) return;

      setError(
          e instanceof BackupsApiError
              ? e.message
              : 'Das Backup konnte nicht geladen werden.',
      );
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    setBackup(null);
    setStatusInfo(null);
    setError(null);

    if (!guildId || !code) {
      setLoading(false);
      return;
    }

    void load(guildId, code);

    return () => {
      requestId.current += 1;
    };
  }, [guildId, code, load]);

  const handleDelete = async () => {
    if (!guildId || !code || actionLoading) return;

    setActionLoading(true);
    setError(null);

    try {
      await backupsApi.remove(guildId, code);

      setDeleteOpen(false);
      navigate(`/servers/${guildId}/modules/backups/manage`, {
        replace: true,
      });
    } catch (e: unknown) {
      setError(
          e instanceof BackupsApiError
              ? e.message
              : 'Beim Löschen des Backups ist ein Fehler aufgetreten.',
      );
      setDeleteOpen(false);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!guildId || !code || actionLoading) return;

    setActionLoading(true);
    setError(null);

    try {
      await backupsApi.restore(guildId, code);
      setRestoreOpen(false);
      await load(guildId, code);
    } catch (e: unknown) {
      setError(
          e instanceof BackupsApiError
              ? e.message
              : 'Bei der Wiederherstellung ist ein Fehler aufgetreten.',
      );
      setRestoreOpen(false);
    } finally {
      setActionLoading(false);
    }
  };


  const handleRevealCode = () => {
    if (!backup?.code) return;
    setCodeRevealed(true);
  };

  const handleCopyCode = async () => {
    if (!backup?.code) return;
    try {
      await navigator.clipboard.writeText(backup.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Der Backup-Code konnte nicht kopiert werden.');
    }
  };

  const formatSize = (size: number) => {
    if (size < 1024) return `${size} Bytes`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / 1024 / 1024).toFixed(1)} MB`;
  };

  const formatDate = (date: string): FormattedDate => {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return {
        date,
        time: '–',
      };
    }

    return {
      date: parsed.toLocaleDateString('de-DE', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      time: parsed.toLocaleTimeString('de-DE', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  };

  if (loading) {
    return (
        <div className="space-y-5 pb-8">
          <SettingsPageHeader
              heading="Backup-Details"
              description="Informationen und Aktionen für eine gespeicherte Sicherung."
              backTo={`/servers/${guildId}/modules/backups/manage`}
              backLabel="Verwalten"
          />

          <SettingsCard>
            <div className="flex min-h-56 flex-col items-center justify-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-astra-cyan/20 bg-astra-cyan/10">
                <Loader2 className="h-6 w-6 animate-spin text-astra-cyan" />
              </div>
              <p className="text-sm font-medium text-[#dbe3ff]">
                Backup wird geladen
              </p>
              <p className="text-xs text-[#858ba8]">
                Die aktuellen Informationen werden abgerufen …
              </p>
            </div>
          </SettingsCard>
        </div>
    );
  }

  if (error && !backup) {
    return (
        <div className="space-y-5 pb-8">
          <SettingsPageHeader
              heading="Backup-Details"
              description="Informationen und Aktionen für eine gespeicherte Sicherung."
              backTo={`/servers/${guildId}/modules/backups/manage`}
              backLabel="Verwalten"
          />

          <SettingsCard>
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/10 text-rose-400">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold text-[#dbe3ff]">
                  Backup konnte nicht geladen werden
                </p>
                <p className="mt-1 max-w-md text-sm text-[#858ba8]">
                  {error}
                </p>
              </div>
              {guildId && code && (
                  <StyledButton
                      size="sm"
                      variant="secondary"
                      leftIcon={<RefreshCw className="h-4 w-4" />}
                      onClick={() => void load(guildId, code)}
                  >
                    Erneut versuchen
                  </StyledButton>
              )}
            </div>
          </SettingsCard>
        </div>
    );
  }

  if (!backup) {
    return (
        <div className="space-y-5 pb-8">
          <SettingsPageHeader
              heading="Backup-Details"
              description="Informationen und Aktionen für eine gespeicherte Sicherung."
              backTo={`/servers/${guildId}/modules/backups/manage`}
              backLabel="Verwalten"
          />
          <SettingsCard>
            <div className="py-10 text-center text-sm text-[#858ba8]">
              Dieses Backup konnte nicht gefunden werden.
            </div>
          </SettingsCard>
        </div>
    );
  }

  const created = formatDate(backup.created_at);
  const displayName = `Backup vom ${created.date}`;
  const running = statusInfo?.status === 'running';

  const progress =
      statusInfo?.progress !== undefined
          ? Math.min(100, Math.max(0, statusInfo.progress))
          : null;

  const metadata = [
    {
      label: 'Dateigröße',
      value:
          backup.size !== undefined ? formatSize(backup.size) : 'Unbekannt',
      icon: <Database className="h-4 w-4" />,
    },
    {
      label: 'Kanäle',
      value:
          backup.channels !== undefined
              ? String(backup.channels)
              : 'Nicht verfügbar',
      icon: <Layers3 className="h-4 w-4" />,
    },
    {
      label: 'Rollen',
      value:
          backup.roles !== undefined
              ? String(backup.roles)
              : 'Nicht verfügbar',
      icon: <ShieldCheck className="h-4 w-4" />,
    },
  ];

  return (
      <div className="space-y-5 pb-8">
        <SettingsPageHeader
            heading="Backup-Details"
            description="Verwalte deine Sicherung und behalte alle wichtigen Informationen im Blick."
            backTo={`/servers/${guildId}/modules/backups/manage`}
            backLabel="Alle Backups"
        />

        {/* Backup Hero */}
        <div className="relative overflow-hidden rounded-2xl border border-[#343b5b] bg-[#14182b]">
          <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-astra-purple/20 blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-astra-cyan/10 blur-[80px]" />

          <div className="relative p-5 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-astra-cyan/25 bg-astra-cyan/10 text-astra-cyan shadow-[0_0_30px_rgba(125,227,255,0.08)]">
                  <Archive className="h-7 w-7" />
                </div>

                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-astra-cyan">
                    Server-Backup
                  </span>
                    <span className="h-1 w-1 rounded-full bg-[#606987]" />
                    <span className="text-xs text-[#858ba8]">
                    Sicherungsdetails
                  </span>
                  </div>

                  <h2 className="truncate text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {displayName}
                  </h2>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
              <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                      running
                          ? 'border-amber-500/25 bg-amber-500/10 text-amber-300'
                          : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
                  }`}
              >
                <span
                    className={`h-1.5 w-1.5 rounded-full ${
                        running
                            ? 'animate-pulse bg-amber-400'
                            : 'bg-emerald-400'
                    }`}
                />
                {running ? 'Vorgang läuft' : 'Gespeichert'}
              </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/[0.07] pt-4">
              <div className="flex items-center gap-2 text-xs text-[#9ba2c0]">
                <CalendarDays className="h-4 w-4 text-astra-cyan/80" />
                <span>{created.date}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#9ba2c0]">
                <Clock className="h-4 w-4 text-astra-cyan/80" />
                <span>{created.time} Uhr</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#9ba2c0]">
                <Server className="h-4 w-4 text-astra-cyan/80" />
                <span>Server-Sicherung</span>
              </div>
            </div>
          </div>
        </div>

        {error && (
            <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/[0.06] px-4 py-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <p className="text-sm leading-relaxed text-rose-300">{error}</p>
            </div>
        )}

        {running && (
            <div className="rounded-2xl border border-amber-500/20 bg-[#171728] p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400">
                  <Activity className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#e5e7f5]">
                    Backup-Vorgang aktiv
                  </p>
                  <p className="mt-0.5 text-xs text-[#9299b8]">
                    {progress !== null
                        ? `Der Vorgang ist zu ${progress}% abgeschlossen.`
                        : 'Der Backup-Dienst führt aktuell einen Vorgang aus.'}
                  </p>
                </div>

                {progress !== null && (
                    <span className="text-lg font-bold tabular-nums text-amber-300">
                {progress}%
              </span>
                )}
              </div>

              {progress !== null && (
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#292538]">
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    />
                  </div>
              )}

              {statusInfo?.error && (
                  <p className="mt-3 rounded-lg border border-rose-500/20 bg-rose-500/[0.06] px-3 py-2 text-xs text-rose-300">
                    {statusInfo.error}
                  </p>
              )}
            </div>
        )}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-5">
            <SettingsCard
                header={
                  <SectionHeading
                      icon={<Database className="h-4 w-4" />}
                      title="Backup-Übersicht"
                      description="Die wichtigsten technischen Informationen auf einen Blick."
                  />
                }
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {metadata.map((item) => (
                    <div
                        key={item.label}
                        className="group flex items-center gap-3 rounded-xl border border-[#2d3246] bg-[#101426]/80 px-3.5 py-3 transition-all hover:border-astra-cyan/25 hover:bg-astra-cyan/[0.025]"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-astra-cyan/15 bg-astra-cyan/[0.07] text-astra-cyan transition-colors group-hover:border-astra-cyan/25 group-hover:bg-astra-cyan/10">
                        {item.icon}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[0.7rem] font-medium text-[#858ba8]">
                          {item.label}
                        </p>
                        <p className="mt-0.5 truncate text-sm font-semibold text-[#e0e5f8]">
                          {item.value}
                        </p>
                      </div>
                    </div>
                ))}
              </div>

              <div className="mt-4 divide-y divide-[#252a40] rounded-xl border border-[#2d3246] bg-[#101426]/50 px-3.5">
                <DetailRow
                    label="Backup-Name"
                    value={displayName}
                />
                <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <span className="shrink-0 text-xs text-[#858ba8]">Backup-Code</span>
                  <div className="inline-flex min-w-0 items-center gap-1.5 sm:justify-end">
                    <button
                        type="button"
                        onClick={() => handleRevealCode()}
                        title="Backup-Code anzeigen"
                        className="inline-flex min-w-0 items-center gap-2 text-left"
                    >
                      <span
                          className={`min-w-0 break-all rounded-md px-2 py-1 font-mono text-xs transition-all ${
                              codeRevealed
                                  ? 'bg-[#252b43] text-[#dbe3ff] select-all'
                                  : 'bg-[#252b43] text-transparent [text-shadow:0_0_8px_rgba(219,227,255,0.9)]'
                          }`}
                      >
                        {backup.code}
                      </span>
                    </button>
                    <button
                        type="button"
                        onClick={() => void handleCopyCode()}
                        title="Backup-Code kopieren"
                        className="inline-flex items-center justify-center rounded-md border border-transparent p-1 transition-colors hover:border-astra-cyan/30 hover:bg-astra-cyan/5"
                    >
                      {copied ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      ) : (
                          <Copy className="h-3.5 w-3.5 shrink-0 text-[#858ba8]" />
                      )}
                    </button>
                  </div>
                </div>
                <DetailRow
                    label="Erstellt am"
                    value={`${created.date}, ${created.time} Uhr`}
                />
                {backup.status && (
                    <DetailRow label="Backup-Status" value={backup.status} />
                )}
              </div>
            </SettingsCard>

            <SettingsCard
                header={
                  <SectionHeading
                      icon={<Layers3 className="h-4 w-4" />}
                      title="Gesicherte Inhalte"
                      description="Umfang der in diesem Backup enthaltenen Serverdaten."
                  />
                }
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <ContentMetric
                    icon={<Layers3 className="h-5 w-5" />}
                    label="Kanäle"
                    value={backup.channels}
                    description="Gesicherte Serverkanäle"
                    accent="cyan"
                />
                <ContentMetric
                    icon={<ShieldCheck className="h-5 w-5" />}
                    label="Rollen"
                    value={backup.roles}
                    description="Gesicherte Serverrollen"
                    accent="purple"
                />
              </div>

              {backup.channels === undefined && backup.roles === undefined && (
                  <div className="rounded-xl border border-dashed border-[#303650] bg-[#101426]/50 px-3 py-3 text-center">
                    <Info className="mx-auto mb-2 h-5 w-5 text-[#737b9c]" />
                    <p className="text-sm text-[#a0a7c2]">
                      Für dieses Backup liegen keine weiteren Inhaltsstatistiken vor.
                    </p>
                  </div>
              )}
            </SettingsCard>
          </div>

          <div className="space-y-5">
            <SettingsCard
                header={
                  <SectionHeading
                      icon={<Activity className="h-4 w-4" />}
                      title="Backup-Status"
                      description="Aktueller Dienststatus."
                  />
                }
            >
              <div
                  className={`rounded-xl border p-3.5 ${
                      running
                          ? 'border-amber-500/20 bg-amber-500/[0.05]'
                          : 'border-emerald-500/15 bg-emerald-500/[0.04]'
                  }`}
              >
                <div className="flex items-center gap-2.5">
                  {running ? (
                      <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                  ) : (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  )}
                  <span
                      className={`text-sm font-semibold ${
                          running ? 'text-amber-300' : 'text-emerald-300'
                      }`}
                  >
                  {running ? 'Vorgang läuft' : 'Kein Vorgang aktiv'}
                </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#9299b8]">
                  {running
                      ? 'Der Backup-Dienst meldet eine aktive Aufgabe.'
                      : 'Der Backup-Dienst meldet aktuell keinen laufenden Vorgang.'}
                </p>
              </div>

              <button
                  type="button"
                  onClick={() => guildId && code && void load(guildId, code)}
                  disabled={loading || actionLoading}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#303650] bg-[#171b2d] px-3 py-2.5 text-xs font-medium text-[#aeb5d0] transition-all hover:border-astra-cyan/30 hover:text-astra-cyan disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Status aktualisieren
              </button>
            </SettingsCard>

            <SettingsCard
                header={
                  <SectionHeading
                      icon={<RotateCcw className="h-4 w-4" />}
                      title="Wiederherstellung"
                      description="Serverdaten aus dieser Sicherung laden."
                  />
                }
            >
              <div className="space-y-3">
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-astra-cyan/10 text-astra-cyan">
                    <ShieldCheck className="h-3.5 w-3.5" />
                  </div>
                  <p className="text-xs leading-relaxed text-[#9299b8]">
                    Mit der Wiederherstellung werden Serverdaten anhand dieser
                    Sicherung wiederhergestellt.
                  </p>
                </div>

                <div className="w-full">
                  <StyledButton
                      leftIcon={<RotateCcw className="h-4 w-4" />}
                      onClick={() => setRestoreOpen(true)}
                      disabled={actionLoading || running}
                  >
                    Wiederherstellen
                  </StyledButton>
                </div>

                {running && (
                    <p className="text-center text-[0.7rem] text-amber-300/80">
                      Während eines laufenden Vorgangs nicht verfügbar.
                    </p>
                )}
              </div>
            </SettingsCard>

            <div className="rounded-2xl border border-rose-500/15 bg-gradient-to-br from-rose-500/[0.06] to-[#141728] p-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/20 bg-rose-500/10 text-rose-400">
                  <Trash2 className="h-4 w-4" />
                </div>
                <p className="text-sm font-semibold text-[#e5dce3]">
                  Gefahrenzone
                </p>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#9b8995]">
                Das Backup wird dauerhaft entfernt. Diese Aktion kann nicht
                rückgängig gemacht werden.
              </p>

              <button
                  type="button"
                  onClick={() => setDeleteOpen(true)}
                  disabled={actionLoading}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/[0.08] px-3 py-2.5 text-xs font-semibold text-rose-300 transition-all hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Backup endgültig löschen
              </button>
            </div>
          </div>
        </div>

        <AstraConfirmDialog
            open={deleteOpen}
            title="Backup löschen"
            description={`Möchtest du das Backup „${displayName}“ wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
            confirmLabel="Löschen"
            cancelLabel="Abbrechen"
            loading={actionLoading}
            onConfirm={() => void handleDelete()}
            onCancel={() => !actionLoading && setDeleteOpen(false)}
        />

        <AstraConfirmDialog
            open={restoreOpen}
            title="Backup wiederherstellen"
            description={`Möchtest du das Backup „${displayName}“ wirklich wiederherstellen? Dabei können bestehende Serverdaten verändert werden.`}
            confirmLabel="Wiederherstellen"
            cancelLabel="Abbrechen"
            loading={actionLoading}
            onConfirm={() => void handleRestore()}
            onCancel={() => !actionLoading && setRestoreOpen(false)}
        />
      </div>
  );
};

const SectionHeading: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
}> = ({ icon, title, description }) => (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-astra-cyan/15 bg-astra-cyan/10 text-astra-cyan">
        {icon}
      </div>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-[#dbe3ff]">{title}</h3>
        <p className="mt-0.5 text-xs text-[#858ba8]">{description}</p>
      </div>
    </div>
);

const DetailRow: React.FC<{
  label: string;
  value: string;
  mono?: boolean;
}> = ({ label, value, mono = false }) => (
    <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className="shrink-0 text-xs text-[#858ba8]">{label}</span>
      <span
          className={`break-all text-sm font-medium text-[#dbe3ff] sm:text-right ${
              mono ? 'font-mono text-xs' : ''
          }`}
      >
      {value}
    </span>
    </div>
);

const ContentMetric: React.FC<{
  icon: React.ReactNode;
  label: string;
  value?: number;
  description: string;
  accent: 'cyan' | 'purple';
}> = ({ icon, label, value, description, accent }) => {
  const accentClasses =
      accent === 'cyan'
          ? 'border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan'
          : 'border-astra-purple/20 bg-astra-purple/10 text-astra-purple';

  return (
      <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-[#2d3246] bg-[#101426]/80 p-2.5">
        <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${accentClasses}`}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-[#858ba8]">{label}</p>
          <p className="mt-0.5 text-lg font-bold tabular-nums leading-tight text-[#e5e9f8]">
            {value !== undefined ? value.toLocaleString('de-DE') : '–'}
          </p>
          <p className="mt-0.5 truncate text-[0.65rem] leading-4 text-[#747c9d]">
            {description}
          </p>
        </div>
      </div>
  );
};

export default BackupsDetailPage;
