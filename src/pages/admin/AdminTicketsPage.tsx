
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StaticInfoPage } from '@/pages/StaticInfoPage';
import { useAuth } from '@/contexts/AuthContext';
import { supportApi } from '@/services/support-api';
import type {
  TicketCounters,
  TicketDetail,
  TicketStatus,
  TicketSummary,
  TicketPriority,
  UserHistoryItem,
  UserInfo
} from '@/types/support';
import { SUPPORT_CATEGORIES, STATUS_LABELS, PRIORITY_LABELS } from '@/types/support';
import { cn } from '@/lib/utils';
import { CharCounter } from '@/components/support/CharCounter';
import { AstraSelectMenu } from '@/components/ui/AstraSelectMenu';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import { MessageList } from '@/components/support/MessageList';
import { ArrowLeft, Ticket } from 'lucide-react';
import { useTicketMessagesPolling } from '@/hooks/useTicketMessagesPolling';

const ADMIN_ID = '789555434201677824';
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
  const [, setUserHistory] = useState<UserHistoryItem[] | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const listPollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoadingList(true);

      const [c, list] = await Promise.all([
        supportApi.counters(),
        supportApi.listAll({
          status: status || undefined,
          category: category || undefined,
          priority: priorityFilter || undefined,
          search: search?.replace(/^#/, '').trim() || undefined,
          exclude_status: (!status) ? 'resolved' : undefined,
          limit: 100
        }),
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

  // Initiales Laden + Polling
  useEffect(() => {
    if (!isAdmin) return;

    load();
    listPollRef.current = setInterval(() => load(true), LIST_POLL_INTERVAL);

    return () => {
      if (listPollRef.current) clearInterval(listPollRef.current);
    };
  }, [isAdmin, load]);

  // Ticketdetails laden
  useEffect(() => {
    if (!selected) {
      setDetail(null);
      return;
    }

    let mounted = true;

    supportApi.getTicket(selected.id)
        .then((d) => {
          if (mounted) setDetail(d);
        })
        .catch(() => {
          if (mounted) setDetail(null);
        });

    setUserInfo(null);
    setUserHistory(null);

    supportApi.getUserInfoForTicket(selected.id)
        .then((info) => {
          if (mounted) setUserInfo(info);
        })
        .catch(() => {});

    supportApi.getUserHistoryForTicket(selected.id)
        .then((hist) => {
          if (mounted) setUserHistory(hist);
        })
        .catch(() => {});

    return () => {
      mounted = false;
    };
  }, [selected]);

  // Polling neuer Nachrichten
  useTicketMessagesPolling(detail?.id ?? null, {
    intervalMs: 4000,
    onUpdate: (updated) => {
      setDetail(updated);

      setTickets((prev) =>
          prev.map((t) =>
              t.id === updated.id
                  ? {
                    ...t,
                    status: updated.status,
                    updated_at: updated.updated_at
                  }
                  : t
          )
      );
    },
    getCurrentMessages: () => detail?.messages ?? [],
  });

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    load();
  };

  const handleSetStatus = async (ticketId: number, newStatus: TicketStatus) => {
    try {
      const updated = await supportApi.setStatus(ticketId, newStatus);

      setDetail(updated);

      if (updated.status === 'resolved' && !status) {
        setTickets((prev) => prev.filter((t) => t.id !== ticketId));
        setSelected(null);
        setDetail(null);
      } else {
        setTickets((prev) =>
            prev.map((t) =>
                t.id === ticketId
                    ? {
                      ...t,
                      status: updated.status,
                      updated_at: updated.updated_at
                    }
                    : t
            )
        );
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

      setTickets((prev) =>
          prev.map((t) =>
              t.id === ticketId
                  ? {
                    ...t,
                    priority: updated.priority,
                    updated_at: updated.updated_at
                  }
                  : t
          )
      );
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

      const updated = await supportApi.reply(detail.id, {
        message: reply
      });

      setDetail(updated);
      setReply('');
      setJustSent(true);

      setTickets((prev) =>
          prev.map((t) =>
              t.id === updated.id
                  ? { ...t, updated_at: updated.updated_at }
                  : t
          )
      );
    } catch (e: any) {
      setError(e.message || 'Antwort konnte nicht gesendet werden');
    } finally {
      setSending(false);
    }
  };

  if ((!authenticated && !loading) || (!isAdmin && !loading)) {
    return (
        <StaticInfoPage
            title="Kein Zugriff"
            description="Diese Seite ist nur für den Administrator verfügbar."
            showHomeActions
        />
    );
  }

  return (
      <>
        <div
            className="
          mx-auto w-full max-w-[1800px]
          py-6 pb-8
          flex flex-col gap-5

          lg:grid
          lg:grid-cols-[minmax(260px,0.85fr)_minmax(0,1.55fr)]
          lg:items-stretch
          lg:gap-5

          2xl:grid-cols-[320px_minmax(280px,0.9fr)_minmax(0,1.7fr)]
          2xl:gap-6
        "
        >

          {/* LINKE SPALTE: ÜBERSICHT + FILTER */}

          <div className="hidden 2xl:flex 2xl:flex-col 2xl:gap-5 min-w-0">

            <div className="rounded-2xl border border-[#2a2f45] bg-[#131625] p-5 shadow-[0_0_0_1px_rgba(104,97,225,0.08),0_30px_60px_-20px_rgba(0,0,0,0.45)]">
              <h2 className="text-white font-semibold mb-3">
                Übersicht
              </h2>

              {counters ? (
                  <div className="grid grid-cols-2 gap-3 text-[0.95rem]">
                    <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-3 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.06)]">
                      <div className="text-[#8a90ad]">Gesamt</div>
                      <div className="text-white text-xl font-bold">{counters.total}</div>
                    </div>

                    <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-3 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.06)]">
                      <div className="text-[#8a90ad]">Offen</div>
                      <div className="text-white text-xl font-bold">{counters.open}</div>
                    </div>

                    <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-3 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.06)]">
                      <div className="text-[#8a90ad]">In Bearbeitung</div>
                      <div className="text-white text-xl font-bold">{counters.in_progress}</div>
                    </div>

                    <div className="rounded-xl border border-[#2a2f45] bg-[#0f1220] p-3 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.06)]">
                      <div className="text-[#8a90ad]">Gelöst</div>
                      <div className="text-white text-xl font-bold">{counters.resolved}</div>
                    </div>
                  </div>
              ) : error ? (
                  <div className="text-red-400 text-[0.9rem]">{error}</div>
              ) : loadingList ? (
                  <div className="text-[#8a90ad]">Laden…</div>
              ) : (
                  <div className="text-[#8a90ad]">Keine Daten verfügbar.</div>
              )}
            </div>

            <form
                onSubmit={handleApplyFilters}
                className="rounded-2xl border border-[#2a2f45] bg-[#131625] p-5 space-y-3 shadow-[0_0_0_1px_rgba(104,97,225,0.08),0_30px_60px_-20px_rgba(0,0,0,0.45)]"
            >
              <h2 className="text-white font-semibold">Filter</h2>

              <div>
                <label className="block text-[0.82rem] text-[#8a90ad] mb-1">
                  Suche
                </label>

                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full h-10 rounded-lg bg-[#0f1220] border border-[#2a2f45] px-3 text-white placeholder:text-[#596189] focus:outline-none focus:border-astra-purple/40"
                    placeholder="Ticketnummer, Nutzer, Betreff"
                />
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-[0.82rem] text-[#8a90ad] mb-1">
                    Status
                  </label>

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
                  <label className="block text-[0.82rem] text-[#8a90ad] mb-1">
                    Kategorie
                  </label>

                  <AstraSelectMenu
                      value={category}
                      onChange={(v) => setCategory(v)}
                      items={[
                        { value: '', label: 'Alle' },
                        ...SUPPORT_CATEGORIES.map((c) => ({
                          value: c,
                          label: c
                        }))
                      ]}
                      aria-label="Kategorie filtern"
                  />
                </div>

                <div>
                  <label className="block text-[0.82rem] text-[#8a90ad] mb-1">
                    Priorität
                  </label>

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
                <button className="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 font-semibold transition-all duration-200 bg-[linear-gradient(138deg,#6460e6_0%,#4b46c8_58%,#3e3aa2_100%)] border-[#6861e1] text-white hover:translate-y-[-1px]">
                  Anwenden
                </button>

                <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setStatus('');
                      setCategory('');
                      setPriorityFilter('');
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 font-semibold transition-all duration-200 bg-[#171a2b] border-[#2a2f45] text-[#d6dbf0]"
                >
                  Zurücksetzen
                </button>
              </div>
            </form>
          </div>

          {/* MITTLERE SPALTE: TICKETLISTE */}

          <div className="flex flex-col min-w-0 min-h-0">
            <div
                className="
              rounded-2xl border border-[#2a2f45] bg-[#131625]
              shadow-[0_0_0_1px_rgba(104,97,225,0.08),0_30px_60px_-20px_rgba(0,0,0,0.45)]
              flex flex-col overflow-hidden min-w-0

              lg:h-[calc(100dvh-10rem)]
              lg:min-h-[480px]
            "
            >
              <div className="px-5 py-4 border-b border-[#212131] flex items-center justify-between bg-[linear-gradient(180deg,rgba(75,70,200,0.08)_0%,rgba(75,70,200,0)_100%)] shrink-0">
                <h2 className="text-white font-semibold">Tickets</h2>

                {loadingList && (
                    <span className="text-[0.8rem] text-[#8a90ad]">
                  Laden…
                </span>
                )}
              </div>

              <div className="p-3 space-y-2 flex-1 min-h-0 overflow-y-auto scrollbar-hide min-w-0">
                {tickets.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setSelected(t)}
                        className={cn(
                            'w-full text-left p-3 rounded-xl border transition-colors',
                            selected?.id === t.id
                                ? 'border-astra-purple/40 bg-astra-purple/10 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.08)]'
                                : 'border-[#2a2f45] bg-[#131625] hover:bg-[#171a2b] hover:border-astra-purple/40 hover:shadow-[0_0_0_1px_rgba(125,227,255,0.06)]'
                        )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-[#d6dbf0] font-medium truncate">
                            {t.subject}
                          </p>

                          <p className="text-[#9ca2bd] text-[0.78rem] truncate">
                            {t.user_name} • {t.category}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                      <span
                          className={cn(
                              'px-2 py-1 rounded-md text-[0.72rem] border',
                              t.status === 'open' && 'border-[#35406a] bg-[#171e33] text-[#a5c0ff]',
                              t.status === 'in_progress' && 'border-[#5b4cc8]/40 bg-astra-purple/10 text-[#c4b5fd]',
                              t.status === 'resolved' && 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                          )}
                      >
                        {STATUS_LABELS[t.status] ?? t.status}
                      </span>

                          <span
                              className={cn(
                                  'px-2 py-1 rounded-md text-[0.72rem] border',
                                  t.priority === 'low' && 'border-[#2f3a55] bg-[#0f162a] text-[#8aa2ff]',
                                  t.priority === 'normal' && 'border-[#2a2f45] bg-[#131625] text-[#cdd2ea]',
                                  t.priority === 'high' && 'border-amber-500/30 bg-amber-500/10 text-amber-400',
                                  t.priority === 'critical' && 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                              )}
                          >
                        {PRIORITY_LABELS[t.priority] ?? t.priority}
                      </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-[#8a90ad] text-[0.72rem] mt-1.5">
                        <span>#{t.ticket_number}</span>
                        <span>•</span>
                        <span>
                      Aktualisiert {new Date(t.updated_at).toLocaleString('de-DE')}
                    </span>
                      </div>
                    </button>
                ))}

                {tickets.length === 0 && (
                    <div className="text-center text-[#9ca2bd] py-6">
                      Keine Tickets gefunden.
                    </div>
                )}
              </div>
            </div>
          </div>

          {/* RECHTE SPALTE: TICKETDETAILS + CHAT */}

          <div className="flex flex-col min-w-0 min-h-0">
            <div
                className="
              rounded-2xl border border-[#2a2f45] bg-[#131625]
              flex flex-col
              shadow-[0_0_0_1px_rgba(104,97,225,0.08),0_30px_60px_-20px_rgba(0,0,0,0.45)]
              overflow-hidden min-w-0

              min-h-[520px]
              lg:h-[calc(100dvh-10rem)]
              lg:min-h-[480px]
            "
            >
              {!selected ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                    <Ticket className="h-10 w-10 text-[#3a3f5c] mb-4" />

                    <h3 className="text-[#d6dbf0] font-semibold text-[1.05rem] mb-2">
                      Wähle ein Ticket aus
                    </h3>

                    <p className="text-[#6b7194] text-[0.85rem] max-w-[280px] leading-relaxed">
                      Klicke auf ein Ticket in der Liste, um die Details und den Nachrichtenverlauf anzuzeigen.
                    </p>
                  </div>
              ) : (
                  <>
                    <div className="px-5 py-4 border-b border-[#212131] bg-[linear-gradient(180deg,rgba(75,70,200,0.08)_0%,rgba(75,70,200,0)_100%)] shrink-0 space-y-3">
                      <button
                          onClick={() => {
                            setSelected(null);
                            setDetail(null);
                          }}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#1e2235] bg-transparent px-4 py-2 text-[0.85rem] font-medium text-[#9ca2bd] transition-all duration-200 hover:border-[#4b46c8]/30 hover:bg-[#4b46c8]/8 hover:text-[#c4b5fd] active:scale-[0.97]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Zurück zur Übersicht
                      </button>

                      <h2 className="text-white font-semibold">Details</h2>
                    </div>

                    {!detail ? (
                        <div className="p-5 text-[#8a90ad]">
                          Laden…
                        </div>
                    ) : (
                        <div className="flex flex-col flex-1 min-h-0 min-w-0">

                          {/* TICKET-HEADER */}

                          <div className="px-5 pt-4 pb-3 border-b border-[#212131] shrink-0">
                            <div className="flex items-center justify-between gap-4 flex-wrap">
                              <div className="min-w-0 flex-1">
                                <p className="text-white font-semibold truncate">
                                  {detail.subject}
                                </p>

                                <p className="text-[#9ca2bd] text-[0.85rem] truncate">
                                  #{detail.ticket_number} • {detail.user_name} • {detail.category}
                                </p>
                              </div>

                              <div className="flex items-center gap-2 flex-wrap max-w-full">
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
                                    className="h-9"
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
                                    className="h-9"
                                />

                                <button
                                    onClick={() => {
                                      setDeleteError(null);
                                      setDeleteDialogOpen(true);
                                    }}
                                    disabled={deleting}
                                    className={cn(
                                        'h-9 px-3 rounded-lg border text-[0.9rem]',
                                        deleting
                                            ? 'bg-[#171a2b] border-[#2a2f45] text-[#8a90ad]'
                                            : 'bg-rose-500/10 border-rose-500/40 text-rose-300 hover:translate-y-[-1px]'
                                    )}
                                >
                                  {deleting ? 'Lösche…' : 'Löschen'}
                                </button>
                              </div>
                            </div>

                            {/* NUTZERINFO */}

                            {userInfo && (
                                <div className="mt-3 flex items-center gap-3 text-[0.82rem] min-w-0">
                                  {userInfo.avatar_url ? (
                                      <img
                                          src={userInfo.avatar_url}
                                          alt="Avatar"
                                          className="w-7 h-7 rounded-full border border-[#2a2f45] shrink-0"
                                      />
                                  ) : (
                                      <div className="w-7 h-7 rounded-full border border-[#2a2f45] bg-[#0f1220] shrink-0" />
                                  )}

                                  <span className="text-[#d6dbf0] font-medium truncate">
                            {userInfo.display_name || userInfo.username || 'Unbekannt'}
                          </span>

                                  <span className="text-[#8a90ad] shrink-0">
                            Tickets: {userInfo.total_tickets} ({userInfo.open_tickets} offen)
                          </span>
                                </div>
                            )}
                          </div>

                          {/* CHAT: VERFÜGBARER PLATZ */}

                          <div className="flex-1 min-h-0 min-w-0 relative overflow-hidden">
                            <MessageList
                                messages={detail.messages}
                                currentUserId={user?.id ?? null}
                                adminView={true}
                                ticket={detail}
                                userJustSent={justSent}
                                onScrolledToBottom={() => setJustSent(false)}
                            />
                          </div>

                          {/* ANTWORTBEREICH */}

                          <div
                              className="px-5 pb-5 pt-2 shrink-0 border-t border-[#212131]"
                              style={{
                                paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))'
                              }}
                          >
                            {detail.status === 'resolved' ? (
                                <div className="text-[#9ca2bd] text-[0.9rem]">
                                  Ticket ist als gelöst markiert. Status kann oben geändert werden.
                                </div>
                            ) : (
                                <form onSubmit={handleReply} className="space-y-2">
                                  <label className="block text-[0.82rem] text-[#8a90ad]">
                                    Antwort
                                  </label>

                                  <textarea
                                      value={reply}
                                      onChange={(e) => {
                                        if (e.target.value.length <= 8000) {
                                          setReply(e.target.value);
                                        }
                                      }}
                                      maxLength={8000}
                                      className="w-full min-h-20 max-h-32 rounded-lg bg-[#0f1220] border border-[#2a2f45] px-3 py-2 text-white placeholder:text-[#596189] focus:outline-none focus:border-astra-purple/40 resize-none"
                                      placeholder="Schreibe deine Nachricht…"
                                      onKeyDown={(e) => {
                                        if (
                                            e.key === 'Enter' &&
                                            !e.shiftKey &&
                                            !('ontouchstart' in window)
                                        ) {
                                          e.preventDefault();

                                          if (reply.trim() && !sending) {
                                            handleReply(e as unknown as React.FormEvent);
                                          }
                                        }
                                      }}
                                  />

                                  <div className="flex items-center justify-between gap-3">
                                    <CharCounter
                                        current={reply.length}
                                        max={8000}
                                        warn={200}
                                    />

                                    <button
                                        disabled={sending || !reply.trim()}
                                        className={cn(
                                            'inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 font-semibold transition-all duration-200 shrink-0',
                                            sending || !reply.trim()
                                                ? 'bg-[#171a2b] border-[#2a2f45] text-[#8a90ad] cursor-not-allowed'
                                                : 'bg-[linear-gradient(138deg,#6460e6_0%,#4b46c8_58%,#3e3aa2_100%)] border-[#6861e1] text-white hover:translate-y-[-1px]'
                                        )}
                                    >
                                      {sending ? 'Sende…' : 'Antwort senden'}
                                    </button>
                                  </div>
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
            onCancel={() => {
              if (!deleting) setDeleteDialogOpen(false);
            }}
            onConfirm={confirmDelete}
        />
      </>
  );
};

export default AdminTicketsPage;
