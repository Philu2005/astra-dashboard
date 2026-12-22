import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supportApi } from '@/services/support-api';
import type { TicketDetail, TicketMessage } from '@/types/support';
import type { SupportReplyNotification } from '@/types/notifications';

function usePersistentLastSeen(userId: string | null) {
  const storageKey = userId ? `supportNotif:lastSeen:${userId}` : null;
  const [lastSeen, setLastSeen] = useState<string | null>(() => {
    if (!storageKey) return null;
    try {
      return localStorage.getItem(storageKey);
    } catch {
      return null;
    }
  });

  const update = useCallback((iso: string) => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, iso);
      setLastSeen(iso);
    } catch {}
  }, [storageKey]);

  return { lastSeen, setLastSeen: update } as const;
}

function isSupportReplyForUser(msg: TicketMessage, currentUserId: string | null): boolean {
  // Treat messages authored by support/admin as replies to the user (and not by the user themself)
  if (!msg) return false;
  if (currentUserId && msg.author_id === currentUserId) return false;
  return msg.message_type === 'support' || msg.is_admin === true;
}

function toNotification(currentUserId: string, ticket: TicketDetail, msg: TicketMessage): SupportReplyNotification {
  const title = 'Neue Antwort im Support-Thread';
  const preview = msg.message.length > 140 ? `${msg.message.slice(0, 140)}…` : msg.message;
  
  const href = `/support?ticket=${ticket.id}`;

  return {
    id: `${ticket.id}-${msg.id}`,
    type: 'support-reply',
    level: 'info',
    userId: currentUserId,
    title,
    message: preview,
    link: { label: 'Thread öffnen', href },
    source: 'support',
    createdAt: msg.created_at,
    readAt: null,
    meta: {
      supportThreadId: ticket.id,
      authorId: msg.author_id,
      authorName: msg.author_name,
    },
  };
}

export function useSupportNotifications(options?: { intervalMs?: number; recentTickets?: number }) {
  const { user, authenticated } = useAuth();
  const currentUserId = user?.id ?? null;
  const { lastSeen, setLastSeen } = usePersistentLastSeen(currentUserId);
  const [items, setItems] = useState<SupportReplyNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const interval = options?.intervalMs ?? 30000;
  const takeTickets = options?.recentTickets ?? 5;

  const fetchOnce = useCallback(async () => {
    if (!authenticated || !currentUserId) return;
    setLoading(true);
    try {
      // Fetch the most recently updated tickets for the current user
      const summaries = await supportApi.listMyTickets({ limit: 10 });
      const top = summaries
        .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
        .slice(0, takeTickets);

      const details = await Promise.all(top.map(t => supportApi.getTicket(t.id)));
      const since = lastSeen ? new Date(lastSeen).getTime() : 0;

      const notifs: SupportReplyNotification[] = [];
      for (const td of details) {
        for (const msg of td.messages) {
          if (!isSupportReplyForUser(msg, currentUserId)) continue;
          const ts = new Date(msg.created_at).getTime();
          if (since && ts <= since) continue;
          notifs.push(toNotification(currentUserId, td, msg));
        }
      }
      // Newest first
      notifs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setItems(notifs);
      setError(null);
    } catch (e: any) {
      setError(e.message || 'Benachrichtigungen konnten nicht geladen werden');
    } finally {
      setLoading(false);
    }
  }, [authenticated, currentUserId, lastSeen, takeTickets]);

  useEffect(() => {
    // Initial fetch
    fetchOnce();
    // Polling
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (authenticated && currentUserId) {
      timerRef.current = window.setInterval(fetchOnce, interval) as unknown as number;
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [authenticated, currentUserId, interval, fetchOnce]);

  const unreadCount = items.length;

  const markAllRead = useCallback(() => {
    const newestReadAt = items.reduce((latest, item) => {
      const timestamp = new Date(item.createdAt).getTime();
      return Number.isFinite(timestamp) ? Math.max(latest, timestamp) : latest;
    }, 0);

    const readAtIso = newestReadAt > 0
      ? new Date(newestReadAt + 1).toISOString()
      : new Date().toISOString();

    setLastSeen(readAtIso);
    setItems([]);
  }, [items, setLastSeen]);

  return useMemo(() => ({ items, unreadCount, loading, error, lastSeen, markAllRead, refetch: fetchOnce }), [items, unreadCount, loading, error, lastSeen, markAllRead, fetchOnce]);
}
