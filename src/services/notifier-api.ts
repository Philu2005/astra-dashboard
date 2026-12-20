import { apiClient } from '@/lib/api-client';

export interface Subscription {
  platform: 'youtube' | 'twitch';
  channel_id: string;
  content_id: string;
  ping_role_id?: string;
  discord_channel_name?: string;
  content_name?: string;
}

export interface SubscriptionsResponse {
  success: boolean;
  subscriptions: Subscription[];
}

export interface SubscribePayload {
  platform: 'youtube' | 'twitch';
  channel_id: string;
  content_id: string;
  ping_role_id?: string;
}

class NotifierApiError extends Error {
  constructor(message: string, public readonly statusCode: number) {
    super(message);
    this.name = 'NotifierApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 401) {
    throw new NotifierApiError('Sitzung abgelaufen. Bitte erneut anmelden.', 401);
  }
  if (response.status === 403) {
    throw new NotifierApiError('Keine Berechtigung für diese Aktion.', 403);
  }
  if (response.status === 503) {
    throw new NotifierApiError('Astra ist derzeit nicht erreichbar.', 503);
  }
  if (!response.ok) {
    let message = 'Ein unerwarteter Fehler ist aufgetreten.';
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      else if (body?.detail) message = body.detail;
    } catch {
      // ignore
    }
    throw new NotifierApiError(message, response.status);
  }
  return response.json() as Promise<T>;
}

export const notifierApi = {
  async list(guildId: string): Promise<SubscriptionsResponse> {
    const res = await apiClient.get(`/notifier/${guildId}/subscriptions`);
    return handleResponse<SubscriptionsResponse>(res);
  },

  async getPlatformEnabled(guildId: string, platform: 'youtube' | 'twitch'): Promise<{ enabled: boolean }> {
    const res = await apiClient.get(`/notifier/${guildId}/platform/${platform}/enabled`);
    return handleResponse<{ enabled: boolean }>(res);
  },

  async subscribe(guildId: string, data: SubscribePayload): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/notifier/${guildId}/subscriptions`, data);
    return handleResponse<{ success: boolean }>(res);
  },

  async unsubscribe(guildId: string, data: { platform: string; channel_id: string; content_id: string }): Promise<{ success: boolean }> {
    const res = await apiClient.delete(`/notifier/${guildId}/subscriptions`, data);
    return handleResponse<{ success: boolean }>(res);
  },

  async setPlatformEnabled(guildId: string, platform: 'youtube' | 'twitch', enabled: boolean): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/notifier/${guildId}/platform/${platform}/enabled`, { enabled });
    return handleResponse<{ success: boolean }>(res);
  },

  // Attempts to resolve a human‑readable name for a subscription content id
  // Backend support is optional; if the endpoint is missing, callers should handle errors and keep the id as fallback
  async resolveContentName(
    guildId: string,
    platform: 'youtube' | 'twitch',
    contentId: string,
  ): Promise<{ name: string }> {
    const res = await apiClient.get(
      `/notifier/${guildId}/platform/${platform}/resolve?content_id=${encodeURIComponent(contentId)}`,
    );
    return handleResponse<{ name: string }>(res);
  },
};

export { NotifierApiError };
