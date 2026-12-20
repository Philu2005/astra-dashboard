import { apiClient } from '@/lib/api-client';

export interface WelcomeConfig {
  success: boolean;
  enabled: boolean;
  channel_id: string | null;
  message: string | null;
  use_embed: boolean;
}

export interface LeaveConfig {
  success: boolean;
  enabled: boolean;
  channel_id: string | null;
  message: string | null;
  use_embed: boolean;
}

class WelcomeApiError extends Error {
  constructor(message: string, public readonly statusCode: number) {
    super(message);
    this.name = 'WelcomeApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 401) {
    throw new WelcomeApiError('Sitzung abgelaufen. Bitte erneut anmelden.', 401);
  }
  if (response.status === 403) {
    throw new WelcomeApiError('Keine Berechtigung für diese Aktion.', 403);
  }
  if (response.status === 503) {
    throw new WelcomeApiError('Astra ist derzeit nicht erreichbar.', 503);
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
    throw new WelcomeApiError(message, response.status);
  }
  return response.json() as Promise<T>;
}

export const welcomeApi = {
  async getWelcome(guildId: string): Promise<WelcomeConfig> {
    const res = await apiClient.get(`/welcome/${guildId}`);
    return handleResponse<WelcomeConfig>(res);
  },

  async updateWelcome(guildId: string, data: Partial<Omit<WelcomeConfig, 'success'>>): Promise<{ success: boolean }> {
    const res = await apiClient.put(`/welcome/${guildId}`, data);
    return handleResponse<{ success: boolean }>(res);
  },

  async setWelcomeEnabled(guildId: string, enabled: boolean): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/welcome/${guildId}/enabled`, { enabled });
    return handleResponse<{ success: boolean }>(res);
  },

  async getLeave(guildId: string): Promise<LeaveConfig> {
    const res = await apiClient.get(`/leave/${guildId}`);
    return handleResponse<LeaveConfig>(res);
  },

  async updateLeave(guildId: string, data: Partial<Omit<LeaveConfig, 'success'>>): Promise<{ success: boolean }> {
    const res = await apiClient.put(`/leave/${guildId}`, data);
    return handleResponse<{ success: boolean }>(res);
  },

  async setLeaveEnabled(guildId: string, enabled: boolean): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/leave/${guildId}/enabled`, { enabled });
    return handleResponse<{ success: boolean }>(res);
  },
};

export { WelcomeApiError };
