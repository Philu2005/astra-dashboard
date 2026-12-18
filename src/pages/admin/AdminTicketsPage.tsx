import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StaticInfoPage } from '@/pages/StaticInfoPage';
import { useAuth } from '@/contexts/AuthContext';
import { supportApi } from '@/services/support-api';
import type { TicketCounters, TicketDetail, TicketStatus, TicketSummary, TicketPriority, UserHistoryItem, UserInfo } from '@/types/support';
import { SUPPORT_CATEGORIES, STATUS_LABELS, PRIORITY_LABELS } from '@/types/support';
import { cn } from '@/lib/utils';
import { CharCounter } from '@/components/support/CharCounter';
import { AstraSelectMenu } from '@/components/ui/AstraSelectMenu';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import { MessageList } from '@/components/support/MessageList';
import { ArrowLeft, Ticket } from 'lucide-react';
import { useTicketMessagesPolling } from '@/hooks/useTicketMessagesPolling';

const ADMIN_ID = '789555434201677824';

// Polling-Intervall für Ticketliste und Counter
const LIST_POLL_INTERVAL = 8000;

export const AdminTicketsPage: React.FC = () => {
  const { authenticated, loading, user } = useAuth();
  const isAdmin = authenticated && user?.id === ADMIN_ID;

  const [counters, setCounters] = useState<TicketCounters | null>(null);
  const [tickets, setTickets] = useState<TicketSummary[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [status, setStatus] = useState<TicketStatus | ''>('');
  const [category, setCategory] = useState<string>('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<TicketSummary | null>(null);
  const [detail, setDetail] = useState<TicketDetail | null>(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [justSent, setJustSent] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | ''>('');
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [userHistory, setUserHistory] = useState<UserHistoryItem[] | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Refs für Polling-Cleanup
  const listPollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoadingList(true);
      const [c, list] = await Promise.all([
        supportApi.counters(),
        supportApi.listAll({ status: status || undefined, category: category || undefined, priority: priorityFilter || undefined, search: search?.replace(/^#/, '').trim() || undefined, exclude_status: (!status) ? 'resolved' : undefined, limit: 100 }),
      ]);
      setCounters(c);
      setTickets(list);
      setError(null);
    } catch (e: any) {
      if (!silent) setError(e.message || 'Tickets konnten nicht geladen werden');
    } finally {
      if (!silent) setLoadingList(false);
    }
  }, [status, category, priorityFilter, search]);

  // Initiales Laden + Polling der Ticketliste
  useEffect(() => {
    if (!isAdmin) return;
    load();
    listPollRef.current = setInterval(() => load(true), LIST_POLL_INTERVAL);
    return () => {
      if (listPollRef.current) clearInterval(listPollRef.current);
    };
  }, [isAdmin, load]);

  useEffect(() => {
    if (!selected) { setDetail(null); return; }
    let mounted = true;
    supportApi.getTicket(selected.id)
        .then((d) => { if (mounted) setDetail(d); })
        .catch(() => { if (mounted) setDetail(null); });
    setUserInfo(null);
    setUserHistory(null);
    supportApi.getUserInfoForTicket(selected.id).then((info) => { if (mounted) setUserInfo(info); }).catch(() => {});
    supportApi.getUserHistoryForTicket(selected.id).then((hist) => { if (mounted) setUserHistory(hist); }).catch(() => {});
    return () => { mounted = false };
  }, [selected]);

  // Polling neuer Nachrichten für ausgewähltes Ticket
  useTicketMessagesPolling(detail?.id ?? null, {
    intervalMs: 4000,
    onUpdate: (updated) => {
      setDetail(updated);
      // Ticketliste synchron halten
      setTickets((prev) => prev.map((t) => (t.id === updated.id ? { ...t, status: updated.status, updated_at: updated.updated_at } : t)));
    },
    getCurrentMessages: () => detail?.messages ?? [],
  });

  const handleApplyFilters = (e: React.FormEvent) => { e.preventDefault(); load(); };

  const handleSetStatus = async (ticketId: number, newStatus: TicketStatus) => {
    try {
      const updated = await supportApi.setStatus(ticketId, newStatus);
      setDetail(updated);
      if (updated.status === 'resolved' && !status) {
        // Remove resolved ticket from active list when no specific status filter is set
        setTickets((prev) => prev.filter((t) => t.id !== ticketId));
        setSelected(null);
        setDetail(null);
      } else {
        setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status: updated.status, updated_at: updated.updated_at } : t)));
      }
      setCounters(await supportApi.counters());
    } catch (e: any) {
      setError(e.message || 'Status konnte nicht gesetzt werden');
    }
  };

  const handleSetPriority = async (ticketId: number, newPriority: TicketPriority) => {
    try {
      const updated = await supportApi.setPriority(ticketId, newPriority);
      setDetail(updated);
      setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, priority: updated.priority, updated_at: updated.updated_at } : t)));
    } catch (e: any) {
      setError(e.message || 'Priorität konnte nicht gesetzt werden');
    }
  };

  const confirmDelete = async () => {
    if (!detail) return;
    setDeleteError(null);
    try {
      setDeleting(true);
      await supportApi.deleteTicket(detail.id);
      setTickets((prev) => prev.filter((t) => t.id !== detail.id));
      setDetail(null);
      setSelected(null);
      setCounters(await supportApi.counters());
      setDeleteDialogOpen(false);
    } catch (e: any) {
      setDeleteError(e.message || 'Ticket konnte nicht gelöscht werden');
    } finally {
      setDeleting(false);
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail || !reply.trim()) return;
    try {
      setSending(true);
      const updated = await supportApi.reply(detail.id, { message: reply });
      setDetail(updated);
      setReply('');
      setJustSent(true);
      setTickets((prev) => prev.map((t) => (t.id === updated.id ? { ...t, updated_at: updated.updated_at } : t)));
    } catch (e: any) {
      setError(e.message || 'Antwort konnte nicht gesendet werden');
    } finally {
      setSending(false);
    }
  };

  if ((!authenticated && !loading) || (!isAdmin && !loading)) {
    return <StaticInfoPage title="Kein Zugriff" description="Diese Seite ist nur für den Administrator verfügbar." showHomeActions />
  }

  return (
      <>
        <div className={cn(
            "mx-auto w-full max-w-[1800px] px-3 sm:px-5 lg:px-6 xl:px-8 2xl:px-10 pt-4 sm:pt-6 pb-8 lg:pb-6 grid grid-cols-1 gap-4 sm:gap-6 min-w-0",
            selected
                ? "2xl:h-[calc(100dvh-10.5rem)] 2xl:min-h-0 2xl:overflow-hidden 2xl:grid-cols-[minmax(260px,0.9fr)_minmax(280px,1fr)_minmax(420px,1.5fr)]"
                : "xl:grid-cols-[minmax(240px,0.85fr)_minmax(0,1.5fr)] 2xl:h-[calc(100dvh-10.5rem)] 2xl:min-h-0 2xl:overflow-hidden 2xl:grid-cols-[minmax(280px,0.9fr)_minmax(280px,1fr)_minmax(380px,1.5fr)]"
        )}>
          {/* Linke Spalte: Kennzahlen + Filter */}
          <div className={cn('space-y-4 min-w-0 2xl:h-full 2xl:min-h-0 2xl:overflow-y-auto 2xl:overscroll-contain 2xl:pr-2', selected && 'hidden 2xl:block')}>
            <div className="rounded-2xl border border-[#2a2f45] bg-[#131625] p-4 shadow-[0_0_0_1px_rgba(104,97,225,0.08),0_30px_60px_-20px_rgba(0,0,0,0.45)]">
              <h2 className="text-white font-semibold mb-2">Übersicht</h2>
              {counters ? (
                  <div className="grid grid-cols-2 gap-2 text-[0.9rem]">
                    <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-2.5 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.06)]"><div className="text-[#8a90ad] text-sm whitespace-nowrap">Gesamt</div><div className="text-white text-xl font-bold">{counters.total}</div></div>
                    <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-2.5 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.06)]"><div className="text-[#8a90ad] text-sm whitespace-nowrap">Offen</div><div className="text-white text-xl font-bold">{counters.open}</div></div>
                    <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-2.5 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.06)]"><div className="text-[#8a90ad] text-xs sm:text-sm whitespace-nowrap">In Bearbeitung</div><div className="text-white text-xl font-bold">{counters.in_progress}</div></div>
                    <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-2.5 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.06)]"><div className="text-[#8a90ad] text-sm whitespace-nowrap">Gelöst</div><div className="text-white text-xl font-bold">{counters.resolved}</div></div>
                  </div>
              ) : error ? (
                  <div className="text-red-400 text-[0.9rem]">{error}</div>
              ) : loadingList ? (
                  <div className="text-[#8a90ad]">Laden…</div>
              ) : (
                  <div className="text-[#8a90ad]">Keine Daten verfügbar.</div>
              )}
            </div>

            <form onSubmit={handleApplyFilters} className="rounded-2xl border border-[#2a2f45] bg-[#131625] p-4 space-y-2.5 shadow-[0_0_0_1px_rgba(104,97,225,0.08),0_30px_60px_-20px_rgba(0,0,0,0.45)]">
              <h2 className="text-white font-semibold">Filter</h2>
              <div>
                <label className="block text-[0.82rem] text-[#8a90ad] mb-1">Suche</label>
                <input value={search} onChange={(e) => setSearch(e.target.value)} className="w-full h-10 rounded-lg bg-[#0f1220] border border-[#2a2f45] px-3 text-white placeholder:text-[#596189] focus:outline-none focus:border-astra-purple/40" placeholder="Ticketnummer, Nutzer, Betreff" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 min-w-0">
                  <label className="block text-[0.82rem] text-[#8a90ad] mb-1">Status</label>
                  <AstraSelectMenu
                      className="w-full"
                      value={status}
                      onChange={(v) => setStatus(v as TicketStatus | '')}
                      items={[
                        { value: '', label: 'Auswählen' },
                        { value: 'open', label: 'Offen' },
                        { value: 'in_progress', label: 'Wird bearbeitet' },
                        { value: 'resolved', label: 'Gelöst' },
                      ]}
                      aria-label="Status filtern"
                  />
                </div>
                <div>
                  <label className="block text-[0.82rem] text-[#8a90ad] mb-1">Kategorie</label>
                  <AstraSelectMenu
                      className="w-full"
                      value={category}
                      onChange={(v) => setCategory(v)}
                      items={[{ value: '', label: 'Alle' }, ...SUPPORT_CATEGORIES.map((c) => ({ value: c, label: c }))]}
                      aria-label="Kategorie filtern"
                  />
                </div>
                <div>
                  <label className="block text-[0.82rem] text-[#8a90ad] mb-1">Priorität</label>
                  <AstraSelectMenu
                      className="w-full"
                      value={priorityFilter}
                      onChange={(v) => setPriorityFilter(v as TicketPriority | '')}
                      items={[
                        { value: '', label: 'Alle' },
                        { value: 'low', label: 'Niedrig' },
                        { value: 'normal', label: 'Normal' },
                        { value: 'high', label: 'Hoch' },
                        { value: 'critical', label: 'Kritisch' },
                      ]}
                      aria-label="Priorität filtern"
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 pt-1">
                <button className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border px-4 py-2 font-semibold transition-all duration-200 bg-[linear-gradient(138deg,#6460e6_0%,#4b46c8_58%,#3e3aa2_100%)] border-[#6861e1] text-white hover:translate-y-[-1px]">Anwenden</button>
                <button type="button" onClick={() => { setSearch(''); setStatus(''); setCategory(''); setPriorityFilter(''); }} className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border px-4 py-2 font-semibold transition-all duration-200 bg-[#171a2b] border-[#2a2f45] text-[#d6dbf0]">Zurücksetzen</button>
              </div>
            </form>
          </div>

          {/* Mittlere Spalte: Liste */}
          <div className={cn('2xl:h-full 2xl:min-h-0 flex flex-col min-w-0 overflow-hidden', selected && 'hidden 2xl:flex')}>
            <div className="rounded-2xl border border-[#2a2f45] bg-[#131625] shadow-[0_0_0_1px_rgba(104,97,225,0.08),0_30px_60px_-20px_rgba(0,0,0,0.45)] flex flex-col min-w-0 2xl:h-full 2xl:min-h-0 2xl:overflow-hidden">
              <div className="px-4 sm:px-5 py-4 border-b border-[#212131] flex flex-wrap items-center justify-between gap-2 bg-[linear-gradient(180deg,rgba(75,70,200,0.08)_0%,rgba(75,70,200,0)_100%)] shrink-0">
                <h2 className="text-white font-semibold">Tickets</h2>
                {loadingList && <span className="text-[0.8rem] text-[#8a90ad]">Laden…</span>}
              </div>
              <div className="p-3 space-y-2 flex-1 min-h-0 overflow-y-auto scrollbar-hide min-w-0">
                {tickets.map((t) => (
                    <button key={t.id} onClick={() => setSelected(t)} className={cn('w-full text-left p-3 rounded-xl border transition-colors', selected?.id === t.id ? 'border-astra-purple/40 bg-astra-purple/10 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.08)]' : 'border-[#2a2f45] bg-[#131625] hover:bg-[#171a2b] hover:border-astra-purple/40 hover:shadow-[0_0_0_1px_rgba(125,227,255,0.06)]')}>
                      <div className="flex flex-wrap items-start sm:items-center justify-between gap-2 sm:gap-3">
                        <div className="min-w-0">
                          <p className="text-[#d6dbf0] font-medium truncate">{t.subject}</p>
                          <p className="text-[#9ca2bd] text-[0.78rem] truncate">{t.user_name} • {t.category}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span className={cn('px-2 py-1 rounded-md text-[0.72rem] border',
                          t.status === 'open' && 'border-[#35406a] bg-[#171e33] text-[#a5c0ff]',
                          t.status === 'in_progress' && 'border-[#5b4cc8]/40 bg-astra-purple/10 text-[#c4b5fd]',
                          t.status === 'resolved' && 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
                      )}>{STATUS_LABELS[t.status] ?? t.status}</span>
                          <span className={cn('px-2 py-1 rounded-md text-[0.72rem] border',
                              t.priority === 'low' && 'border-[#2f3a55] bg-[#0f162a] text-[#8aa2ff]',
                              t.priority === 'normal' && 'border-[#2a2f45] bg-[#131625] text-[#cdd2ea]',
                              t.priority === 'high' && 'border-amber-500/30 bg-amber-500/10 text-amber-400',
                              t.priority === 'critical' && 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                          )}>{PRIORITY_LABELS[t.priority] ?? t.priority}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#8a90ad] text-[0.72rem] mt-1.5">
                        <span>#{t.ticket_number}</span>
                        <span>•</span>
                        <span>Aktualisiert {new Date(t.updated_at).toLocaleString('de-DE')}</span>
                      </div>
                    </button>
                ))}
                {tickets.length === 0 && (
                    <div className="text-center text-[#9ca2bd] py-6">Keine Tickets gefunden.</div>
                )}
              </div>
            </div>
          </div>

          {/* Rechte Spalte: Detail/Antwort/Status */}
          <div className={cn('2xl:h-full 2xl:min-h-0 flex flex-col min-w-0 overflow-hidden', !selected && 'hidden 2xl:flex')}>
            <div className="rounded-2xl border border-[#2a2f45] bg-[#131625] flex flex-col min-w-0 min-h-[min(68dvh,760px)] xl:h-full xl:min-h-0 xl:overflow-hidden shadow-[0_0_0_1px_rgba(104,97,225,0.08),0_30px_60px_-20px_rgba(0,0,0,0.45)]">
              {!selected ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                    <Ticket className="h-10 w-10 text-[#3a3f5c] mb-4" />
                    <h3 className="text-[#d6dbf0] font-semibold text-[1.05rem] mb-2">Wähle ein Ticket aus</h3>
                    <p className="text-[#6b7194] text-[0.85rem] max-w-[280px] leading-relaxed">Klicke auf ein Ticket in der Liste, um die Details und den Nachrichtenverlauf anzuzeigen.</p>
                  </div>
              ) : (
                  <>
                    <div className="px-4 sm:px-5 py-4 border-b border-[#212131] bg-[linear-gradient(180deg,rgba(75,70,200,0.08)_0%,rgba(75,70,200,0)_100%)] shrink-0 space-y-3">
                      <button
                          onClick={() => { setSelected(null); setDetail(null); }}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#1e2235] bg-transparent px-4 py-2 text-[0.85rem] font-medium text-[#9ca2bd] transition-all duration-200 hover:border-[#4b46c8]/30 hover:bg-[#4b46c8]/8 hover:text-[#c4b5fd] active:scale-[0.97]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Zurück zur Übersicht
                      </button>
                      <h2 className="text-white font-semibold">Details</h2>
                    </div>
                    {!detail ? (
                        <div className="p-5 text-[#8a90ad]">Laden…</div>
                    ) : (
                        <div className="flex flex-col flex-1 min-h-0 min-w-0 overflow-hidden">
                          <div className="p-3 sm:p-4 space-y-3 shrink min-h-0 min-w-0 xl:max-h-[42%] xl:overflow-y-auto xl:overscroll-contain scrollbar-hide">
                            <div className="flex items-center justify-between gap-4 flex-wrap md:flex-nowrap">
                              <div className="min-w-0">
                                <p className="text-white font-semibold truncate">{detail.subject}</p>
                                <p className="text-[#9ca2bd] text-[0.85rem] truncate">#{detail.ticket_number} • {detail.user_name} • {detail.category}</p>
                              </div>
                              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                                <AstraSelectMenu
                                    value={detail.priority}
                                    onChange={(v) => handleSetPriority(detail.id, v as TicketPriority)}
                                    items={[
                                      { value: 'low', label: 'Niedrig' },
                                      { value: 'normal', label: 'Normal' },
                                      { value: 'high', label: 'Hoch' },
                                      { value: 'critical', label: 'Kritisch' },
                                    ]}
                                    aria-label="Priorität setzen"
                                    className="h-9 w-full sm:w-auto"
                                />
                                <AstraSelectMenu
                                    value={detail.status}
                                    onChange={(v) => handleSetStatus(detail.id, v as TicketStatus)}
                                    items={[
                                      { value: 'open', label: 'Offen' },
                                      { value: 'in_progress', label: 'In Bearbeitung' },
                                      { value: 'resolved', label: 'Gelöst' },
                                    ]}
                                    aria-label="Status setzen"
                                    className="h-9 w-full sm:w-auto"
                                />
                                <button onClick={() => { setDeleteError(null); setDeleteDialogOpen(true); }} disabled={deleting} className={cn('h-9 px-3 rounded-lg border text-[0.9rem] w-full sm:w-auto', deleting ? 'bg-[#171a2b] border-[#2a2f45] text-[#8a90ad]' : 'bg-rose-500/10 border-rose-500/40 text-rose-300 hover:translate-y-[-1px]')}>{deleting ? 'Lösche…' : 'Löschen'}</button>
                              </div>
                            </div>

                            {/* Nutzerinfo */}
                            <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-2.5 min-w-0 overflow-hidden">
                              <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                                <div className="text-[#8a90ad] text-[0.85rem]">Nutzerprofil</div>
                                {userInfo ? <div className="max-w-full break-all text-[0.75rem] text-[#9ca2bd]">ID {userInfo.user_id}</div> : <div className="text-[0.8rem] text-[#8a90ad]">Laden…</div>}
                              </div>
                              {userInfo && (
                                  <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[0.85rem]">
                                    <div className="col-span-2 flex items-center gap-3">
                                      {userInfo.avatar_url ? (
                                          <img src={userInfo.avatar_url} alt="Avatar" className="w-10 h-10 rounded-full border border-[#2a2f45]" />
                                      ) : (
                                          <div className="w-10 h-10 rounded-full border border-[#2a2f45] bg-[#131625]" />
                                      )}
                                      <div className="min-w-0">
                                        <div className="text-white font-medium truncate">{userInfo.display_name || userInfo.username || 'Unbekannt'}</div>
                                        <div className="text-[#8a90ad] text-[0.8rem] truncate">{userInfo.username || '—'}</div>
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-[#8a90ad] text-[0.8rem]">Tickets gesamt</div>
                                      <div className="text-white">{userInfo.total_tickets}</div>
                                    </div>
                                    <div>
                                      <div className="text-[#8a90ad] text-[0.8rem]">Offen</div>
                                      <div className="text-white">{userInfo.open_tickets}</div>
                                    </div>
                                    <div>
                                      <div className="text-[#8a90ad] text-[0.8rem]">In Bearbeitung</div>
                                      <div className="text-white">{userInfo.in_progress_tickets}</div>
                                    </div>
                                    <div>
                                      <div className="text-[#8a90ad] text-[0.8rem]">Gelöst</div>
                                      <div className="text-white">{userInfo.resolved_tickets}</div>
                                    </div>
                                    <div className="col-span-2">
                                      <div className="text-[#8a90ad] text-[0.8rem]">Letzte Aktivität</div>
                                      <div className="text-white break-words">{userInfo.last_support_activity ? new Date(userInfo.last_support_activity).toLocaleString('de-DE') : '—'}</div>
                                    </div>
                                  </div>
                              )}
                            </div>

                            {/* Nutzerhistorie */}
                            <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-2.5 min-w-0 overflow-hidden">
                              <div className="text-[#8a90ad] text-[0.85rem] mb-2">Weitere Tickets des Nutzers</div>
                              <div className="space-y-1 max-h-24 overflow-y-auto overflow-x-hidden overscroll-contain pr-1 min-w-0">
                                {!userHistory ? (
                                    <div className="text-[#8a90ad] text-[0.9rem]">Laden…</div>
                                ) : userHistory.length === 0 ? (
                                    <div className="text-[#9ca2bd] text-[0.9rem]">Keine weiteren Tickets.</div>
                                ) : (
                                    userHistory.map((h) => (
                                        <button key={h.id} onClick={() => setSelected({ ...selected!, id: h.id, ticket_number: h.ticket_number, user_id: selected!.user_id, user_name: selected!.user_name, subject: h.subject, category: h.category, status: h.status, priority: h.priority, created_at: h.created_at, updated_at: h.updated_at })} className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-[#131625]">
                                          <div className="flex items-center justify-between gap-2">
                                            <div className="min-w-0">
                                              <div className="text-[#d6dbf0] text-[0.9rem] truncate">{h.subject}</div>
                                              <div className="text-[#8a90ad] text-[0.75rem] truncate">#{h.ticket_number} • {h.category}</div>
                                            </div>
                                            <span className={cn('px-2 py-0.5 rounded-md text-[0.72rem] border',
                                                h.status === 'open' && 'border-[#35406a] bg-[#171e33] text-[#a5c0ff]',
                                                h.status === 'in_progress' && 'border-[#5b4cc8]/40 bg-astra-purple/10 text-[#c4b5fd]',
                                                h.status === 'resolved' && 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
                                            )}>{STATUS_LABELS[h.status] ?? h.status}</span>
                                          </div>
                                        </button>
                                    ))
                                )}
                              </div>
                            </div>

                          </div>
                          <div className="flex-[1_1_0%] min-h-[240px] xl:min-h-[220px] min-w-0 overflow-y-auto overflow-x-hidden overscroll-contain px-3 sm:px-4 [overflow-wrap:anywhere]">
                            <MessageList messages={detail.messages} currentUserId={user?.id ?? null} adminView={true} ticket={detail} userJustSent={justSent} onScrolledToBottom={() => setJustSent(false)} />
                          </div>
                          <div className="px-4 sm:px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 shrink-0 min-w-0 border-t border-[#212131] bg-[#131625]">
                            {detail.status === 'resolved' ? (
                                <div className="text-[#9ca2bd] text-[0.9rem]">Ticket ist als gelöst markiert. Status kann oben geändert werden.</div>
                            ) : (
                                <form onSubmit={handleReply} className="space-y-2">
                                  <label className="block text-[0.82rem] text-[#8a90ad]">Antwort</label>
                                  <textarea
                                      value={reply}
                                      onChange={(e) => { if (e.target.value.length <= 8000) setReply(e.target.value); }}
                                      maxLength={8000}
                                      className="w-full min-w-0 min-h-20 max-h-32 resize-y rounded-lg bg-[#0f1220] border border-[#2a2f45] px-3 py-2 text-white placeholder:text-[#596189] focus:outline-none focus:border-astra-purple/40"
                                      placeholder="Schreibe deine Nachricht…"
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) {
                                          e.preventDefault();
                                          if (reply.trim() && !sending) handleReply(e as unknown as React.FormEvent);
                                        }
                                      }}
                                  />
                                  <CharCounter current={reply.length} max={8000} warn={200} />
                                  <button disabled={sending || !reply.trim()} className={cn('inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border px-4 py-2 font-semibold transition-all duration-200', sending || !reply.trim() ? 'bg-[#171a2b] border-[#2a2f45] text-[#8a90ad] cursor-not-allowed' : 'bg-[linear-gradient(138deg,#6460e6_0%,#4b46c8_58%,#3e3aa2_100%)] border-[#6861e1] text-white hover:translate-y-[-1px]')}>{sending ? 'Sende…' : 'Antwort senden'}</button>
                                </form>
                            )}
                          </div>
                        </div>
                    )}
                  </>
              )}
            </div>
          </div>
        </div>
        <AstraConfirmDialog
            open={deleteDialogOpen}
            title="Ticket endgültig löschen?"
            description={detail ? `Ticket #${detail.ticket_number} – ${detail.subject}` : undefined}
            warning="Möchtest du dieses Ticket wirklich endgültig löschen? Das Ticket und alle zugehörigen Nachrichten werden dauerhaft entfernt. Dieser Vorgang kann nicht rückgängig gemacht werden."
            confirmLabel="Endgültig löschen"
            cancelLabel="Abbrechen"
            loading={deleting}
            error={deleteError}
            onCancel={() => { if (!deleting) setDeleteDialogOpen(false); }}
            onConfirm={confirmDelete}
        />
      </>
  );
};

export default AdminTicketsPage;