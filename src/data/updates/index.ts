import { dashboardArticle } from './articles/dashboard';
import { documentationArticle } from './articles/documentation';
import { statusPageArticle } from './articles/status-page';
import { dashboardNavigationArticle } from './articles/dashboard-navigation';
import { dashboardControlsArticle } from './articles/dashboard-controls';
import { UpdateEntry } from './types';

export type { UpdateEntry, UpdateCategory, UpdateSection } from './types';

export const updatesContent: UpdateEntry[] = [
  dashboardArticle,
  dashboardNavigationArticle,
  dashboardControlsArticle,
  documentationArticle,
  statusPageArticle,
];
