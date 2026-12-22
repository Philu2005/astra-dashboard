import React, { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck, CircleCheck, ExternalLink, MessageSquareText } from 'lucide-react';
import { useSupportNotifications } from '@/hooks/useSupportNotifications';
import { cn } from '@/lib/utils';

export const NotificationsBell: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [markingRead, setMarkingRead] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { items, unreadCount, loading, error, markAllRead } = useSupportNotifications({ intervalMs: 30000, recentTickets: 5 });

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkRead = () => {
    if (markingRead || items.length === 0) return;

    setMarkingRead(true);
    window.setTimeout(() => {
      markAllRead();
      setMarkingRead(false);
    }, 520);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative p-2.5 rounded-lg text-[#a2a8c2] hover:text-white hover:bg-layout-hover transition-all duration-300 cursor-pointer group border border-transparent hover:border-layout-divider"
        aria-label="Benachrichtigungen anzeigen"
      >
        <Bell className={cn('w-5 h-5 transition-transform duration-300', unreadCount > 0 && 'group-hover:-rotate-12 group-hover:scale-110')} strokeWidth={2} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-semibold bg-astra-purple text-white rounded-full border-2 border-[#0f1220] shadow-[0_0_10px_rgba(75,70,200,0.75)] animate-in zoom-in duration-200">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed sm:absolute left-3 right-3 top-[86px] sm:top-auto sm:left-auto sm:right-0 sm:mt-2 sm:w-[390px] overflow-hidden rounded-2xl border border-[#2a2f45] bg-[#111523]/95 shadow-[0_24px_70px_rgba(0,0,0,0.55),0_0_0_1px_rgba(125,227,255,0.06)] backdrop-blur-xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="px-4 py-3 border-b border-[#252a42] bg-[linear-gradient(180deg,rgba(75,70,200,0.16)_0%,rgba(17,21,35,0)_100%)] flex items-center justify-between gap-3">
            <div className="min-w-0 flex items-center gap-3 text-white font-semibold">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-astra-purple/30 bg-astra-purple/10 shadow-[inset_0_0_0_1px_rgba(125,227,255,0.06)]">
                <MessageSquareText className="w-4 h-4 text-astra-cyan" />
              </div>
              <div className="min-w-0">
                <div className="truncate">Support-Antworten</div>
                <div className="text-[0.74rem] font-normal text-[#8a90ad]">
                  {unreadCount === 1 ? '1 neue Nachricht' : `${unreadCount} neue Nachrichten`}
                </div>
              </div>
            </div>
            <button
              onClick={handleMarkRead}
              disabled={markingRead || items.length === 0}
              className={cn(
                'relative inline-flex h-9 shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-lg border px-3 text-[0.78rem] font-semibold transition-all duration-300',
                markingRead
                  ? 'border-emerald-400/40 bg-emerald-400/12 text-emerald-200'
                  : items.length === 0
                    ? 'border-[#2a2f45] bg-[#171a2b] text-[#666d8c] cursor-not-allowed'
                    : 'border-[#3b4263] bg-[#171b2c] text-[#c8cee8] hover:-translate-y-0.5 hover:border-astra-purple/50 hover:bg-astra-purple/10 hover:text-white',
              )}
              title="Alle als gelesen markieren"
            >
              {markingRead ? <CircleCheck className="w-3.5 h-3.5 animate-in zoom-in duration-200" /> : <CheckCheck className="w-3.5 h-3.5" />}
              {markingRead ? 'Gelesen' : 'Lesen'}
            </button>
          </div>

          <div className="relative max-h-[60vh] overflow-auto">
            {markingRead && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#111523]/55 backdrop-blur-[2px] animate-in fade-in duration-150">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-400/12 text-emerald-200 shadow-[0_0_34px_rgba(52,211,153,0.22)] animate-in zoom-in-75 duration-300">
                  <CircleCheck className="h-7 w-7" />
                </div>
              </div>
            )}

            {loading && (
              <div className="px-4 py-6 text-[#8a90ad] text-sm">Lade Benachrichtigungen...</div>
            )}
            {error && (
              <div className="px-4 py-6 text-red-400 text-sm">{error}</div>
            )}
            {!loading && !error && items.length === 0 && (
              <div className="px-6 py-10 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#2a2f45] bg-[#171b2c] text-[#7d83a4]">
                  <CircleCheck className="h-5 w-5" />
                </div>
                <div className="text-sm font-semibold text-[#d6dbf0]">Alles gelesen</div>
                <div className="mt-1 text-[0.82rem] text-[#7d83a4]">Keine neuen Support-Antworten.</div>
              </div>
            )}
            {!loading && !error && items.length > 0 && (
              <ul className="divide-y divide-[#252a42]">
                {items.map((n, index) => (
                  <li
                    key={n.id}
                    className={cn(
                      'px-4 py-3 transition-all duration-500',
                      markingRead ? 'translate-x-5 opacity-0 blur-[1px]' : 'translate-x-0 opacity-100 hover:bg-[#1a1f35]',
                    )}
                    style={{ transitionDelay: markingRead ? `${index * 55}ms` : '0ms' }}
                  >
                    <a href={n.link?.href} className="block group/item">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-astra-purple/25 bg-astra-purple/10 transition-colors group-hover/item:border-astra-cyan/35 group-hover/item:bg-astra-cyan/10">
                          <MessageSquareText className="w-4 h-4 text-astra-purple" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-[0.9rem] text-white font-medium truncate">{n.title}</div>
                            <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#596189] opacity-0 transition-opacity group-hover/item:opacity-100" />
                          </div>
                          <div className="text-[0.85rem] text-[#a2a8c2] line-clamp-2 break-words">{n.message}</div>
                          <div className="text-[0.75rem] text-[#6d7395] mt-1">{new Date(n.createdAt).toLocaleString('de-DE')}</div>
                        </div>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
