import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, Archive, Plus, Trash2, RotateCcw, Clock, HardDrive, Info, ChevronDown, ChevronUp, Hash } from 'lucide-react';
import { backupsApi, BackupsApiError, type Backup } from '@/services/backups-api';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';

const BackupsPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const navigate = useNavigate();
  const [backups, setBackups] = useState<Backup[]>([]);
  const [statusInfo, setStatusInfo] = useState<{ status?: string; progress?: number; error?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [detailMap, setDetailMap] = useState<Record<string, { loading: boolean; error: string | null; data: Backup | null }>>({});

  // Create
  const [creating, setCreating] = useState(false);

  // Dialogs
  const [deleteTarget, setDeleteTarget] = useState<Backup | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<Backup | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const activeGuildRef = useRef(guildId);

  const loadData = async (gid: string) => {
    setLoading(true);
    setError(null);
    try {
      const [bData, sData] = await Promise.all([
        backupsApi.list(gid),
        backupsApi.status(gid).catch(() => null),
      ]);
      if (activeGuildRef.current !== gid) return;
      setBackups(bData.backups || []);
      setStatusInfo(sData);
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
      await backupsApi.create(guildId);
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Backup wird erstellt\u2026' });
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
      await backupsApi.remove(guildId, deleteTarget.code);
      setDeleteTarget(null);
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Backup gel\u00f6scht.' });
    } catch (err) {
      const msg = err instanceof BackupsApiError ? err.message : 'Fehler beim L\u00f6schen.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!guildId || !restoreTarget) return;
    setActionLoading(true);
    try {
      await backupsApi.restore(guildId, restoreTarget.code);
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

  const toggleExpand = async (code: string) => {
    if (!guildId) return;
    setExpandedCode(prev => (prev === code ? null : code));
    // If expanding and we do not have details, fetch them
    setDetailMap((prev) => prev[code] ? prev : { ...prev, [code]: { loading: true, error: null, data: null } });
    try {
      const res = await backupsApi.detail(guildId, code);
      setDetailMap((prev) => ({ ...prev, [code]: { loading: false, error: null, data: res.backup } }));
    } catch (e) {
      const msg = e instanceof BackupsApiError ? e.message : 'Details konnten nicht geladen werden.';
      setDetailMap((prev) => ({ ...prev, [code]: { loading: false, error: msg, data: null } }));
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

  const isRunning = statusInfo?.status === 'running';

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Backups"
        description="Erstelle und verwalte Server-Backups."
        backTo={`/servers/${guildId}/modules/backups`}
        backLabel="Übersicht"
      />

      {feedback && (
        <div className={`rounded-xl border px-4 py-3 text-[0.88rem] mb-4 ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {feedback.message}
        </div>
      )}

      {/* Running Status */}
      {isRunning && (
        <SettingsCard header={<h3 className="text-[#dbe3ff] font-medium">Laufende Aufgabe</h3>}>
          <div className="flex items-center gap-3 rounded-xl border border-[#2d3246] bg-[#0e1120] p-3">
            <Loader2 className="h-4 w-4 animate-spin text-[#7de3ff] shrink-0" />
            <span className="text-[0.88rem] text-[#c1c7de]">
              Backup-Vorgang l&auml;uft{statusInfo?.progress !== undefined && ` (${statusInfo.progress}%)`}
            </span>
          </div>
          {statusInfo?.error && (
            <div className="mt-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[0.88rem] text-rose-300">
              {statusInfo.error}
            </div>
          )}
        </SettingsCard>
      )}

      {/* Create */}
      <div className="flex justify-end mb-4">
        <StyledButton onClick={handleCreate} disabled={creating} leftIcon={creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}>
          {creating ? 'Erstellen\u2026' : 'Neues Backup'}
        </StyledButton>
      </div>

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
              <div
                key={b.code}
                className="rounded-xl border border-[#2d3246] bg-[#0e1120] p-4 hover:border-[#3a4161] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      className="w-full text-left flex items-center gap-2 mb-1 cursor-pointer group"
                      onClick={() => void toggleExpand(b.code)}
                    >
                      <HardDrive className="h-4 w-4 text-[#7de3ff] shrink-0" />
                      <span className="text-white font-medium truncate group-hover:text-[#cfd6ff]">
                        {b.name || `Backup ${b.code}`}
                      </span>
                      {b.status && (
                        <span className={`text-[0.7rem] px-2 py-0.5 rounded-full border ${b.status === 'completed' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : b.status === 'failed' ? 'border-rose-500/30 bg-rose-500/10 text-rose-300' : 'border-[#353c56] bg-[#1d2238] text-[#929bb8]'}`}>
                          {b.status}
                        </span>
                      )}
                      <span className="ml-auto shrink-0 text-[#7b82a8] group-hover:text-[#c1c7de]">
                        {expandedCode === b.code ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </span>
                    </button>
                    <div className="flex flex-wrap gap-3 text-[0.78rem] text-[#6b7194]">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{new Date(b.created_at).toLocaleString('de-DE')}</span>
                      {b.channels !== undefined && <span className="flex items-center gap-1"><Info className="h-3.5 w-3.5" />{b.channels} Kan&auml;le</span>}
                      {b.roles !== undefined && <span className="flex items-center gap-1"><Info className="h-3.5 w-3.5" />{b.roles} Rollen</span>}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <StyledButton size="sm" variant="secondary" onClick={() => setRestoreTarget(b)} leftIcon={<RotateCcw className="h-3.5 w-3.5" />}>
                      Wiederherstellen
                    </StyledButton>
                    <StyledButton size="sm" variant="danger" onClick={() => setDeleteTarget(b)} leftIcon={<Trash2 className="h-3.5 w-3.5" />}>
                      L&ouml;schen
                    </StyledButton>
                  </div>
                </div>

                {/* Expandable detail */}
                {expandedCode === b.code && (
                  <div className="mt-3 rounded-lg border border-[#2d3246] bg-[#0f1220]/70 p-3">
                    {detailMap[b.code]?.loading ? (
                      <div className="flex items-center gap-2 text-[#9aa3c7] text-sm">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Lädt Details…
                      </div>
                    ) : detailMap[b.code]?.error ? (
                      <div className="flex items-center gap-2 text-rose-300 text-sm">
                        <AlertTriangle className="h-4 w-4" />
                        {detailMap[b.code]?.error}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex items-center gap-2.5">
                          <Hash className="h-4 w-4 text-[#7de3ff]" />
                          <div className="min-w-0">
                            <p className="text-xs text-[#8a90ad]">Code</p>
                            <p className="truncate text-sm text-[#c1c7de]">{detailMap[b.code]?.data?.code}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <Info className="h-4 w-4 text-[#7de3ff]" />
                          <div className="min-w-0">
                            <p className="text-xs text-[#8a90ad]">Größe</p>
                            <p className="truncate text-sm text-[#c1c7de]">{detailMap[b.code]?.data?.size ?? '–'} Bytes</p>
                          </div>
                        </div>
                        {detailMap[b.code]?.data?.channels !== undefined && (
                          <div className="flex items-center gap-2.5">
                            <Info className="h-4 w-4 text-[#7de3ff]" />
                            <div className="min-w-0">
                              <p className="text-xs text-[#8a90ad]">Kanäle</p>
                              <p className="truncate text-sm text-[#c1c7de]">{detailMap[b.code]?.data?.channels}</p>
                            </div>
                          </div>
                        )}
                        {detailMap[b.code]?.data?.roles !== undefined && (
                          <div className="flex items-center gap-2.5">
                            <Info className="h-4 w-4 text-[#7de3ff]" />
                            <div className="min-w-0">
                              <p className="text-xs text-[#8a90ad]">Rollen</p>
                              <p className="truncate text-sm text-[#c1c7de]">{detailMap[b.code]?.data?.roles}</p>
                            </div>
                          </div>
                        )}
                        {detailMap[b.code]?.data?.status && (
                          <div className="flex items-center gap-2.5">
                            <Info className="h-4 w-4 text-[#7de3ff]" />
                            <div className="min-w-0">
                              <p className="text-xs text-[#8a90ad]">Status</p>
                              <p className="truncate text-sm text-[#c1c7de]">{detailMap[b.code]?.data?.status}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </SettingsCard>

      {/* Dialogs */}
      <AstraConfirmDialog
        open={!!deleteTarget}
        title="Backup l&ouml;schen"
        description={`M\u00f6chtest du das Backup \u201e${deleteTarget?.name || deleteTarget?.code}\u201c wirklich l\u00f6schen? Diese Aktion kann nicht r\u00fcckg\u00e4ngig gemacht werden.`}
        confirmLabel="L&ouml;schen"
        cancelLabel="Abbrechen"
        loading={actionLoading}
        onConfirm={handleDelete}
        onCancel={() => !actionLoading && setDeleteTarget(null)}
      />
      <AstraConfirmDialog
        open={!!restoreTarget}
        title="Backup wiederherstellen"
        description={`M\u00f6chtest du das Backup \u201e${restoreTarget?.name || restoreTarget?.code}\u201c wirklich wiederherstellen? Aktuelle Servereinstellungen k\u00f6nnen \u00fcberschrieben werden.`}
        confirmLabel="Wiederherstellen"
        cancelLabel="Abbrechen"
        loading={actionLoading}
        onConfirm={handleRestore}
        onCancel={() => !actionLoading && setRestoreTarget(null)}
      />
    </div>
  );
};

export default BackupsPage;
