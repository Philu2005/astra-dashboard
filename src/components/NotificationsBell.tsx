import React, { useState, useRef, useEffect } from 'react';
import { Bell, MessageSquareText, CheckCheck } from 'lucide-react';
import { useSupportNotifications } from '@/hooks/useSupportNotifications';

export const NotificationsBell: React.FC = () => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { items, unreadCount, loading, error, markAllRead } = useSupportNotifications({ intervalMs: 30000, recentTickets: 5 });

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative p-2.5 rounded-lg text-[#a2a8c2] hover:text-white hover:bg-layout-hover transition-all duration-300 cursor-pointer group border border-transparent hover:border-layout-divider"
        aria-label="Benachrichtigungen anzeigen"
      >
        <Bell className="w-5 h-5" strokeWidth={2} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-semibold bg-astra-purple text-white rounded-full border-2 border-[#0f1220] shadow-[0_0_10px_rgba(75,70,200,0.75)]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed sm:absolute left-3 right-3 top-[86px] sm:top-auto sm:left-auto sm:right-0 sm:mt-2 sm:w-[360px] bg-[#161a2d] border border-layout-divider rounded-2xl shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="px-4 py-3 border-b border-layout-divider flex items-center justify-between">
            <div className="flex items-center gap-2 text-white font-semibold">
              <MessageSquareText className="w-4 h-4 text-astra-cyan" />
              <span>Support-Antworten</span>
            </div>
            <button
              onClick={() => { markAllRead(); setOpen(false); }}
              className="inline-flex items-center gap-1.5 text-[0.78rem] px-2 py-1 rounded-md border border-[#2a2f45] text-[#9aa1c0] hover:bg-layout-hover hover:text-[#d6dbf0]"
              title="Alle als gelesen markieren"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Lesen
            </button>
          </div>

          <div className="max-h-[60vh] overflow-auto">
            {loading && (
              <div className="px-4 py-6 text-[#8a90ad] text-sm">Lade Benachrichtigungen…</div>
            )}
            {error && (
              <div className="px-4 py-6 text-red-400 text-sm">{error}</div>
            )}
            {!loading && !error && items.length === 0 && (
              <div className="px-4 py-6 text-[#8a90ad] text-sm">Keine neuen Antworten.</div>
            )}
            {!loading && !error && items.length > 0 && (
              <ul className="divide-y divide-[#252a42]">
                {items.map((n) => (
                  <li key={n.id} className="px-4 py-3 hover:bg-[#1a1f35] transition-colors">
                    <a href={n.link?.href} className="block">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5">
                          <MessageSquareText className="w-4 h-4 text-astra-purple" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[0.9rem] text-white font-medium truncate">{n.title}</div>
                          <div className="text-[0.85rem] text-[#a2a8c2] line-clamp-2 break-words">{n.message}</div>
                          <div className="text-[0.75rem] text-[#6d7395] mt-1">{new Date(n.createdAt).toLocaleString()}</div>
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
