import { ShieldCheck, Settings2, FileWarning, NotebookPen, Ticket, LayoutPanelTop, Inbox, BookOpen, LayoutDashboard, UserPlus } from 'lucide-react';
import { Sparkles } from 'lucide-react';

// Module categories are derived from actually available functionality.
// Per project constraints, only "Moderation" is guaranteed and verified.
export type ModuleCategory = 'Moderation' | 'Verwaltung';

export type ModuleSubpage = {
  id: string; // stable id within the module
  name: string;
  // relative path segment under the module base (e.g., "automod")
  path: string;
  icon?: React.ComponentType<{ className?: string }>;
};

export type ModuleMeta = {
  key: string; // unique key within all modules
  name: string;
  description: string;
  category: ModuleCategory;
  // Absolute or relative path below /servers/:guildId
  buildPath: (guildId: string) => string;
  // Icon component from lucide-react
  icon: React.ComponentType<{ className?: string }>;
  // Declarative list of subpages within the module (for navigation & breadcrumbs)
  subpages?: ModuleSubpage[];
};

// Central registry of modules visible in the dashboard.
// IMPORTANT: Do not add speculative entries here; only modules
// that are present/approved in the codebase.
export const modulesRegistry: ModuleMeta[] = [
  {
    key: 'levels',
    name: 'Levelsystem',
    description:
      'Aktiviere das Levelsystem, konfiguriere XP‑Boost/Meldungen und verwalte Level‑Rollen.',
    category: 'Verwaltung',
    buildPath: (guildId: string) => `/servers/${guildId}/modules/levels`,
    icon: Sparkles,
    subpages: [
      {
        id: 'overview',
        name: 'Übersicht',
        path: 'overview',
        icon: LayoutDashboard,
      },
      {
        id: 'settings',
        name: 'Einstellungen',
        path: 'settings',
        icon: Settings2,
      },
      {
        id: 'roles',
        name: 'Rollen',
        path: 'roles',
        icon: UserPlus,
      },
    ],
  },
  {
    key: 'tickets',
    name: 'Ticket-System',
    description:
      'Erstelle und verwalte ein Ticket-System mit Panels, Log-Kanälen und offenen Tickets.',
    category: 'Verwaltung',
    buildPath: (guildId: string) => `/servers/${guildId}/modules/tickets`,
    icon: Ticket,
    subpages: [
      {
        id: 'overview',
        name: 'Übersicht',
        path: 'overview',
        icon: LayoutDashboard,
      },
      {
        id: 'config',
        name: 'Konfiguration',
        path: 'config',
        icon: Settings2,
      },
      {
        id: 'panels',
        name: 'Panels',
        path: 'panels',
        icon: LayoutPanelTop,
      },
      {
        id: 'open',
        name: 'Offene Tickets',
        path: 'open',
        icon: Inbox,
      },
      {
        id: 'log',
        name: 'Ticket-Log',
        path: 'log',
        icon: BookOpen,
      },
    ],
  },
  {
    key: 'roles',
    name: 'Rollen-Management',
    description:
      'Verwalte automatische Rollenzuweisungen und erstelle Reaction-Role Panels.',
    category: 'Verwaltung',
    buildPath: (guildId: string) => `/servers/${guildId}/modules/roles`,
    icon: UserPlus,
    subpages: [
      {
        id: 'overview',
        name: 'Übersicht',
        path: 'overview',
        icon: LayoutDashboard,
      },
      {
        id: 'autorole',
        name: 'Autorole',
        path: 'autorole',
        icon: UserPlus,
      },
      {
        id: 'reactionroles',
        name: 'Reactionroles',
        path: 'reactionroles',
        icon: LayoutPanelTop,
      },
    ],
  },
  {
    key: 'moderation',
    name: 'Moderation',
    description:
      'Richte automatische Moderation ein, verwalte Verwarnungen und protokolliere Moderationsereignisse.',
    category: 'Moderation',
    buildPath: (guildId: string) => `/servers/${guildId}/modules/moderation`,
    icon: ShieldCheck,
    subpages: [
      {
        id: 'overview',
        name: 'Übersicht',
        path: 'overview',
        icon: LayoutDashboard,
      },
      {
        id: 'automod',
        name: 'AutoMod',
        path: 'automod',
        icon: Settings2,
      },
      {
        id: 'warnings',
        name: 'Verwarnungen',
        path: 'warnings',
        icon: FileWarning,
      },
      {
        id: 'modlog',
        name: 'Modlog',
        path: 'modlog',
        icon: NotebookPen,
      },
    ],
  },
];

export const categories: { id: 'all' | ModuleCategory; name: string }[] = [
  { id: 'all', name: 'Alle Module' },
  // Derive unique categories from registry to avoid empty placeholders
  ...Array.from(new Set(modulesRegistry.map((m) => m.category))).map((c) => ({ id: c, name: c })),
];

export const getModuleByKey = (key: string): ModuleMeta | undefined =>
  modulesRegistry.find((m) => m.key === key);
