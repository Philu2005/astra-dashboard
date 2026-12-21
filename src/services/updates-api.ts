import { apiClient } from '@/lib/api-client';
import type { UpdateEntry } from '@/data/updates/types';

let cachedUpdates: UpdateEntry[] | null = null;

export async function fetchAllUpdates(): Promise<UpdateEntry[]> {
  if (cachedUpdates) return cachedUpdates;
  const res = await apiClient.get('/updates');
  if (!res.ok) throw new Error('Failed to fetch updates');
  const data: UpdateEntry[] = await res.json();
  cachedUpdates = data;
  return data;
}

export async function fetchUpdate(id: string): Promise<UpdateEntry | null> {
  const res = await apiClient.get(`/updates/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Failed to fetch update');
  return res.json();
}

export function invalidateUpdatesCache(): void {
  cachedUpdates = null;
}
