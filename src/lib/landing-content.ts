import {
  BookOpen,
  ChartSpline,
  Headset,
  Shield,
  Ticket,
  ClipboardList,
  Star,
  Trophy,
  UserPlus,
  Zap,
  Terminal,
  Users,
  ServerCog,
  Activity,
  Sparkles,
  MessageCircleQuestion,
  LucideIcon,
  Newspaper,
  LayoutDashboard,
  Files,
  Activity as StatusIcon,
  Scroll,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';

export type LandingNavItem = {
  label: string;
  href: string;
};

export type DropdownItem = {
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
  color?: string;
};

export type LandingFeature = {
  icon: LucideIcon;
  title: string;
  description: string;
  visual: {
    top: string;
    bottom: string;
  };
};

export type LandingStat = {
  label: string;
  value: number;
  suffix?: string;
  decimals?: number;
  display: string;
  icon: LucideIcon;
};

export const landingNavItems: LandingNavItem[] = [
  { label: 'Start', href: '/' },
  { label: 'Features', href: '/#features' },
  { label: 'Updates', href: '/updates' },
  { label: 'Dokumentation', href: '/docs' },
  { label: 'Status', href: '/status' },
  { label: 'Support', href: '/support' },
];

export const dropdownWissen: DropdownItem[] = [
  {
    label: 'Dokumentation',
    description: 'Alles über die Einrichtung und Nutzung von Astra.',
    href: '/docs',
    icon: Files,
    color: '#4b46c8',
  },
  {
    label: 'Blog',
    description: 'Neuigkeiten, Tipps und Hintergrundinfos.',
    href: '/blog',
    icon: Newspaper,
    color: '#7de3ff',
  },
  {
    label: 'Status',
    description: 'Aktueller Systemstatus und Verfügbarkeit.',
    href: '/status',
    icon: StatusIcon,
    color: '#10b981',
  },
];

export const dropdownRessourcen: DropdownItem[] = [
  {
    label: 'Dokumentation',
    description: 'Ausführliche Anleitungen zur Einrichtung und Konfiguration von Astra.',
    href: '/docs',
    icon: Scroll,
    color: '#4b46c8',
  },
  {
    label: 'Status',
    description: 'Echtzeit-Überwachung der Systemstabilität und Service-Verfügbarkeit.',
    href: '/status',
    icon: StatusIcon,
    color: '#10b981',
  },
  {
    label: 'Updates',
    description: 'Bleib auf dem Laufenden über neue Features und Verbesserungen.',
    href: '/updates',
    icon: Sparkles,
    color: '#f59e0b',
  },
  {
    label: 'Blog',
    description: 'Spannende Einblicke, Tipps und Neuigkeiten rund um Astra.',
    href: '/blog',
    icon: Newspaper,
    color: '#7de3ff',
  },
];

export const landingHighlights = ['Modular', 'Leistungsstark', 'Deutschsprachig', 'Kostenlos'];

export const landingFeatures: LandingFeature[] = [
  {
    icon: Ticket,
    title: 'Tickets',
    description: 'Schnelles und strukturiertes Supportsystem mit priorisierten Threads.',
    visual: { top: 'Support • Neu', bottom: 'Ø Antwortzeit 3m' },
  },
  {
    icon: Shield,
    title: 'Automod',
    description: 'Schütze deine Community mit flexiblen Regeln und Live-Status.',
    visual: { top: 'Regeln aktiv: 12', bottom: 'Spam-Blocker • Online' },
  },
  {
    icon: ClipboardList,
    title: 'Modlog',
    description: 'Alle Moderationsaktionen übersichtlich protokolliert und filterbar.',
    visual: { top: 'Ban • User#2041', bottom: 'vor 2 Minuten' },
  },
  {
    icon: Star,
    title: 'Reaction Roles',
    description: 'Rollen einfach über Reaktionen vergeben – ohne manuelle Arbeit.',
    visual: { top: '🎮 Gamer • ✅', bottom: '🎵 Music • ✅' },
  },
  {
    icon: Trophy,
    title: 'Levels',
    description: 'Belohne Aktivität mit einem XP- und Level-System für Engagement.',
    visual: { top: 'Level 42', bottom: 'XP 7.840 / 8.000' },
  },
  {
    icon: UserPlus,
    title: 'Joinroles',
    description: 'Automatische Rollen bei Serverbeitritt für klare Onboarding-Flows.',
    visual: { top: '@Member + @Welcome', bottom: 'Auto-Zuweisung aktiv' },
  },
];

export const landingStats: LandingStat[] = [
  { icon: Users, label: 'Nutzer', value: 10000, suffix: '+', display: '10.000+' },
  { icon: ServerCog, label: 'Server', value: 50, suffix: '+', display: '50+' },
  { icon: Terminal, label: 'Befehle', value: 3.9, suffix: 'M+', decimals: 1, display: '3,9M+' },
  { icon: Activity, label: 'Uptime', value: 99.98, suffix: '%', decimals: 2, display: '99,98 %' },
];

export const dashboardBenefits = [
  'Alle Module an einem Ort',
  'Detaillierte Statistiken',
  'Übersichtliche Verwaltung',
  'Klare Rollen- und Rechteverwaltung',
];

export const footerGroups = [
  {
    title: 'Produkt',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Dashboard-Einblick', href: '#insights' },
      { label: 'Dashboard', href: '/dashboard' },
    ],
    icon: ChartSpline,
  },
  {
    title: 'Ressourcen',
    links: [
      { label: 'Dokumentation', href: '/docs' },
      { label: 'Support', href: '/support' },
      { label: 'Status', href: '/status' },
    ],
    icon: BookOpen,
  },
  {
    title: 'Rechtliches',
    links: [
      { label: 'Datenschutz', href: '/support' },
      { label: 'Impressum', href: '/support' },
      { label: 'Nutzungsbedingungen', href: '/support' },
    ],
    icon: Headset,
  },
];

export const footerSocialLinks = [
  { label: 'Discord', href: '/support', icon: Headset },
  { label: 'Dokumentation', href: '/docs', icon: MessageCircleQuestion },
  { label: 'Updates', href: '/updates', icon: Sparkles },
];

export const ctaLinks = {
  login: apiClient.getLoginUrl(),
  invite: '/support',
  dashboard: '/dashboard',
  docs: '/docs',
  support: '/support',
  status: '/status',
  updates: '/updates',
  home: '/',
  features: '/#features',
  insights: '/#insights',
};

export const heroBadge = {
  text: 'Der vielseitige Discord Bot',
  icon: Zap,
};
