import { apiClient } from '@/lib/api-client';

export interface Subscription {
  id: string;
  platform: 'youtube' | 'twitch';
  platform_channel_id: string;
  platform_channel_name: string;
  discord_channel_id: string;
  enabled: boolean;
  custom_message?: string;
}

export interface SubscriptionsResponse {
  success: boolean;
  subscriptions: Subscription[];
}

export interface NotifierSettings {
  success: boolean;
  enabled: boolean;
}

export interface SubscribePayload {
  platform: 'youtube' | 'twitch';
  platform_channel_id: string;
  platform_channel_name?: string;
  discord_channel_id: string;
  custom_message?: string;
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
    const res = await apiClient.get(`/notifier/${guildId}`);
    return handleResponse<SubscriptionsResponse>(res);
  },

  async subscribe(guildId: string, data: SubscribePayload): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/notifier/${guildId}`, data);
    return handleResponse<{ success: boolean }>(res);
  },

  async unsubscribe(guildId: string, subscriptionId: string): Promise<{ success: boolean }> {
    const res = await apiClient.delete(`/notifier/${guildId}/${subscriptionId}`);
    return handleResponse<{ success: boolean }>(res);
  },

  async setEnabled(guildId: string, subscriptionId: string, enabled: boolean): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/notifier/${guildId}/${subscriptionId}/enabled`, { enabled });
    return handleResponse<{ success: boolean }>(res);
  },
};

export { NotifierApiError };
