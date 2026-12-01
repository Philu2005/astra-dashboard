import { LucideIcon } from 'lucide-react';

export type UpdateCategory = 'Features' | 'Moderation' | 'Dashboard' | 'Community' | 'Improvements' | 'All Updates' | 'Automation' | 'Ticketsystem' | 'Backups' | 'Economy';

export interface UpdateSection {
  title: string;
  content: string;
}

export interface UpdateEntry {
  id: string;
  title: string;
  description: string; // Brief text for the card
  category: UpdateCategory;
  date?: string;
  illustration?: 'moderation' | 'tickets' | 'levels' | 'economy' | 'backups' | 'notifications' | 'automation' | 'dashboard';
  isFeatured?: boolean;
  tags?: string[];
  
  // Detail page content
  detailHeadline: string;
  detailIntro: string;
  sections: UpdateSection[];
  highlights: string[];
  closingSentence: string;
}
