import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { TicketMessage, TicketDetail } from '@/types/support';
import MessageBubble from '@/components/support/MessageBubble';
import {
  Ticket,
  Wrench,
  CheckCircle2,
  RefreshCw,
  Info,
  ArrowDown,
} from 'lucide-react';

interface MessageListProps {
  messages: TicketMessage[];
  currentUserId?: string | null;
  adminView?: boolean;
  ticket?: TicketDetail | null;
  userJustSent?: boolean;
  onScrolledToBottom?: () => void;
}

function isAtBottom(el: HTMLElement, tolerance = 48) {
  return el.scrollHeight - el.scrollTop - el.clientHeight <= tolerance;
}

const SystemMessage: React.FC<{ message: TicketMessage }> = ({ message }) => {
  const iconMap: Record<string, React.ElementType> = {
    ticket_created: Ticket,
    ticket_resolved: CheckCircle2,
    ticket_reopened: RefreshCw,
    ticket_in_progress: Wrench,
  };

  const Icon = iconMap[message.event_type ?? ''] ?? Info;

  return (
      <div className="flex justify-center my-2 px-1">
        <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-full px-4 py-2 rounded-full border border-[#1e2235] bg-[#0d0f1a]/90 shadow-[0_0_0_1px_rgba(104,97,225,0.04)] text-center">
          <Icon className="w-3.5 h-3.5 text-[#7c78c9] shrink-0" />
          <span className="text-[0.9rem] sm:text-[0.82rem] text-[#8a90ad] break-words">
          {message.message}
        </span>
          <span className="block sm:inline text-[0.78rem] sm:text-[0.72rem] text-[#5a6080] sm:ml-1 w-full sm:w-auto">
          {new Date(message.created_at).toLocaleString('de-DE')}
        </span>
        </div>
      </div>
  );
};

const OpeningPost: React.FC<{
  message: TicketMessage;
  ticket?: TicketDetail | null;
}> = ({ message, ticket }) => {
  return (
      <div className="mb-3 min-w-0">
        <div className="rounded-2xl border border-[#5b4cc8]/30 bg-[linear-gradient(135deg,rgba(75,70,200,0.08)_0%,rgba(125,227,255,0.04)_100%)] overflow-hidden shadow-[0_0_0_1px_rgba(104,97,225,0.1)]">
          <div className="px-4 sm:px-5 py-3 border-b border-[#5b4cc8]/20 bg-[linear-gradient(180deg,rgba(75,70,200,0.12)_0%,rgba(75,70,200,0)_100%)] flex flex-wrap items-center gap-3">
            <span className="text-lg">📋</span>

            <div className="flex-1 min-w-0">
              <h3 className="text-[#c4b5fd] font-semibold text-[0.95rem]">
                Ursprüngliche Anfrage
              </h3>
            </div>

            <span className="text-[0.72rem] text-[#8a90ad]">
            {new Date(message.created_at).toLocaleString('de-DE')}
          </span>
          </div>

          <div className="px-4 sm:px-5 py-4">
            {ticket && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-3 text-[0.82rem] text-[#9ca2bd]">
              <span className="font-medium text-[#d6dbf0] break-words">
                {ticket.subject}
              </span>
                  <span>#{ticket.ticket_number}</span>
                  <span>{ticket.category}</span>
                  <span>{message.author_name}</span>
                </div>
            )}

            <p className="text-[0.95rem] text-[#d6dbf0] whitespace-pre-wrap leading-relaxed break-words">
              {message.message}
            </p>
          </div>
        </div>
      </div>
  );
};

export const MessageList: React.FC<MessageListProps> = ({
                                                          messages,
                                                          currentUserId,
                                                          adminView,
                                                          ticket,
                                                          userJustSent,
                                                          onScrolledToBottom,
                                                        }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wasAtBottomRef = useRef(true);
  const prevMessageCountRef = useRef(0);
  const initialScrollDoneRef = useRef(false);
  const activeTicketIdRef = useRef<number | string | null>(null);
  const onScrolledToBottomRef = useRef(onScrolledToBottom);

  const [newMsgCount, setNewMsgCount] = useState(0);

  // Keep the latest callback without re-registering the scroll listener on every render.
  onScrolledToBottomRef.current = onScrolledToBottom;

  const lastMessageKey = useMemo(
      () => messages.map((message) => message.id).join(','),
      [messages],
  );

  const notifyScrolledToBottom = useCallback(() => {
    onScrolledToBottomRef.current?.();
  }, []);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = containerRef.current;
    if (!el) return;

    el.scrollTo({
      top: el.scrollHeight,
      behavior,
    });

    wasAtBottomRef.current = true;
    setNewMsgCount(0);
    notifyScrolledToBottom();
  }, [notifyScrolledToBottom]);

  // Register the listener once. Only the message pane itself is scrollable.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleScroll = () => {
      const atBottom = isAtBottom(el);
      wasAtBottomRef.current = atBottom;

      if (atBottom) {
        setNewMsgCount(0);
        notifyScrolledToBottom();
      }
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    wasAtBottomRef.current = isAtBottom(el);

    return () => {
      el.removeEventListener('scroll', handleScroll);
    };
  }, [notifyScrolledToBottom]);

  // Reset the initial-scroll state when the selected ticket changes.
  // useLayoutEffect runs after the messages have been rendered but before paint.
  useLayoutEffect(() => {
    const currentTicketId = ticket?.id ?? null;

    if (activeTicketIdRef.current !== currentTicketId) {
      activeTicketIdRef.current = currentTicketId;
      initialScrollDoneRef.current = false;
      prevMessageCountRef.current = 0;
      wasAtBottomRef.current = true;
      setNewMsgCount(0);
    }

    const el = containerRef.current;
    if (!el) return;

    if (messages.length === 0) {
      initialScrollDoneRef.current = false;
      prevMessageCountRef.current = 0;
      setNewMsgCount(0);
      return;
    }

    // Always open a ticket at the newest message.
    if (!initialScrollDoneRef.current) {
      el.scrollTop = el.scrollHeight;
      initialScrollDoneRef.current = true;
      prevMessageCountRef.current = messages.length;
      wasAtBottomRef.current = true;
      return;
    }

    const previousCount = prevMessageCountRef.current;
    const currentCount = messages.length;
    const addedMessages = Math.max(0, currentCount - previousCount);
    const hasNewMessages = addedMessages > 0;

    prevMessageCountRef.current = currentCount;

    // A message sent by the current user always moves the conversation to the bottom.
    if (userJustSent) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: 'smooth',
      });
      wasAtBottomRef.current = true;
      setNewMsgCount(0);
      notifyScrolledToBottom();
      return;
    }

    // Keep following the conversation only if the reader was already at the bottom.
    if (hasNewMessages && wasAtBottomRef.current) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: 'smooth',
      });
      setNewMsgCount(0);
      return;
    }

    // If the reader is viewing older messages, preserve their position and show a counter.
    if (hasNewMessages) {
      setNewMsgCount((previous) => previous + addedMessages);
    }
  }, [
    lastMessageKey,
    messages.length,
    ticket?.id,
    userJustSent,
    notifyScrolledToBottom,
  ]);

  return (
      <div className="relative flex-[1_1_0%] min-h-0 min-w-0 overflow-hidden">
        <div
            ref={containerRef}
            className="absolute inset-0 min-h-0 min-w-0 p-3 sm:p-5 space-y-3 overflow-y-auto overflow-x-hidden overscroll-y-contain touch-pan-y scrollbar-hide"
            data-testid="messages-container"
        >
          {messages.map((message) => {
            if (message.message_type === 'system') {
              return <SystemMessage key={message.id} message={message} />;
            }

            if (
                message.event_type === 'ticket_created' &&
                message.message_type === 'user'
            ) {
              return (
                  <OpeningPost
                      key={message.id}
                      message={message}
                      ticket={ticket}
                  />
              );
            }

            const isOwn = currentUserId
                ? String(message.author_id) === String(currentUserId)
                : false;

            const align = isOwn ? 'right' : 'left';
            const highlight = adminView ? message.is_admin : isOwn;
            const badgeText =
                message.message_type === 'support' || message.is_admin
                    ? 'Astra Support'
                    : undefined;

            return (
                <MessageBubble
                    key={message.id}
                    authorName={message.author_name}
                    createdAt={message.created_at}
                    message={message.message}
                    align={align as 'left' | 'right'}
                    highlight={!!highlight}
                    badgeText={badgeText}
                />
            );
          })}
        </div>

        {newMsgCount > 0 && (
            <button
                type="button"
                onClick={() => scrollToBottom()}
                className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 max-w-[calc(100%-1.5rem)] px-4 py-2 rounded-full border border-[#4b46c8]/40 bg-[#131625]/95 backdrop-blur-sm text-[0.82rem] text-[#c4b5fd] shadow-[0_4px_16px_rgba(0,0,0,0.4)] hover:bg-[#1a1d30] hover:border-[#4b46c8]/60 transition-all duration-200 z-10"
            >
          <span className="truncate">
            {newMsgCount === 1
                ? 'Neue Nachricht'
                : `${newMsgCount} neue Nachrichten`}
          </span>
              <span aria-hidden="true">·</span>
              <ArrowDown className="w-3.5 h-3.5 shrink-0" />
              <span className="shrink-0">Nach unten</span>
            </button>
        )}
      </div>
  );
};

export default MessageList;
