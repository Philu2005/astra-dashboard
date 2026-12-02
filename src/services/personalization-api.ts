import { apiClient } from '@/lib/api-client';
import type { PersonalizationData } from '@/types/personalization';

export interface OperationResult {
  success: boolean;
  applied?: boolean;
  discord_applied?: boolean;
  error?: string | null;
  discord_error?: string | null;
}

export class PersonalizationApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'PersonalizationApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 401) {
    throw new PersonalizationApiError('Sitzung abgelaufen. Bitte erneut anmelden.', 401);
  }
  if (response.status === 403) {
    throw new PersonalizationApiError('Keine Berechtigung für diese Aktion.', 403);
  }
  if (response.status === 503) {
    throw new PersonalizationApiError('Astra ist derzeit nicht erreichbar.', 503);
  }
  if (!response.ok) {
    let message = 'Ein unerwarteter Fehler ist aufgetreten.';
    try {
      const body = await response.json();
      if (body?.detail) {
        message = body.detail;
      }
    } catch {
      // JSON-Parsing fehlgeschlagen
    }
    throw new PersonalizationApiError(message, response.status);
  }
  return response.json() as Promise<T>;
}

export const personalizationApi = {
  async getPersonalization(guildId: string): Promise<PersonalizationData> {
    const res = await apiClient.get(`/personalization/${guildId}`);
    return handleResponse<PersonalizationData>(res);
  },

  async setNickname(guildId: string, nickname: string | null): Promise<OperationResult> {
    const res = await apiClient.put(`/personalization/${guildId}/name`, { nickname });
    return handleResponse<OperationResult>(res);
  },

  async uploadAvatar(guildId: string, file: File): Promise<OperationResult> {
    const formData = new FormData();
    formData.append('file', file);

    const base = apiClient.getBaseUrl();
    const response = await fetch(`${base}/personalization/${guildId}/avatar`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    return handleResponse<OperationResult>(response);
  },

  async uploadBanner(guildId: string, file: File): Promise<OperationResult> {
    const formData = new FormData();
    formData.append('file', file);

    const base = apiClient.getBaseUrl();
    const response = await fetch(`${base}/personalization/${guildId}/banner`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    return handleResponse<OperationResult>(response);
  },

  async deleteAvatar(guildId: string): Promise<OperationResult> {
    const res = await apiClient.delete(`/personalization/${guildId}/avatar`);
    return handleResponse<OperationResult>(res);
  },

  async deleteBanner(guildId: string): Promise<OperationResult> {
    const res = await apiClient.delete(`/personalization/${guildId}/banner`);
    return handleResponse<OperationResult>(res);
  },

  async resetAll(guildId: string): Promise<OperationResult> {
    const res = await apiClient.post(`/personalization/${guildId}/reset`);
    return handleResponse<OperationResult>(res);
  },

  imageUrl(guildId: string, kind: 'avatar' | 'banner'): string {
    const base = apiClient.getBaseUrl();
    return `${base}/personalization/${guildId}/image/${kind}`;
  },
};
