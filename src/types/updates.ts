import { LucideIcon } from 'lucide-react';

export type UpdateCategory = 'Features' | 'Moderation' | 'Dashboard' | 'Community' | 'Improvements' | 'All Updates' | 'Automation' | 'Ticketsystem' | 'Backups' | 'Economy';

export interface UpdateSection {
  title: string;
  content: string;
  image?: string; // Optional image for this section
  list?: string[]; // Optional list for this section
}

export interface UpdateEntry {
  id: string;
  title: string;
  description: string;
  category: UpdateCategory;
  date: string;
  illustration: 'moderation' | 'tickets' | 'levels' | 'economy' | 'backups' | 'notifications' | 'automation' | 'dashboard';
  isFeatured?: boolean;
  tags: string[];
  
  // Detail page content
  detailHeadline: string;
  detailIntro: string;
  author?: {
    name: string;
    role: string;
    avatar?: string;
  };
  sections: UpdateSection[];
  highlights: string[];
  closingSentence: string;
  readTime?: string;
}
