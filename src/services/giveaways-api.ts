import { apiClient } from '@/lib/api-client';

export interface Giveaway {
  id: string;
  channel_id: string;
  message_id?: string;
  prize: string;
  description?: string;
  winner_count: number;
  winners?: number;
  ends_at: string | number;
  ended: boolean;
  winner_list?: string[];
  participant_count?: number;
  created_at?: string;
  role_name?: string;
  level?: number;
  messages_required?: number;
  duration_seconds?: number;
}

export interface GiveawaysResponse {
  success: boolean;
  giveaways: Giveaway[];
}

export interface GiveawayDetailResponse {
  success: boolean;
  giveaway: Giveaway;
}

export interface GiveawayCreatePayload {
  channel_id: string;
  prize: string;
  winners?: number;
  duration_seconds?: number;
  ends_at?: string;
  role_name?: string;
  level?: number;
  messages_required?: number;
}

class GiveawaysApiError extends Error {
  constructor(message: string, public readonly statusCode: number) {
    super(message);
    this.name = 'GiveawaysApiError';
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 401) {
    throw new GiveawaysApiError('Sitzung abgelaufen. Bitte erneut anmelden.', 401);
  }
  if (response.status === 403) {
    throw new GiveawaysApiError('Keine Berechtigung für diese Aktion.', 403);
  }
  if (response.status === 503) {
    throw new GiveawaysApiError('Astra ist derzeit nicht erreichbar.', 503);
  }
  if (!response.ok) {
    let message = 'Ein unerwarteter Fehler ist aufgetreten.';
    try {
      const body = await response.json();
      if (body?.error) message = body.error;
      else if (body?.detail) message = body.detail;
      else if (body?.code) {
        const messages: Record<string, string> = {
          invalid_payload: 'Die Angaben für das Gewinnspiel sind ungültig.',
          invalid_time: 'Bitte gib eine gültige Laufzeit oder Endzeit an.',
          end_time_must_be_future: 'Der Endzeitpunkt muss in der Zukunft liegen.',
          already_ended: 'Dieses Gewinnspiel wurde bereits beendet.',
          still_active: 'Das Gewinnspiel läuft noch und kann noch nicht neu ausgelost werden.',
          no_entries: 'Es gibt keine Teilnahmen für dieses Gewinnspiel.',
          no_valid_entries: 'Es gibt keine gültigen Teilnehmer für eine erneute Auslosung.',
          not_found: 'Das Gewinnspiel wurde nicht gefunden.',
        };
        message = messages[body.code] || message;
      }
    } catch {
      // ignore
    }
    throw new GiveawaysApiError(message, response.status);
  }
  return response.json() as Promise<T>;
}

export const giveawaysApi = {
  async listActive(guildId: string): Promise<GiveawaysResponse> {
    const res = await apiClient.get(`/giveaways/${guildId}/active`);
    return handleResponse<GiveawaysResponse>(res);
  },

  async listEnded(guildId: string): Promise<GiveawaysResponse> {
    const res = await apiClient.get(`/giveaways/${guildId}/ended`);
    return handleResponse<GiveawaysResponse>(res);
  },

  async detail(guildId: string, messageId: string): Promise<GiveawayDetailResponse> {
    const res = await apiClient.get(`/giveaways/${guildId}/${messageId}`);
    return handleResponse<GiveawayDetailResponse>(res);
  },

  async create(guildId: string, data: GiveawayCreatePayload): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/giveaways/${guildId}`, data);
    return handleResponse<{ success: boolean }>(res);
  },

  async end(guildId: string, messageId: string): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/giveaways/${guildId}/${messageId}/end`);
    return handleResponse<{ success: boolean }>(res);
  },

  async cancel(guildId: string, messageId: string): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/giveaways/${guildId}/${messageId}/cancel`);
    return handleResponse<{ success: boolean }>(res);
  },

  async reroll(guildId: string, messageId: string): Promise<{ success: boolean }> {
    const res = await apiClient.post(`/giveaways/${guildId}/${messageId}/reroll`);
    return handleResponse<{ success: boolean }>(res);
  },
};

export { GiveawaysApiError };
