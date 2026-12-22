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

  useEffect(() => {
    if (!storageKey) {
      setLastSeen(null);
      return;
    }

    try {
      setLastSeen(localStorage.getItem(storageKey));
    } catch {
      setLastSeen(null);
    }
  }, [storageKey]);

  const update = useCallback((iso: string) => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, iso);
      setLastSeen(iso);
    } catch {}
  }, [storageKey]);

  return { lastSeen, setLastSeen: update } as const;
}

function usePersistentReadIds(userId: string | null) {
  const storageKey = userId ? `supportNotif:readIds:${userId}` : null;
  const readIdsRef = useRef<Set<string>>(new Set());
  const [readIds, setReadIds] = useState<Set<string>>(() => {
    if (!storageKey) return new Set();
    try {
      const raw = localStorage.getItem(storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      const initial = new Set(Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []);
      readIdsRef.current = initial;
      return initial;
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    if (!storageKey) {
      setReadIds(new Set());
      return;
    }

    try {
      const raw = localStorage.getItem(storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      const next = new Set(Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []);
      readIdsRef.current = next;
      setReadIds(next);
    } catch {
      readIdsRef.current = new Set();
      setReadIds(new Set());
    }
  }, [storageKey]);

  const addReadId = useCallback((id: string) => {
    if (!storageKey) return;

    const next = new Set(readIdsRef.current);
    next.add(id);
    const serialized = Array.from(next).slice(-200);
    const persisted = new Set(serialized);

    try {
      localStorage.setItem(storageKey, JSON.stringify(serialized));
    } catch {}

    readIdsRef.current = persisted;
    setReadIds(persisted);
  }, [storageKey]);

  const clearReadIds = useCallback(() => {
    if (!storageKey) return;
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    const empty = new Set<string>();
    readIdsRef.current = empty;
    setReadIds(empty);
  }, [storageKey]);

  return { readIds, addReadId, clearReadIds } as const;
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
  const { readIds, addReadId, clearReadIds } = usePersistentReadIds(currentUserId);
  const [items, setItems] = useState<SupportReplyNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const interval = options?.intervalMs ?? 30000;
  const takeTickets = options?.recentTickets ?? 5;

  const fetchOnce = useCallback(async (options?: { silent?: boolean }) => {
    if (!authenticated || !currentUserId) return;
    if (!options?.silent) setLoading(true);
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
          const notification = toNotification(currentUserId, td, msg);
          if (readIds.has(notification.id)) continue;
          notifs.push(notification);
        }
      }
      // Newest first
      notifs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setItems((prev) => {
        const prevSignature = prev.map((item) => item.id).join('|');
        const nextSignature = notifs.map((item) => item.id).join('|');
        return prevSignature === nextSignature ? prev : notifs;
      });
      setError(null);
    } catch (e: any) {
      setError(e.message || 'Benachrichtigungen konnten nicht geladen werden');
    } finally {
      if (!options?.silent) setLoading(false);
    }
  }, [authenticated, currentUserId, lastSeen, readIds, takeTickets]);

  useEffect(() => {
    // Initial fetch
    fetchOnce();
    // Polling
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (authenticated && currentUserId) {
      timerRef.current = window.setInterval(() => {
        fetchOnce({ silent: true });
      }, interval) as unknown as number;
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [authenticated, currentUserId, interval, fetchOnce]);

  useEffect(() => {
    if (!authenticated || !currentUserId) return;

    const refetchWhenVisible = () => {
      if (document.visibilityState === 'visible') {
        fetchOnce({ silent: true });
      }
    };

    const refetchOnFocus = () => fetchOnce({ silent: true });

    window.addEventListener('focus', refetchOnFocus);
    document.addEventListener('visibilitychange', refetchWhenVisible);
    return () => {
      window.removeEventListener('focus', refetchOnFocus);
      document.removeEventListener('visibilitychange', refetchWhenVisible);
    };
  }, [authenticated, currentUserId, fetchOnce]);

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
    clearReadIds();
    setItems([]);
  }, [clearReadIds, items, setLastSeen]);

  const markRead = useCallback((notificationId: string) => {
    addReadId(notificationId);
    setItems((prev) => prev.filter((item) => item.id !== notificationId));
  }, [addReadId]);

  return useMemo(
    () => ({ items, unreadCount, loading, error, lastSeen, markAllRead, markRead, refetch: fetchOnce }),
    [items, unreadCount, loading, error, lastSeen, markAllRead, markRead, fetchOnce],
  );
}
