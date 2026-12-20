import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, Archive, Plus, Trash2, RotateCcw, Clock, HardDrive, Info, ChevronDown, ChevronUp, Hash, Download, Shield, FolderTree, FileText } from 'lucide-react';
import { backupsApi, BackupsApiError, type Backup, type FullBackupDataMeta, type BackupRoleEntry, type BackupCategoryEntry, type BackupChannelEntry } from '@/services/backups-api';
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
  const [detailMap, setDetailMap] = useState<Record<string, { loading: boolean; error: string | null; data: FullBackupDataMeta | null }>>({});
  // UI state: per-backup Vollansicht (zeigt alle Kategorien/Kanäle/Rollen statt gekürzter Vorschau)
  const [fullView, setFullView] = useState<Record<string, boolean>>({});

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
      const res = await backupsApi.detailFull(guildId, code);
      setDetailMap((prev) => ({ ...prev, [code]: { loading: false, error: null, data: res.data } }));
      // Standardmäßig in der Vorschau bleiben, bis Nutzer Vollansicht wählt
      setFullView((prev) => (prev[code] !== undefined ? prev : { ...prev, [code]: false }));
    } catch (e) {
      const msg = e instanceof BackupsApiError ? e.message : 'Details konnten nicht geladen werden.';
      setDetailMap((prev) => ({ ...prev, [code]: { loading: false, error: msg, data: null } }));
    }
  };

  const humanizeBytes = (n?: number) => {
    if (!n && n !== 0) return '–';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0; let val = n;
    while (val >= 1024 && i < units.length - 1) { val /= 1024; i++; }
    return `${val.toFixed(val < 10 && i > 0 ? 1 : 0)} ${units[i]}`;
  };

  const channelTypeLabel = (t?: number) => (t === 2 ? 'Voice' : t === 0 ? 'Text' : `Typ ${t ?? '-'}`);
  const isNSFW = (nsfw?: boolean) => nsfw ? <span className="ml-2 inline-flex items-center rounded-full border border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 text-[10px] text-rose-300">NSFW</span> : null;
  const topicText = (topic?: string | null) => topic ? <span className="block truncate text-[0.78rem] text-[#8b8fad]">{topic}</span> : null;
  const overwriteBadge = (count: number) => (
    <span className="ml-2 inline-flex items-center rounded-md border border-[#353c56] bg-[#1d2238] px-1.5 py-0.5 text-[10px] text-[#b8bfdd]">
      {count} Rechte-Eintr&auml;ge
    </span>
  );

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
                      <div className="space-y-3">
                        {/* Meta grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          <div className="flex items-center gap-2.5">
                            <Hash className="h-4 w-4 text-[#7de3ff]" />
                            <div className="min-w-0">
                              <p className="text-xs text-[#8a90ad]">Code</p>
                              <p className="truncate text-sm text-[#c1c7de]">{detailMap[b.code]?.data?.code}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <Clock className="h-4 w-4 text-[#7de3ff]" />
                            <div className="min-w-0">
                              <p className="text-xs text-[#8a90ad]">Erstellt</p>
                              <p className="truncate text-sm text-[#c1c7de]">{detailMap[b.code]?.data?.created_at ? new Date(detailMap[b.code]!.data!.created_at).toLocaleString('de-DE') : '–'}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <Info className="h-4 w-4 text-[#7de3ff]" />
                            <div className="min-w-0">
                              <p className="text-xs text-[#8a90ad]">Größe</p>
                              <p className="truncate text-sm text-[#c1c7de]">{humanizeBytes(detailMap[b.code]?.data?.size_bytes)}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <Shield className="h-4 w-4 text-[#7de3ff]" />
                            <div className="min-w-0">
                              <p className="text-xs text-[#8a90ad]">Version</p>
                              <p className="truncate text-sm text-[#c1c7de]">{detailMap[b.code]?.data?.version ?? '–'}</p>
                            </div>
                          </div>
                          {detailMap[b.code]?.data?.hash && (
                            <div className="flex items-center gap-2.5">
                              <FileText className="h-4 w-4 text-[#7de3ff]" />
                              <div className="min-w-0">
                                <p className="text-xs text-[#8a90ad]">Hash</p>
                                <p className="truncate text-sm text-[#c1c7de]">{detailMap[b.code]?.data?.hash?.slice(0, 16)}…</p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Includes chips */}
                        {detailMap[b.code]?.data?.includes_list && detailMap[b.code]!.data!.includes_list!.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {detailMap[b.code]!.data!.includes_list!.map((inc) => (
                              <span key={inc} className="text-[0.7rem] px-2 py-0.5 rounded-full border border-[#353c56] bg-[#1d2238] text-[#c1c7de]">{inc}</span>
                            ))}
                          </div>
                        )}

                        {/* Export links */}
                        {(detailMap[b.code]?.data?.export?.urls) && (
                          <div className="flex flex-wrap gap-2">
                            {(['zst','gz','json'] as const).map((fmt) => {
                              const url = detailMap[b.code]?.data?.export?.urls?.[fmt];
                              return (
                                <a
                                  key={fmt}
                                  href={url || (guildId ? backupsApi.getExportUrl(guildId, b.code, fmt) : '#')}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[0.78rem] px-2.5 py-1 rounded-md border border-[#2d3246] bg-[#13172a] text-[#c1c7de] hover:border-[#3a4161]"
                                >
                                  <Download className="h-3.5 w-3.5" /> Export {fmt.toUpperCase()}
                                </a>
                              );
                            })}
                          </div>
                        )}

                        {/* Payload Anzeige */}
                        {detailMap[b.code]?.data?.payload && (
                          <div className="space-y-3">
                            {/* Umschalter Vorschau/Vollansicht */}
                            <div className="flex items-center justify-between">
                              <div className="text-[0.8rem] text-[#8b8fad]">
                                Ansicht: {fullView[b.code] ? 'Vollständig' : 'Vorschau'}
                              </div>
                              <StyledButton
                                size="xs"
                                variant="secondary"
                                onClick={() => setFullView((prev) => ({ ...prev, [b.code]: !prev[b.code] }))}
                              >
                                {fullView[b.code] ? 'Vorschau zeigen' : 'Alle anzeigen'}
                              </StyledButton>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {/* Rollen */}
                              <div className="rounded-lg border border-[#2d3246] bg-[#0e1120] p-3">
                                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#8b8fad]">
                                  Rollen
                                  {detailMap[b.code]!.data!.payload!.roles?.length ? (
                                    <span className="ml-2 text-[0.72rem] font-normal text-[#8b8fad]">({detailMap[b.code]!.data!.payload!.roles!.length})</span>
                                  ) : null}
                                </p>
                                {detailMap[b.code]!.data!.payload!.roles && detailMap[b.code]!.data!.payload!.roles!.length > 0 ? (
                                  <ul className="space-y-1.5">
                                    {(fullView[b.code]
                                      ? detailMap[b.code]!.data!.payload!.roles!
                                      : detailMap[b.code]!.data!.payload!.roles!.slice(0, 10)
                                    ).map((r: BackupRoleEntry, idx: number) => (
                                      <li key={`${r.name}-${idx}`} className="flex items-center gap-2 text-sm text-[#c1c7de]">
                                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-astra-cyan" />
                                        <span className="truncate">{r.name}</span>
                                      </li>
                                    ))}
                                    {!fullView[b.code] && detailMap[b.code]!.data!.payload!.roles!.length > 10 && (
                                      <li className="text-xs text-[#8b8fad]">… und {detailMap[b.code]!.data!.payload!.roles!.length - 10} weitere</li>
                                    )}
                                  </ul>
                                ) : (
                                  <p className="text-xs text-[#8b8fad]">Keine Rollen im Backup.</p>
                                )}
                              </div>

                              {/* Kanalstruktur */}
                              <div className="rounded-lg border border-[#2d3246] bg-[#0e1120] p-3">
                                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#8b8fad]">
                                  Kanalstruktur
                                  {detailMap[b.code]!.data!.payload!.categories?.length ? (
                                    <span className="ml-2 text-[0.72rem] font-normal text-[#8b8fad]">({detailMap[b.code]!.data!.payload!.categories!.length} Kategorien)</span>
                                  ) : null}
                                </p>
                                {detailMap[b.code]!.data!.payload!.categories && detailMap[b.code]!.data!.payload!.categories!.length > 0 ? (
                                  <ul className="space-y-2">
                                    {(fullView[b.code]
                                      ? detailMap[b.code]!.data!.payload!.categories!
                                      : detailMap[b.code]!.data!.payload!.categories!.slice(0, 5)
                                    ).map((cat: BackupCategoryEntry, cidx: number) => (
                                      <li key={`${cat.name}-${cidx}`}> 
                                        <div className="flex items-center gap-2 text-sm text-[#c1c7de]">
                                          <FolderTree className="h-4 w-4 text-[#7de3ff]" />
                                          <span className="font-medium truncate">{cat.name}</span>
                                          {cat.channels?.length ? (
                                            <span className="ml-2 text-[0.72rem] text-[#8b8fad]">({cat.channels.length} Kanäle)</span>
                                          ) : null}
                                        </div>
                                        {cat.channels && cat.channels.length > 0 && (
                                          <ul className="mt-1 ml-6 space-y-1">
                                            {(fullView[b.code]
                                              ? cat.channels
                                              : cat.channels.slice(0, 10)
                                            ).map((ch: BackupChannelEntry, chIdx: number) => (
                                              <li key={`${cat.name}-ch-${chIdx}`} className="text-[0.85rem] text-[#aab1cf]">
                                                <div className="truncate">
                                                  <span className="text-[#7de3ff] mr-1">{channelTypeLabel(ch.type)}:</span> {ch.name}
                                                  {isNSFW(ch.nsfw)}
                                                  {ch.overwrites?.length ? overwriteBadge(ch.overwrites.length) : null}
                                                </div>
                                                {topicText(ch.topic || undefined)}
                                              </li>
                                            ))}
                                            {!fullView[b.code] && cat.channels.length > 10 && (
                                              <li className="text-xs text-[#8b8fad]">… und {cat.channels.length - 10} weitere Kanäle</li>
                                            )}
                                          </ul>
                                        )}
                                      </li>
                                    ))}
                                    {!fullView[b.code] && detailMap[b.code]!.data!.payload!.categories!.length > 5 && (
                                      <li className="text-xs text-[#8b8fad]">… und {detailMap[b.code]!.data!.payload!.categories!.length - 5} weitere Kategorien</li>
                                    )}
                                  </ul>
                                ) : (
                                  <p className="text-xs text-[#8b8fad]">Keine Kategorien im Backup.</p>
                                )}

                                {/* Ohne Kategorie */}
                                {detailMap[b.code]!.data!.payload!.uncategorized && detailMap[b.code]!.data!.payload!.uncategorized!.length > 0 && (
                                  <div className="mt-2">
                                    <p className="text-[0.75rem] text-[#8a90ad] mb-1">
                                      Ohne Kategorie <span className="ml-1 text-[0.72rem] text-[#8b8fad]">({detailMap[b.code]!.data!.payload!.uncategorized!.length})</span>
                                    </p>
                                    <ul className="ml-1 space-y-1">
                                      {(fullView[b.code]
                                        ? detailMap[b.code]!.data!.payload!.uncategorized!
                                        : detailMap[b.code]!.data!.payload!.uncategorized!.slice(0, 10)
                                      ).map((ch: BackupChannelEntry, i: number) => (
                                        <li key={`uncat-${i}`} className="text-[0.85rem] text-[#aab1cf]">
                                          <div className="truncate">
                                            <span className="text-[#7de3ff] mr-1">{channelTypeLabel(ch.type)}:</span> {ch.name}
                                            {isNSFW(ch.nsfw)}
                                            {ch.overwrites?.length ? overwriteBadge(ch.overwrites.length) : null}
                                          </div>
                                          {topicText(ch.topic || undefined)}
                                        </li>
                                      ))}
                                      {!fullView[b.code] && detailMap[b.code]!.data!.payload!.uncategorized!.length > 10 && (
                                        <li className="text-xs text-[#8b8fad]">… und {detailMap[b.code]!.data!.payload!.uncategorized!.length - 10} weitere Kanäle</li>
                                      )}
                                    </ul>
                                  </div>
                                )}
                              </div>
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
