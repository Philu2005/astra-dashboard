import { apiClient } from '@/lib/api-client';

export interface DayHistory {
  date: string;
  status: string;
  uptime_percent: number;
}

export interface ServiceStatus {
  id: number;
  name: string;
  description: string;
  service_type: string;
  current_status: string;
  uptime_percent: number;
  response_time_ms: number | null;
  last_check: string | null;
  daily_history: DayHistory[];
  sub_status?: string | null;
}

export interface OverallStatus {
  status: string;
  label: string;
  services: ServiceStatus[];
}

export interface Incident {
  id: number;
  service_name: string;
  title: string;
  status: string;
  started_at: string;
  resolved_at: string | null;
  description: string;
}

export interface StatusPageData {
  overall: OverallStatus;
  incidents: Incident[];
  last_updated: string | null;
}

const STATUS_REQUEST_TIMEOUT_MS = 1200;

export const statusApi = {
  async getStatusPage(): Promise<StatusPageData> {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), STATUS_REQUEST_TIMEOUT_MS);

    try {
      const res = await apiClient.get('/status/', { signal: controller.signal });
      if (!res.ok) throw new Error(`Status API error: ${res.status}`);
      return res.json();
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new Error('Status request timeout');
      }
      throw error;
    } finally {
      window.clearTimeout(timeoutId);
    }
  },
};
