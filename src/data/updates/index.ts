import { dashboardArticle } from './articles/dashboard';
import { documentationArticle } from './articles/documentation';
import { statusPageArticle } from './articles/status-page';
import { UpdateEntry } from './types';

export type { UpdateEntry, UpdateCategory, UpdateSection } from './types';

export const updatesContent: UpdateEntry[] = [
  dashboardArticle,
  documentationArticle,
  statusPageArticle,
];
