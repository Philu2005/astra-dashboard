export type NotificationLevel = 'info' | 'success' | 'warning' | 'error' | 'update';

export type NotificationType = 'support-reply';

export interface SupportReplyNotification {
  id: string; // unique per message (e.g., `${ticketId}-${messageId}`)
  type: 'support-reply';
  level: 'info';
  tenantId?: string;
  userId: string; // recipient user id
  title: string;
  message: string;
  link?: { label: string; href: string };
  source: 'support';
  createdAt: string; // ISO timestamp of reply
  readAt?: string | null;
  meta: {
    supportThreadId: number;
    authorId: string;
    authorName?: string;
  };
}

export type AnyNotification = SupportReplyNotification;
