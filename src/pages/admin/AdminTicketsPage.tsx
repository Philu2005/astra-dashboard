import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { StaticInfoPage } from '@/pages/StaticInfoPage';
import { useAuth } from '@/contexts/AuthContext';
import { supportApi } from '@/services/support-api';
import type { TicketCounters, TicketDetail, TicketStatus, TicketSummary, TicketPriority, UserInfo } from '@/types/support';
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
  const [searchParams, setSearchParams] = useSearchParams();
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
  const [showUserInfo, setShowUserInfo] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [showMobileFilters, setShowMobileFilters] = useState(false);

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

  // Handle URL param for ticket selection
  useEffect(() => {
    const ticketId = searchParams.get('ticket');
    if (!ticketId || tickets.length === 0) return;
    
    const found = tickets.find(t => String(t.id) === ticketId);
    if (found) {
      if (!selected || selected.id !== found.id) {
        setSelected(found);
        // Scroll to detail on mobile
        if (window.innerWidth < 1024) {
          setTimeout(() => {
            document.getElementById('ticket-detail')?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }
      }
    }
  }, [tickets, searchParams, selected]);

  useEffect(() => {
    if (!selected) { setDetail(null); return; }
    
    // Scroll to detail on mobile when manually selecting
    if (window.innerWidth < 1024) {
      document.getElementById('ticket-detail')?.scrollIntoView({ behavior: 'smooth' });
    }

    let mounted = true;
    supportApi.getTicket(selected.id)
        .then((d) => { if (mounted) setDetail(d); })
        .catch(() => { if (mounted) setDetail(null); });
    setUserInfo(null);
    supportApi.getUserInfoForTicket(selected.id).then((info) => { if (mounted) setUserInfo(info); }).catch(() => {});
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
            "mx-auto w-full min-w-0 py-6 pb-8 2xl:max-w-[1800px] flex flex-col gap-6",
            "lg:grid lg:items-start lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]",
            "xl:grid-cols-[280px_minmax(0,1fr)_minmax(0,1.6fr)]",
            "2xl:grid-cols-[320px_minmax(0,1.2fr)_minmax(0,2fr)]"
        )}>
          {/* Mobile Header */}
          <div className="lg:hidden flex items-center justify-between px-4 sm:px-0">
            <h1 className="text-xl font-bold text-white">Support Tickets</h1>
          </div>

          {/* Linke Spalte: Kennzahlen + Filter */}
          <div className={cn(
              "space-y-5 px-4 sm:px-0 lg:px-0 lg:block xl:block",
              selected && "hidden lg:block" // Auf Mobile: Verstecke Filter, wenn Ticket ausgewählt ist
          )}>
            <div className={cn(
                "rounded-2xl border border-[#2a2f45] bg-[#131625] p-5 shadow-[0_0_0_1px_rgba(104,97,225,0.08),0_30px_60px_-20px_rgba(0,0,0,0.45)]",
                "hidden lg:block" // Auf kleinen Schirmen verstecken wir die Übersicht standardmäßig, da sie Platz frisst
            )}>
              <h2 className="text-white font-semibold mb-3">Übersicht</h2>
              {counters ? (
                  <div className="grid grid-cols-2 gap-3 text-[0.95rem]">
                    <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-3 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.06)]"><div className="text-[#8a90ad]">Gesamt</div><div className="text-white text-xl font-bold">{counters.total}</div></div>
                    <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-3 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.06)]"><div className="text-[#8a90ad]">Offen</div><div className="text-white text-xl font-bold">{counters.open}</div></div>
                    <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-3 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.06)]"><div className="text-[#8a90ad]">In Bearbeitung</div><div className="text-white text-xl font-bold">{counters.in_progress}</div></div>
                    <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-3 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.06)]"><div className="text-[#8a90ad]">Gelöst</div><div className="text-white text-xl font-bold">{counters.resolved}</div></div>
                  </div>
              ) : error ? (
                  <div className="text-red-400 text-[0.9rem]">{error}</div>
              ) : loadingList ? (
                  <div className="text-[#8a90ad]">Laden…</div>
              ) : (
                  <div className="text-[#8a90ad]">Keine Daten verfügbar.</div>
              )}
            </div>

            <form onSubmit={handleApplyFilters} className="rounded-2xl border border-[#2a2f45] bg-[#131625] p-5 space-y-3 shadow-[0_0_0_1px_rgba(104,97,225,0.08),0_30px_60px_-20px_rgba(0,0,0,0.45)]">
              <div className="flex items-center justify-between lg:block">
                <h2 className="text-white font-semibold">Filter</h2>
                <button
                    type="button"
                    onClick={() => setShowMobileFilters(!showMobileFilters)}
                    className="lg:hidden text-[#8a90ad] text-sm hover:text-white transition-colors"
                >
                  {showMobileFilters ? 'Einklappen' : 'Ausklappen'}
                </button>
              </div>

              <div className={cn("space-y-3", !showMobileFilters && "hidden lg:block")}>
                <div>
                  <label className="block text-[0.82rem] text-[#8a90ad] mb-1">Suche</label>
                  <input value={search} onChange={(e) => setSearch(e.target.value)} className="w-full h-10 rounded-lg bg-[#0f1220] border border-[#2a2f45] px-3 text-white placeholder:text-[#596189] focus:outline-none focus:border-astra-purple/40" placeholder="Ticketnummer, Nutzer, Betreff" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                  <div>
                    <label className="block text-[0.82rem] text-[#8a90ad] mb-1">Status</label>
                    <AstraSelectMenu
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
                        value={category}
                        onChange={(v) => setCategory(v)}
                        items={[{ value: '', label: 'Alle' }, ...SUPPORT_CATEGORIES.map((c) => ({ value: c, label: c }))]}
                        aria-label="Kategorie filtern"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-1">
                    <label className="block text-[0.82rem] text-[#8a90ad] mb-1">Priorität</label>
                    <AstraSelectMenu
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
                <div className="flex items-center gap-3 pt-1">
                  <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 font-semibold transition-all duration-200 bg-[linear-gradient(138deg,#6460e6_0%,#4b46c8_58%,#3e3aa2_100%)] border-[#6861e1] text-white hover:translate-y-[-1px]">Anwenden</button>
                  <button type="button" onClick={() => { setSearch(''); setStatus(''); setCategory(''); setPriorityFilter(''); }} className="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 font-semibold transition-all duration-200 bg-[#171a2b] border-[#2a2f45] text-[#d6dbf0]">Zurücksetzen</button>
                </div>
              </div>
            </form>
          </div>

          {/* Mittlere Spalte: Liste */}
          <div className={cn(
              "flex flex-col min-w-0 px-4 sm:px-0 lg:px-0",
              selected && "hidden lg:flex" // Auf Mobile: Verstecke Liste, wenn Ticket ausgewählt ist
          )}>
            <div className="rounded-2xl border border-[#2a2f45] bg-[#131625] shadow-[0_0_0_1px_rgba(104,97,225,0.08),0_30px_60px_-20px_rgba(0,0,0,0.45)] flex flex-col h-[500px] lg:h-[calc(100dvh-10rem)] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#212131] flex items-center justify-between bg-[linear-gradient(180deg,rgba(75,70,200,0.08)_0%,rgba(75,70,200,0)_100%)] shrink-0">
                <h2 className="text-white font-semibold">Tickets</h2>
                {loadingList && <span className="text-[0.8rem] text-[#8a90ad]">Laden…</span>}
              </div>
              <div className="p-3 space-y-2 flex-1 min-h-0 overflow-y-auto scrollbar-hide min-w-0">
                {tickets.map((t) => (
                    <button key={t.id} onClick={() => setSelected(t)} className={cn('w-full text-left p-3 rounded-xl border transition-colors', selected?.id === t.id ? 'border-astra-purple/40 bg-astra-purple/10 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.08)]' : 'border-[#2a2f45] bg-[#131625] hover:bg-[#171a2b] hover:border-astra-purple/40 hover:shadow-[0_0_0_1px_rgba(125,227,255,0.06)]')}>
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[#d6dbf0] font-medium truncate">{t.subject}</p>
                          <p className="text-[#9ca2bd] text-[0.78rem] truncate">{t.user_name} • {t.category}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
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
                      <div className="flex items-center gap-2 text-[#8a90ad] text-[0.72rem] mt-1.5">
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
          <div id="ticket-detail" className={cn(
              "flex flex-col min-w-0 self-start px-4 sm:px-0 lg:px-0 w-full",
              !selected && "hidden lg:flex" // Auf Mobile: Verstecke Details, wenn kein Ticket ausgewählt ist
          )}>
            <div className="w-full min-w-0 lg:max-w-full xl:max-w-[1000px] 2xl:max-w-[1200px] xl:justify-self-end rounded-2xl border border-[#2a2f45] bg-[#131625] flex flex-col h-[calc(100dvh-12rem)] sm:h-[calc(100dvh-10rem)] lg:h-[calc(100dvh-10rem)] xl:h-[min(940px,calc(100dvh-4rem))] xl:min-h-[700px] shadow-[0_0_0_1px_rgba(104,97,225,0.08),0_30px_60px_-20px_rgba(0,0,0,0.45)] overflow-hidden">
              {!selected ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                    <Ticket className="h-10 w-10 text-[#3a3f5c] mb-4" />
                    <h3 className="text-[#d6dbf0] font-semibold text-[1.05rem] mb-2">Wähle ein Ticket aus</h3>
                    <p className="text-[#6b7194] text-[0.85rem] max-w-[280px] leading-relaxed">Klicke auf ein Ticket in der Liste, um die Details und den Nachrichtenverlauf anzuzeigen.</p>
                  </div>
              ) : (
                  <>
                    <div className="px-4 py-3 sm:px-5 sm:py-4 border-b border-[#212131] bg-[linear-gradient(180deg,rgba(75,70,200,0.08)_0%,rgba(75,70,200,0)_100%)] shrink-0 flex items-center justify-between gap-4">
                      <button
                          onClick={() => { setSelected(null); setDetail(null); }}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#1e2235] bg-transparent px-3 py-1.5 sm:px-4 sm:py-2 text-[0.8rem] sm:text-[0.85rem] font-medium text-[#9ca2bd] transition-all duration-200 hover:border-[#4b46c8]/30 hover:bg-[#4b46c8]/8 hover:text-[#c4b5fd] active:scale-[0.97]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span className="hidden xs:inline">Zurück</span>
                        <span className="inline xs:hidden">Zurück</span>
                      </button>
                      <h2 className="text-white font-semibold text-sm sm:text-base">Ticket Details</h2>
                    </div>
                    {!detail ? (
                        <div className="p-5 text-[#8a90ad]">Laden…</div>
                    ) : (
                        <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
                          <div className="px-4 sm:px-5 pt-3 sm:pt-4 pb-2 space-y-3 shrink-0 border-b border-[#212131]">
                            <div className="flex items-center justify-between gap-3 flex-wrap md:flex-nowrap">
                              <div className="min-w-0 flex-1">
                                <p className="text-white font-semibold truncate text-sm sm:text-base">{detail.subject}</p>
                                <p className="text-[#9ca2bd] text-[0.75rem] sm:text-[0.85rem] truncate">#{detail.ticket_number} • {detail.user_name}</p>
                              </div>
                              <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-hide shrink-0">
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
                                    className="h-9 flex-1 min-w-[110px] sm:flex-none sm:min-w-[120px]"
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
                                    className="h-9 flex-1 min-w-[130px] sm:flex-none sm:min-w-[140px]"
                                />
                                <button onClick={() => { setDeleteError(null); setDeleteDialogOpen(true); }} disabled={deleting} className={cn('h-9 px-3 rounded-lg border text-[0.9rem] shrink-0 sm:flex-none', deleting ? 'bg-[#171a2b] border-[#2a2f45] text-[#8a90ad]' : 'bg-rose-500/10 border-rose-500/40 text-rose-300 hover:translate-y-[-1px]')}>{deleting ? 'Lösche…' : 'Löschen'}</button>
                              </div>
                            </div>

                            {/* Nutzerinfo */}
                            <div className={cn("rounded-xl border border-[#2a2f45] bg-[#0f1220] overflow-hidden", !showUserInfo && "mb-1")}>
                              <button
                                  onClick={() => setShowUserInfo(!showUserInfo)}
                                  className="w-full px-3 py-1.5 sm:py-2 flex items-center justify-between hover:bg-[#131625] transition-colors"
                              >
                                <div className="text-[#8a90ad] text-[0.75rem] sm:text-[0.85rem] font-medium">Nutzerprofil</div>
                                <div className="flex items-center gap-2">
                                  {userInfo && <div className="text-[0.7rem] sm:text-[0.8rem] text-[#9ca2bd]">ID {userInfo.user_id}</div>}
                                  <span className={cn("text-[#8a90ad] transition-transform duration-200", showUserInfo && "rotate-180")}>
                                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                  </span>
                                </div>
                              </button>

                              {showUserInfo && (
                                  <div className="px-3 pb-3 border-t border-[#2a2f45]/50 animate-in fade-in slide-in-from-top-1 duration-200">
                                    {userInfo ? (
                                        <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[0.9rem]">
                                          <div className="col-span-2 sm:col-span-4 flex items-center gap-3 mb-1">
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
                                            <div className="text-[#8a90ad] text-[0.75rem] uppercase tracking-wider font-semibold">Gesamt</div>
                                            <div className="text-white font-medium">{userInfo.total_tickets}</div>
                                          </div>
                                          <div>
                                            <div className="text-[#8a90ad] text-[0.75rem] uppercase tracking-wider font-semibold">Offen</div>
                                            <div className="text-white font-medium">{userInfo.open_tickets}</div>
                                          </div>
                                          <div>
                                            <div className="text-[#8a90ad] text-[0.75rem] uppercase tracking-wider font-semibold">Wird bearbeitet</div>
                                            <div className="text-white font-medium">{userInfo.in_progress_tickets}</div>
                                          </div>
                                          <div>
                                            <div className="text-[#8a90ad] text-[0.75rem] uppercase tracking-wider font-semibold">Gelöst</div>
                                            <div className="text-white font-medium">{userInfo.resolved_tickets}</div>
                                          </div>
                                          <div className="col-span-2 sm:col-span-4 pt-1 border-t border-[#2a2f45]/30">
                                            <div className="text-[#8a90ad] text-[0.75rem] uppercase tracking-wider font-semibold">Letzte Aktivität</div>
                                            <div className="text-white font-medium">{userInfo.last_support_activity ? new Date(userInfo.last_support_activity).toLocaleString('de-DE') : '—'}</div>
                                          </div>
                                        </div>
                                    ) : (
                                        <div className="py-2 text-[0.85rem] text-[#8a90ad]">Laden…</div>
                                    )}
                                  </div>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col flex-[1_1_0%] min-h-[72px] min-w-0 overflow-hidden">
                            <MessageList
                                messages={detail.messages}
                                currentUserId={user?.id ?? null}
                                adminView={true}
                                ticket={detail}
                                userJustSent={justSent}
                                onScrolledToBottom={() => setJustSent(false)}
                            />
                          </div>
                          <div className="px-4 sm:px-5 pb-3 sm:pb-4 pt-2 shrink-0" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
                            {detail.status === 'resolved' ? (
                                <div className="text-[#9ca2bd] text-[0.85rem] sm:text-[0.9rem] py-2">Ticket ist als gelöst markiert. Status kann oben geändert werden.</div>
                            ) : (
                                <form onSubmit={handleReply} className="space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <label className="block text-[0.75rem] sm:text-[0.82rem] text-[#8a90ad]">Antwort</label>
                                    <CharCounter current={reply.length} max={8000} warn={200} className="text-[0.7rem]" />
                                  </div>
                                  <textarea
                                      value={reply}
                                      onChange={(e) => { if (e.target.value.length <= 8000) setReply(e.target.value); }}
                                      maxLength={8000}
                                      className="w-full min-h-[60px] sm:min-h-20 max-h-32 rounded-lg bg-[#0f1220] border border-[#2a2f45] px-3 py-2 text-white placeholder:text-[#596189] focus:outline-none focus:border-astra-purple/40 resize-none sm:resize-y text-sm sm:text-base"
                                      placeholder="Schreibe deine Nachricht…"
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) {
                                          e.preventDefault();
                                          if (reply.trim() && !sending) handleReply(e as unknown as React.FormEvent);
                                        }
                                      }}
                                  />
                                  <button disabled={sending || !reply.trim()} className={cn('w-full sm:w-auto inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2 font-semibold transition-all duration-200 text-sm sm:text-base', sending || !reply.trim() ? 'bg-[#171a2b] border-[#2a2f45] text-[#8a90ad] cursor-not-allowed' : 'bg-[linear-gradient(138deg,#6460e6_0%,#4b46c8_58%,#3e3aa2_100%)] border-[#6861e1] text-white hover:translate-y-[-1px]')}>{sending ? 'Sende…' : 'Antwort senden'}</button>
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
