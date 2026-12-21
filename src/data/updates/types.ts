export type UpdateCategory =
  | 'Dashboard'
  | 'Dokumentation'
  | 'Status'
  | 'Features'
  | 'Moderation'
  | 'Community'
  | 'Improvements'
  | 'Automation'
  | 'Ticketsystem'
  | 'Backups'
  | 'Economy'
  | 'Update'
  | 'Spiele';

export interface UpdateSection {
  title: string;
  content: string;
  list?: string[];
}

export interface UpdateEntry {
  id: string;
  title: string;
  description: string;
  category: UpdateCategory;
  date: string;
  illustration: string;
  isFeatured?: boolean;
  tags: string[];
  detailHeadline: string;
  detailIntro: string;
  author?: {
    name: string;
    role: string;
  };
  sections: UpdateSection[];
  highlights: string[];
  closingSentence: string;
  readTime?: string;
  scheduledDate?: string;
}
