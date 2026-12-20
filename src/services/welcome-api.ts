import { apiClient } from '@/lib/api-client';

export interface WelcomeConfig {
  success: boolean;
  channel_id: string | null;
  message: string | null;
  mode: 'banner' | 'embed';
}

export interface LeaveConfig {
  success: boolean;
  channel_id: string | null;
  message: string | null;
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
  // --- Welcome ---
  async getWelcome(guildId: string): Promise<WelcomeConfig> {
    const res = await apiClient.get(`/messages/${guildId}/welcome`);
    return handleResponse<WelcomeConfig>(res);
  },

  async updateWelcome(guildId: string, data: { channel_id?: string; message?: string; mode?: 'banner' | 'embed' }): Promise<{ success: boolean }> {
    const res = await apiClient.put(`/messages/${guildId}/welcome`, data);
    return handleResponse<{ success: boolean }>(res);
  },

  async deleteWelcome(guildId: string): Promise<{ success: boolean }> {
    const res = await apiClient.delete(`/messages/${guildId}/welcome`);
    return handleResponse<{ success: boolean }>(res);
  },

  async testWelcome(guildId: string, data?: { channel_id?: string; message?: string; mode?: string }): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/messages/${guildId}/welcome/test`, data ?? {});
    return handleResponse<{ success: boolean }>(res);
  },

  // --- Leave ---
  async getLeave(guildId: string): Promise<LeaveConfig> {
    const res = await apiClient.get(`/messages/${guildId}/leave`);
    return handleResponse<LeaveConfig>(res);
  },

  async updateLeave(guildId: string, data: { channel_id?: string; message?: string }): Promise<{ success: boolean }> {
    const res = await apiClient.put(`/messages/${guildId}/leave`, data);
    return handleResponse<{ success: boolean }>(res);
  },

  async deleteLeave(guildId: string): Promise<{ success: boolean }> {
    const res = await apiClient.delete(`/messages/${guildId}/leave`);
    return handleResponse<{ success: boolean }>(res);
  },

  async testLeave(guildId: string, data?: { channel_id?: string; message?: string }): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/messages/${guildId}/leave/test`, data ?? {});
    return handleResponse<{ success: boolean }>(res);
  },
};

export { WelcomeApiError };
