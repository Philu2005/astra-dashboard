import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, Archive, Plus, Trash2, RotateCcw, Clock, HardDrive, Info } from 'lucide-react';
import { backupsApi, BackupsApiError, type Backup, type BackupJob } from '@/services/backups-api';
import { ModulePageLayout } from '@/components/module-ui/ModulePageLayout';
import { ModulePageHeader } from '@/components/module-ui/ModulePageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledInput } from '@/components/ui/StyledInput';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';

const BackupsPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [backups, setBackups] = useState<Backup[]>([]);
  const [jobs, setJobs] = useState<BackupJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Create
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [backupName, setBackupName] = useState('');

  // Dialogs
  const [deleteTarget, setDeleteTarget] = useState<Backup | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<Backup | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const activeGuildRef = useRef(guildId);

  const loadData = async (gid: string) => {
    setLoading(true);
    setError(null);
    try {
      const [bData, jData] = await Promise.all([
        backupsApi.list(gid),
        backupsApi.jobs(gid).catch(() => ({ success: true, jobs: [] as BackupJob[] })),
      ]);
      if (activeGuildRef.current !== gid) return;
      setBackups(bData.backups || []);
      setJobs(jData.jobs || []);
    } catch (err) {
      if (activeGuildRef.current !== gid) return;
      const msg = err instanceof BackupsApiError ? err.message : 'Backups konnten nicht geladen werden.';
      setError(msg);
    } finally {
      if (activeGuildRef.current === gid) setLoading(false);
    }
  };

  useEffect(() => {
    if (!guildId) return;
    activeGuildRef.current = guildId;
    loadData(guildId);
  }, [guildId]);

  const handleCreate = async () => {
    if (!guildId || creating) return;
    setCreating(true);
    setFeedback(null);
    try {
      await backupsApi.create(guildId, backupName.trim() || undefined);
      setShowCreate(false);
      setBackupName('');
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Backup wird erstellt…' });
    } catch (err) {
      const msg = err instanceof BackupsApiError ? err.message : 'Fehler beim Erstellen.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!guildId || !deleteTarget) return;
    setActionLoading(true);
    try {
      await backupsApi.remove(guildId, deleteTarget.id);
      setDeleteTarget(null);
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Backup gelöscht.' });
    } catch (err) {
      const msg = err instanceof BackupsApiError ? err.message : 'Fehler beim Löschen.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!guildId || !restoreTarget) return;
    setActionLoading(true);
    try {
      await backupsApi.restore(guildId, restoreTarget.id);
      setRestoreTarget(null);
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Wiederherstellung gestartet.' });
    } catch (err) {
      const msg = err instanceof BackupsApiError ? err.message : 'Fehler bei der Wiederherstellung.';
      setFeedback({ type: 'error', message: msg });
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
        <StyledButton variant="secondary" onClick={() => guildId && loadData(guildId)}>Erneut versuchen</StyledButton>
      </div>
    );
  }

  const runningJobs = jobs.filter(j => j.status === 'running');

  return (
    <ModulePageLayout>
      <ModulePageHeader
        icon={Archive}
        title="Backups"
        description="Erstelle und verwalte Server-Backups."
      />

      {feedback && (
        <div className={`rounded-xl border px-4 py-3 text-[0.88rem] mb-4 ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {feedback.message}
        </div>
      )}

      {/* Running Jobs */}
      {runningJobs.length > 0 && (
        <SettingsCard header={<h3 className="text-[#dbe3ff] font-medium">Laufende Aufgaben</h3>}>
          <div className="space-y-2">
            {runningJobs.map(j => (
              <div key={j.id} className="flex items-center gap-3 rounded-xl border border-[#2d3246] bg-[#0e1120] p-3">
                <Loader2 className="h-4 w-4 animate-spin text-[#7de3ff] shrink-0" />
                <span className="text-[0.88rem] text-[#c1c7de]">
                  {j.type === 'create' ? 'Backup wird erstellt' : 'Wiederherstellung läuft'}
                  {j.progress !== undefined && ` (${j.progress}%)`}
                </span>
              </div>
            ))}
          </div>
        </SettingsCard>
      )}

      {/* Create */}
      <div className="flex justify-end mb-4">
        <StyledButton onClick={() => setShowCreate(!showCreate)} leftIcon={<Plus className="h-4 w-4" />}>
          Neues Backup
        </StyledButton>
      </div>

      {showCreate && (
        <SettingsCard header={<h3 className="text-[#dbe3ff] font-medium">Backup erstellen</h3>}>
          <div className="space-y-4">
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Name (optional)</label>
              <StyledInput value={backupName} onChange={e => setBackupName(e.target.value)} placeholder="z.B. Vor dem Umbau" maxLength={100} />
            </div>
            <div className="flex justify-end gap-3">
              <StyledButton variant="secondary" onClick={() => setShowCreate(false)}>Abbrechen</StyledButton>
              <StyledButton
                onClick={handleCreate}
                disabled={creating}
                leftIcon={creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              >
                {creating ? 'Erstellen…' : 'Erstellen'}
              </StyledButton>
            </div>
          </div>
        </SettingsCard>
      )}

      {/* Backup List */}
      <SettingsCard header={<h3 className="text-[#dbe3ff] font-medium">Backups ({backups.length})</h3>}>
        {backups.length === 0 ? (
          <div className="text-center py-8">
            <Archive className="h-10 w-10 text-[#3d4260] mx-auto mb-3" />
            <p className="text-[#6b7194] text-[0.88rem]">Keine Backups vorhanden.</p>
            <p className="text-[#555a73] text-[0.78rem] mt-1">Erstelle ein Backup, um den aktuellen Serverzustand zu sichern.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {backups.map(b => (
              <div key={b.id} className="rounded-xl border border-[#2d3246] bg-[#0e1120] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <HardDrive className="h-4 w-4 text-[#7de3ff] shrink-0" />
                      <span className="text-white font-medium truncate">{b.name || `Backup ${b.id.slice(0, 8)}`}</span>
                      {b.status && (
                        <span className={`text-[0.7rem] px-2 py-0.5 rounded-full border ${b.status === 'completed' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : b.status === 'failed' ? 'border-rose-500/30 bg-rose-500/10 text-rose-300' : 'border-[#353c56] bg-[#1d2238] text-[#929bb8]'}`}>
                          {b.status}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-3 text-[0.78rem] text-[#6b7194]">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{new Date(b.created_at).toLocaleString('de-DE')}</span>
                      {b.channels !== undefined && <span className="flex items-center gap-1"><Info className="h-3.5 w-3.5" />{b.channels} Kanäle</span>}
                      {b.roles !== undefined && <span className="flex items-center gap-1"><Info className="h-3.5 w-3.5" />{b.roles} Rollen</span>}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <StyledButton size="sm" variant="secondary" onClick={() => setRestoreTarget(b)} leftIcon={<RotateCcw className="h-3.5 w-3.5" />}>
                      Wiederherstellen
                    </StyledButton>
                    <StyledButton size="sm" variant="danger" onClick={() => setDeleteTarget(b)} leftIcon={<Trash2 className="h-3.5 w-3.5" />}>
                      Löschen
                    </StyledButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SettingsCard>

      {/* Dialogs */}
      <AstraConfirmDialog
        open={!!deleteTarget}
        title="Backup löschen"
        description={`Möchtest du das Backup „${deleteTarget?.name || deleteTarget?.id.slice(0, 8)}" wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
        confirmLabel="Löschen"
        cancelLabel="Abbrechen"
        loading={actionLoading}
        onConfirm={handleDelete}
        onCancel={() => !actionLoading && setDeleteTarget(null)}
      />
      <AstraConfirmDialog
        open={!!restoreTarget}
        title="Backup wiederherstellen"
        description={`Möchtest du das Backup „${restoreTarget?.name || restoreTarget?.id.slice(0, 8)}" wirklich wiederherstellen? Aktuelle Servereinstellungen können überschrieben werden.`}
        confirmLabel="Wiederherstellen"
        cancelLabel="Abbrechen"
        loading={actionLoading}
        onConfirm={handleRestore}
        onCancel={() => !actionLoading && setRestoreTarget(null)}
      />
    </ModulePageLayout>
  );
};

export default BackupsPage;
