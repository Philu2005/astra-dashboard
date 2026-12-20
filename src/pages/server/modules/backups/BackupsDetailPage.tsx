import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, HardDrive, Clock, Hash, Info, Trash2, RotateCcw } from 'lucide-react';
import { backupsApi, type Backup, BackupsApiError } from '@/services/backups-api';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';

const BackupsDetailPage: React.FC = () => {
  const { guildId, code } = useParams<{ guildId: string; code: string }>();
  const navigate = useNavigate();

  const [backup, setBackup] = useState<Backup | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusInfo, setStatusInfo] = useState<{ status?: string; progress?: number; error?: string } | null>(null);

  const [actionLoading, setActionLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [restoreOpen, setRestoreOpen] = useState(false);

  const activeRef = useRef<{ guild?: string; code?: string }>({});

  const load = async (gid: string, c: string) => {
    setLoading(true);
    setError(null);
    try {
      const [detail, status] = await Promise.all([
        backupsApi.detail(gid, c),
        backupsApi.status(gid).catch(() => null),
      ]);
      if (activeRef.current.guild !== gid || activeRef.current.code !== c) return;
      setBackup(detail.backup);
      setStatusInfo(status);
    } catch (e) {
      if (activeRef.current.guild !== gid || activeRef.current.code !== c) return;
      const msg = e instanceof BackupsApiError ? e.message : 'Backup konnte nicht geladen werden.';
      setError(msg);
    } finally {
      if (activeRef.current.guild === gid && activeRef.current.code === c) setLoading(false);
    }
  };

  useEffect(() => {
    if (!guildId || !code) return;
    activeRef.current = { guild: guildId, code };
    void load(guildId, code);
  }, [guildId, code]);

  const handleDelete = async () => {
    if (!guildId || !code) return;
    setActionLoading(true);
    try {
      await backupsApi.remove(guildId, code);
      setDeleteOpen(false);
      navigate(`/servers/${guildId}/modules/backups/manage`, { replace: true });
    } catch (e) {
      const msg = e instanceof BackupsApiError ? e.message : 'Fehler beim Löschen.';
      setError(msg);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!guildId || !code) return;
    setActionLoading(true);
    try {
      await backupsApi.restore(guildId, code);
      setRestoreOpen(false);
      await load(guildId, code);
    } catch (e) {
      const msg = e instanceof BackupsApiError ? e.message : 'Fehler bei der Wiederherstellung.';
      setError(msg);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#7de3ff]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <AlertTriangle className="h-8 w-8 text-rose-400" />
        <p className="text-[#c1c7de] text-center max-w-md">{error}</p>
        {guildId && code && (
          <StyledButton variant="secondary" onClick={() => load(guildId, code)}>Erneut versuchen</StyledButton>
        )}
      </div>
    );
  }

  if (!backup) {
    return null;
  }

  const created = new Date(backup.created_at).toLocaleString('de-DE');

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading={backup.name || `Backup ${backup.code}`}
        description="Details und Aktionen für dieses Backup."
        backTo={`/servers/${guildId}/modules/backups/manage`}
        backLabel="Verwalten"
      />

      {statusInfo?.status === 'running' && (
        <SettingsCard header={<h3 className="text-[#dbe3ff] font-medium">Laufende Aufgabe</h3>}>
          <div className="flex items-center gap-3 rounded-xl border border-[#2d3246] bg-[#0e1120] p-3">
            <Loader2 className="h-4 w-4 animate-spin text-[#7de3ff] shrink-0" />
            <span className="text-[0.88rem] text-[#c1c7de]">
              Vorgang läuft{statusInfo?.progress !== undefined && ` (${statusInfo.progress}%)`}
            </span>
          </div>
          {statusInfo?.error && (
            <div className="mt-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[0.88rem] text-rose-300">
              {statusInfo.error}
            </div>
          )}
        </SettingsCard>
      )}

      <SettingsCard header={<h3 className="text-[#dbe3ff] font-medium">Informationen</h3>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-2.5 rounded-lg border border-[#2d3246] bg-[#0f1220]/70 px-3 py-2.5">
            <HardDrive className="h-4 w-4 text-[#7de3ff] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-[#8a90ad]">Name</p>
              <p className="truncate text-sm text-[#c1c7de]">{backup.name || '–'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-lg border border-[#2d3246] bg-[#0f1220]/70 px-3 py-2.5">
            <Hash className="h-4 w-4 text-[#7de3ff] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-[#8a90ad]">Code</p>
              <p className="truncate text-sm text-[#c1c7de]">{backup.code}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-lg border border-[#2d3246] bg-[#0f1220]/70 px-3 py-2.5">
            <Clock className="h-4 w-4 text-[#7de3ff] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-[#8a90ad]">Erstellt am</p>
              <p className="truncate text-sm text-[#c1c7de]">{created}</p>
            </div>
          </div>
          {backup.size !== undefined && (
            <div className="flex items-center gap-2.5 rounded-lg border border-[#2d3246] bg-[#0f1220]/70 px-3 py-2.5">
              <Info className="h-4 w-4 text-[#7de3ff] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-[#8a90ad]">Größe</p>
                <p className="truncate text-sm text-[#c1c7de]">{backup.size} Bytes</p>
              </div>
            </div>
          )}
          {backup.channels !== undefined && (
            <div className="flex items-center gap-2.5 rounded-lg border border-[#2d3246] bg-[#0f1220]/70 px-3 py-2.5">
              <Info className="h-4 w-4 text-[#7de3ff] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-[#8a90ad]">Kanäle</p>
                <p className="truncate text-sm text-[#c1c7de]">{backup.channels}</p>
              </div>
            </div>
          )}
          {backup.roles !== undefined && (
            <div className="flex items-center gap-2.5 rounded-lg border border-[#2d3246] bg-[#0f1220]/70 px-3 py-2.5">
              <Info className="h-4 w-4 text-[#7de3ff] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-[#8a90ad]">Rollen</p>
                <p className="truncate text-sm text-[#c1c7de]">{backup.roles}</p>
              </div>
            </div>
          )}
          {backup.status && (
            <div className="flex items-center gap-2.5 rounded-lg border border-[#2d3246] bg-[#0f1220]/70 px-3 py-2.5">
              <Info className="h-4 w-4 text-[#7de3ff] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-[#8a90ad]">Status</p>
                <p className="truncate text-sm text-[#c1c7de]">{backup.status}</p>
              </div>
            </div>
          )}
        </div>
      </SettingsCard>

      <SettingsCard header={<h3 className="text-[#dbe3ff] font-medium">Aktionen</h3>}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#dbe3ff]">Wiederherstellen oder Löschen</p>
            <p className="mt-1 text-xs leading-relaxed text-[#8b8fad]">Vorsicht: Löschen ist endgültig.</p>
          </div>

          <div className="flex gap-2">
            <StyledButton size="sm" variant="secondary" leftIcon={<RotateCcw />} onClick={() => setRestoreOpen(true)} disabled={actionLoading}>
              Wiederherstellen
            </StyledButton>
            <StyledButton size="sm" variant="danger" leftIcon={<Trash2 />} onClick={() => setDeleteOpen(true)} disabled={actionLoading}>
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
        description={`Möchtest du das Backup „${backup.name || backup.code}“ wiederherstellen?`}
        confirmLabel="Wiederherstellen"
        cancelLabel="Abbrechen"
        loading={actionLoading}
        onConfirm={() => void handleRestore()}
        onCancel={() => !actionLoading && setRestoreOpen(false)}
      />
    </div>
  );
};

export default BackupsDetailPage;
