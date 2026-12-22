import React, { useEffect, useRef, useState } from 'react';
import { Bell, Check, CheckCheck, CircleCheck, ExternalLink, MessageSquareText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSupportNotifications } from '@/hooks/useSupportNotifications';
import { cn } from '@/lib/utils';

export const NotificationsBell: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [markingRead, setMarkingRead] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { items, unreadCount, loading, error, markAllRead, markRead } = useSupportNotifications({ intervalMs: 3000, recentTickets: 12 });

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

  const handleNotificationClick = (event: React.MouseEvent<HTMLAnchorElement>, notificationId: string, href?: string) => {
    event.preventDefault();
    markRead(notificationId);
    setOpen(false);
    if (href) {
      navigate(href);
    }
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'group relative grid h-10 w-10 place-items-center rounded-xl border transition-all duration-300',
          open
            ? 'border-[#4f58d8]/60 bg-[#1a1f3a] text-white shadow-[0_0_0_1px_rgba(125,227,255,0.08),0_12px_30px_rgba(0,0,0,0.26)]'
            : 'border-transparent text-[#a2a8c2] hover:border-[#303752] hover:bg-[#171b2c] hover:text-white',
        )}
        aria-label="Benachrichtigungen anzeigen"
      >
        <Bell className={cn('w-5 h-5 transition-transform duration-300', unreadCount > 0 && 'group-hover:-rotate-12 group-hover:scale-110')} strokeWidth={2} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full border-2 border-[#0f1220] bg-[#6f68ff] text-[10px] font-bold text-white shadow-[0_0_16px_rgba(111,104,255,0.72)] astra-notification-badge">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="astra-notification-panel fixed sm:absolute left-3 right-3 top-[86px] sm:top-auto sm:left-auto sm:right-0 sm:mt-3 sm:w-[360px] overflow-hidden rounded-2xl border border-[#2b324d] bg-[#101421]/95 shadow-[0_24px_70px_rgba(0,0,0,0.58),0_0_0_1px_rgba(255,255,255,0.04)_inset] backdrop-blur-2xl z-50">
          <div className="h-0.5 bg-[linear-gradient(90deg,#7de3ff_0%,#6f68ff_46%,#34d399_100%)]" />
          <div className="astra-notification-header px-3.5 py-3 border-b border-[#252c46] bg-[linear-gradient(180deg,rgba(24,30,52,0.98)_0%,rgba(16,20,33,0.94)_100%)] flex items-center justify-between gap-3">
            <div className="min-w-0 flex items-center gap-3 text-white font-semibold">
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#35405f] bg-[#171d31] shadow-[0_12px_30px_rgba(0,0,0,0.22),0_0_0_1px_rgba(125,227,255,0.06)_inset]">
                <MessageSquareText className="w-3.5 h-3.5 text-astra-cyan" />
                {unreadCount > 0 && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#171d31] bg-[#34d399]" />}
              </div>
              <div className="min-w-0">
                <div className="truncate text-[0.9rem] tracking-[0.01em]">Support Inbox</div>
                <div className="mt-0.5 text-[0.7rem] font-normal text-[#8991b2]">
                  {unreadCount === 0 ? 'Keine neuen Antworten' : unreadCount === 1 ? '1 ungelesene Antwort' : `${unreadCount} ungelesene Antworten`}
                </div>
              </div>
            </div>
            <button
              onClick={handleMarkRead}
              disabled={markingRead || items.length === 0}
              className={cn(
                'relative inline-flex h-8 shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-xl border px-2.5 text-[0.74rem] font-semibold transition-all duration-300',
                markingRead
                  ? 'border-emerald-400/45 bg-emerald-400/12 text-emerald-200'
                  : items.length === 0
                    ? 'border-[#293049] bg-[#151a2c] text-[#626b8a] cursor-not-allowed'
                    : 'border-[#3a4362] bg-[#171d31] text-[#d7dcf3] shadow-[0_10px_24px_rgba(0,0,0,0.18)] hover:-translate-y-0.5 hover:border-[#6f68ff]/60 hover:bg-[#202641] hover:text-white',
              )}
              title="Alle als gelesen markieren"
            >
              {markingRead ? <CircleCheck className="w-3.5 h-3.5 animate-in zoom-in duration-200" /> : <CheckCheck className="w-3.5 h-3.5" />}
              {markingRead ? 'Gelesen' : 'Lesen'}
            </button>
          </div>

          <div className="relative max-h-[48vh] overflow-y-auto overscroll-contain scrollbar-hide bg-[linear-gradient(180deg,#101421_0%,#0d111d_100%)]">
            {markingRead && (
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#0d111d]/66 backdrop-blur-[3px] astra-notification-read-overlay">
                <div className="astra-notification-read-check flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/40 bg-[#10251f] text-emerald-200 shadow-[0_0_44px_rgba(52,211,153,0.24),0_0_0_1px_rgba(255,255,255,0.05)_inset]">
                  <Check className="h-8 w-8" />
                </div>
              </div>
            )}

            {loading && (
              <div className="px-4 py-5 text-sm text-[#8a90ad]">Lade Benachrichtigungen...</div>
            )}
            {error && (
              <div className="px-4 py-5 text-sm text-red-300">{error}</div>
            )}
            {!loading && !error && items.length === 0 && (
              <div className="astra-notification-empty px-5 py-8 text-center">
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#303753] bg-[#161c2f] text-[#8c95b6] shadow-[0_16px_34px_rgba(0,0,0,0.22)]">
                  <CircleCheck className="h-5 w-5" />
                </div>
                <div className="text-sm font-semibold text-[#e2e7fb]">Alles gelesen</div>
                <div className="mt-1 text-[0.82rem] text-[#8790ad]">Neue Support-Antworten erscheinen hier.</div>
              </div>
            )}
            {!loading && !error && items.length > 0 && (
              <ul className="p-1.5">
                {items.map((n, index) => (
                  <li
                    key={n.id}
                    className={cn(
                      'astra-notification-item rounded-xl border border-transparent transition-all duration-500',
                      markingRead ? 'translate-x-6 opacity-0 blur-[1px]' : 'translate-x-0 opacity-100 hover:border-[#2e3654] hover:bg-[#151b2d] hover:shadow-[0_14px_30px_rgba(0,0,0,0.18)]',
                    )}
                    style={{
                      animationDelay: `${90 + index * 45}ms`,
                      transitionDelay: markingRead ? `${index * 55}ms` : '0ms',
                    }}
                  >
                    <a href={n.link?.href} onClick={(event) => handleNotificationClick(event, n.id, n.link?.href)} className="block px-2.5 py-2.5 group/item">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#343c5c] bg-[#181e32] transition-all duration-300 group-hover/item:border-[#7de3ff]/35 group-hover/item:bg-[#13283a]">
                          <MessageSquareText className="w-3.5 h-3.5 text-[#7de3ff]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-[0.84rem] font-semibold text-[#f4f6ff] truncate">{n.title}</div>
                            <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#657093] opacity-0 transition-all duration-200 group-hover/item:translate-x-0.5 group-hover/item:opacity-100" />
                          </div>
                          <div className="mt-0.5 text-[0.8rem] leading-relaxed text-[#a8b0cc] line-clamp-2 break-words">{n.message}</div>
                          <div className="mt-1.5 flex items-center justify-between gap-3">
                            <span className="text-[0.68rem] text-[#697394]">{new Date(n.createdAt).toLocaleString('de-DE')}</span>
                            <span className="rounded-full border border-[#334061] bg-[#12182a] px-1.5 py-0.5 text-[0.64rem] font-medium text-[#95a1c5]">Support</span>
                          </div>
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
