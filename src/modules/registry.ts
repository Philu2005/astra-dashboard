import { ShieldCheck, Settings2, FileWarning, NotebookPen, Ticket, LayoutPanelTop, Inbox, BookOpen, LayoutDashboard, UserPlus } from 'lucide-react';
import { Sparkles, Mic, Hash, Tag, Cake, Target, SmilePlus, DoorOpen, Gift, Archive, Bell, ListChecks } from 'lucide-react';

// Module categories are derived from actually available functionality.
export type ModuleCategory =
  | 'Moderation & Sicherheit'
  | 'Rollen & Verwaltung'
  | 'Community & Engagement'
  | 'Benachrichtigungen'
  | 'Server-Tools';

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
    category: 'Rollen & Verwaltung',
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
    category: 'Rollen & Verwaltung',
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
    category: 'Rollen & Verwaltung',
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
    category: 'Moderation & Sicherheit',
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
        id: 'autoreact',
        name: 'AutoReact',
        path: 'autoreact',
        icon: SmilePlus,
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
  {
    key: 'tempvoice',
    name: 'Temporary Voice',
    description:
      'Konfiguriere automatisch erstellte temporäre Sprachkanäle über einen Join-Hub.',
    category: 'Server-Tools',
    buildPath: (guildId: string) => `/servers/${guildId}/modules/tempvoice`,
    icon: Mic,
    subpages: [
      { id: 'overview', name: 'Übersicht', path: 'overview', icon: LayoutDashboard },
      { id: 'manage', name: 'Einstellungen', path: 'manage', icon: Settings2 },
    ],
  },
  {
    key: 'counting',
    name: 'Counting',
    description:
      'Verwalte den Zählkanal deines Servers.',
    category: 'Community & Engagement',
    buildPath: (guildId: string) => `/servers/${guildId}/modules/counting`,
    icon: Hash,
    subpages: [
      { id: 'overview', name: 'Übersicht', path: 'overview', icon: LayoutDashboard },
      { id: 'manage', name: 'Einstellungen', path: 'manage', icon: Settings2 },
    ],
  },
  {
    key: 'tags',
    name: 'Tags',
    description:
      'Erstelle und verwalte benutzerdefinierte Textantworten (Custom Commands).',
    category: 'Server-Tools',
    buildPath: (guildId: string) => `/servers/${guildId}/modules/tags`,
    icon: Tag,
    subpages: [
      { id: 'overview', name: 'Übersicht', path: 'overview', icon: LayoutDashboard },
      { id: 'manage', name: 'Verwalten', path: 'manage', icon: ListChecks },
    ],
  },
  {
    key: 'birthday',
    name: 'Birthday',
    description:
      'Konfiguriere automatische Geburtstagsnachrichten für deinen Server.',
    category: 'Community & Engagement',
    buildPath: (guildId: string) => `/servers/${guildId}/modules/birthday`,
    icon: Cake,
    subpages: [
      { id: 'overview', name: 'Übersicht', path: 'overview', icon: LayoutDashboard },
      { id: 'manage', name: 'Einstellungen', path: 'manage', icon: Settings2 },
    ],
  },
  {
    key: 'goals',
    name: 'Community Goals',
    description:
      'Erstelle serverweite Ziele mit Bedingungen und optionalen Belohnungen.',
    category: 'Community & Engagement',
    buildPath: (guildId: string) => `/servers/${guildId}/modules/goals`,
    icon: Target,
    subpages: [
      { id: 'overview', name: 'Übersicht', path: 'overview', icon: LayoutDashboard },
      { id: 'manage', name: 'Verwalten', path: 'manage', icon: ListChecks },
    ],
  },
  {
    key: 'welcome',
    name: 'Welcome & Leave',
    description:
      'Konfiguriere automatische Begrüßungs- und Verabschiedungsnachrichten.',
    category: 'Community & Engagement',
    buildPath: (guildId: string) => `/servers/${guildId}/modules/welcome`,
    icon: DoorOpen,
    subpages: [
      { id: 'overview', name: 'Übersicht', path: 'overview', icon: LayoutDashboard },
      { id: 'manage', name: 'Einstellungen', path: 'manage', icon: Settings2 },
    ],
  },
  {
    key: 'giveaways',
    name: 'Giveaways',
    description:
      'Erstelle und verwalte Gewinnspiele für deinen Server.',
    category: 'Community & Engagement',
    buildPath: (guildId: string) => `/servers/${guildId}/modules/giveaways`,
    icon: Gift,
    subpages: [
      { id: 'overview', name: 'Übersicht', path: 'overview', icon: LayoutDashboard },
      { id: 'manage', name: 'Verwalten', path: 'manage', icon: ListChecks },
    ],
  },
  {
    key: 'backups',
    name: 'Backups',
    description:
      'Erstelle und verwalte Server-Backups.',
    category: 'Server-Tools',
    buildPath: (guildId: string) => `/servers/${guildId}/modules/backups`,
    icon: Archive,
    subpages: [
      { id: 'overview', name: 'Übersicht', path: 'overview', icon: LayoutDashboard },
      { id: 'manage', name: 'Verwalten', path: 'manage', icon: ListChecks },
      { id: 'import-export', name: 'Import/Export', path: 'import-export', icon: Archive },
    ],
  },
  {
    key: 'notifier',
    name: 'YouTube & Twitch',
    description:
      'Erhalte Benachrichtigungen bei neuen Videos oder Livestreams.',
    category: 'Benachrichtigungen',
    buildPath: (guildId: string) => `/servers/${guildId}/modules/notifier`,
    icon: Bell,
    subpages: [
      { id: 'overview', name: 'Übersicht', path: 'overview', icon: LayoutDashboard },
      { id: 'manage', name: 'Einstellungen', path: 'manage', icon: Settings2 },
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
