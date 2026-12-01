import { LucideIcon } from 'lucide-react';

export type UpdateCategory = 'Features' | 'Moderation' | 'Dashboard' | 'Community' | 'Improvements' | 'All Updates';

export interface UpdateEntry {
  id: string;
  title: string;
  description: string;
  category: UpdateCategory;
  date?: string; // Only if known, otherwise omitted
  imageUrl?: string;
  illustration?: 'moderation' | 'tickets' | 'levels' | 'economy' | 'backups' | 'notifications';
  content?: string;
  isFeatured?: boolean;
}
