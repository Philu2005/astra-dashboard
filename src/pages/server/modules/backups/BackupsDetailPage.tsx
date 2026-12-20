
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Loader2,
  AlertTriangle,
  HardDrive,
  Clock,
  Hash,
  Info,
  Trash2,
  RotateCcw,
  Archive,
  CheckCircle2,
  Activity,
  Database,
  RefreshCw,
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

  const formatSize = (size: number) => {
    if (size < 1024) return `${size} Bytes`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / 1024 / 1024).toFixed(1)} MB`;
  };

  if (loading) {
    return (
        <div className="space-y-4 pb-8">
          <SettingsPageHeader
              heading="Backup-Details"
              description="Informationen und Aktionen für eine gespeicherte Sicherung."
              backTo={`/servers/${guildId}/modules/backups/manage`}
              backLabel="Verwalten"
          />

          <SettingsCard>
            <div className="flex min-h-52 flex-col items-center justify-center gap-3">
              <Loader2 className="h-7 w-7 animate-spin text-astra-cyan" />
              <p className="text-sm text-[#8b8fad]">
                Backup-Details werden geladen …
              </p>
            </div>
          </SettingsCard>
        </div>
    );
  }

  if (error && !backup) {
    return (
        <div className="space-y-4 pb-8">
          <SettingsPageHeader
              heading="Backup-Details"
              description="Informationen und Aktionen für eine gespeicherte Sicherung."
              backTo={`/servers/${guildId}/modules/backups/manage`}
              backLabel="Verwalten"
          />

          <SettingsCard>
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/10 text-rose-400">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold text-[#dbe3ff]">
                  Backup konnte nicht geladen werden
                </p>
                <p className="mt-1 max-w-lg text-sm text-[#8b8fad]">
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
        <div className="space-y-4 pb-8">
          <SettingsPageHeader
              heading="Backup-Details"
              description="Informationen und Aktionen für eine gespeicherte Sicherung."
              backTo={`/servers/${guildId}/modules/backups/manage`}
              backLabel="Verwalten"
          />
          <SettingsCard>
            <div className="py-8 text-center text-sm text-[#8b8fad]">
              Dieses Backup konnte nicht gefunden werden.
            </div>
          </SettingsCard>
        </div>
    );
  }

  const created = new Date(backup.created_at).toLocaleString('de-DE');
  const running = statusInfo?.status === 'running';

  return (
      <div className="space-y-5 pb-8">
        <SettingsPageHeader
            heading={backup.name || `Backup ${backup.code}`}
            description="Details, Status und Aktionen für diese Sicherung."
            backTo={`/servers/${guildId}/modules/backups/manage`}
            backLabel="Verwalten"
        />

        {error && (
            <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/[0.06] px-4 py-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <p className="text-sm leading-relaxed text-rose-300">{error}</p>
            </div>
        )}

        {running && (
            <SettingsCard
                header={
                  <CardHeading
                      icon={<Activity className="h-4 w-4" />}
                      title="Laufender Vorgang"
                      description="Der Backup-Dienst meldet aktuell eine aktive Aufgabe."
                  />
                }
            >
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#dbe3ff]">
                      Vorgang läuft
                    </p>
                    <p className="mt-0.5 text-xs text-[#a39a83]">
                      {statusInfo?.progress !== undefined
                          ? `Fortschritt: ${statusInfo.progress}%`
                          : 'Der Vorgang wird derzeit ausgeführt.'}
                    </p>
                  </div>
                  {statusInfo?.progress !== undefined && (
                      <span className="text-sm font-semibold tabular-nums text-amber-300">
                  {statusInfo.progress}%
                </span>
                  )}
                </div>

                {statusInfo?.progress !== undefined && (
                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#292538]">
                      <div
                          className="h-full rounded-full bg-amber-400 transition-all"
                          style={{
                            width: `${Math.min(
                                100,
                                Math.max(0, statusInfo.progress),
                            )}%`,
                          }}
                      />
                    </div>
                )}

                {statusInfo?.error && (
                    <p className="mt-3 rounded-lg border border-rose-500/20 bg-rose-500/[0.06] px-3 py-2 text-xs text-rose-300">
                      {statusInfo.error}
                    </p>
                )}
              </div>
            </SettingsCard>
        )}

        <SettingsCard
            header={
              <CardHeading
                  icon={<Archive className="h-4 w-4" />}
                  title="Backup-Informationen"
                  description="Alle verfügbaren Angaben zu dieser Sicherung."
              />
            }
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <InfoItem
                icon={<HardDrive className="h-4 w-4" />}
                label="Name"
                value={backup.name || '–'}
            />
            <InfoItem
                icon={<Hash className="h-4 w-4" />}
                label="Backup-Code"
                value={backup.code}
                mono
            />
            <InfoItem
                icon={<Clock className="h-4 w-4" />}
                label="Erstellt am"
                value={created}
            />

            {backup.size !== undefined && (
                <InfoItem
                    icon={<Database className="h-4 w-4" />}
                    label="Dateigröße"
                    value={`${formatSize(backup.size)} (${backup.size.toLocaleString('de-DE')} Bytes)`}
                />
            )}

            {backup.channels !== undefined && (
                <InfoItem
                    icon={<Info className="h-4 w-4" />}
                    label="Kanäle"
                    value={String(backup.channels)}
                />
            )}

            {backup.roles !== undefined && (
                <InfoItem
                    icon={<Info className="h-4 w-4" />}
                    label="Rollen"
                    value={String(backup.roles)}
                />
            )}

            {backup.status && (
                <InfoItem
                    icon={<Activity className="h-4 w-4" />}
                    label="Backup-Status"
                    value={backup.status}
                />
            )}
          </div>
        </SettingsCard>

        <SettingsCard
            header={
              <CardHeading
                  icon={<SettingsIcon />}
                  title="Backup-Aktionen"
                  description="Stelle diese Sicherung wieder her oder entferne sie."
              />
            }
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#303650] bg-[#171b2d] text-[#9299b8]">
                <Archive className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#dbe3ff]">
                  {backup.name || `Backup ${backup.code}`}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#858ba8]">
                  Wähle aus, was mit dieser Sicherung passieren soll.
                  Das Löschen kann nicht rückgängig gemacht werden.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:shrink-0">
              <StyledButton
                  size="sm"
                  variant="secondary"
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                  onClick={() => setRestoreOpen(true)}
                  disabled={actionLoading || running}
              >
                Wiederherstellen
              </StyledButton>

              <StyledButton
                  size="sm"
                  variant="danger"
                  leftIcon={<Trash2 className="h-4 w-4" />}
                  onClick={() => setDeleteOpen(true)}
                  disabled={actionLoading}
              >
                Löschen
              </StyledButton>
            </div>
          </div>
        </SettingsCard>

        <AstraConfirmDialog
            open={deleteOpen}
            title="Backup löschen"
            description={`Möchtest du das Backup „${backup.name || backup.code}“ wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
            confirmLabel="Löschen"
            cancelLabel="Abbrechen"
            loading={actionLoading}
            onConfirm={() => void handleDelete()}
            onCancel={() => !actionLoading && setDeleteOpen(false)}
        />

        <AstraConfirmDialog
            open={restoreOpen}
            title="Backup wiederherstellen"
            description={`Möchtest du das Backup „${backup.name || backup.code}“ wirklich wiederherstellen? Dabei können bestehende Serverdaten verändert werden.`}
            confirmLabel="Wiederherstellen"
            cancelLabel="Abbrechen"
            loading={actionLoading}
            onConfirm={() => void handleRestore()}
            onCancel={() => !actionLoading && setRestoreOpen(false)}
        />
      </div>
  );
};

const CardHeading: React.FC<{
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

const InfoItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}> = ({ icon, label, value, mono = false }) => (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-[#2d3246] bg-[#0f1220]/60 p-3.5 transition-colors hover:border-[#3a4060]">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-astra-cyan/15 bg-astra-cyan/10 text-astra-cyan">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-[#858ba8]">{label}</p>
        <p
            className={`mt-1 break-words text-sm font-medium text-[#dbe3ff] ${
                mono ? 'font-mono' : ''
            }`}
        >
          {value}
        </p>
      </div>
    </div>
);

const SettingsIcon: React.FC = () => (
    <Info className="h-4 w-4" />
);

export default BackupsDetailPage;
