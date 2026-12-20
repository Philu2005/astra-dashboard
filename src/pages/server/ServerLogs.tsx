import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import {
  Activity,
  BarChart3,
  Gift,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  FileText,
  Filter,
  History,
  Palette,
  RefreshCw,
  Search,
  Shield,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { cn } from '@/lib/utils';

interface LogEntry {
  id: number;
  module: string;
  action: string;
  description: string;
  user_id: string;
  created_at: string;
}

const MODULE_ICONS: Record<string, React.ReactNode> = {
  tickets: <Ticket className="h-4 w-4" />,
  moderation: <Shield className="h-4 w-4" />,
  roles: <Users className="h-4 w-4" />,
  automod: <Shield className="h-4 w-4" />,
  personalization: <Palette className="h-4 w-4" />,
  autoreact: <Shield className="h-4 w-4" />,
  tempvoice: <Activity className="h-4 w-4" />,
  counting: <BarChart3 className="h-4 w-4" />,
  birthday: <CalendarDays className="h-4 w-4" />,
  messages: <FileText className="h-4 w-4" />,
  tags: <FileText className="h-4 w-4" />,
  backups: <History className="h-4 w-4" />,
  notifier: <Activity className="h-4 w-4" />,
  goals: <BarChart3 className="h-4 w-4" />,
  giveaways: <Gift className="h-4 w-4" />,
};

const MODULE_COLORS: Record<
    string,
    { bg: string; text: string; border: string; dot: string; bar: string }
> = {
  tickets: {
    bg: 'bg-sky-400/10',
    text: 'text-sky-300',
    border: 'border-sky-400/20',
    dot: 'bg-sky-300',
    bar: 'bg-sky-400',
  },
  moderation: {
    bg: 'bg-rose-400/10',
    text: 'text-rose-300',
    border: 'border-rose-400/20',
    dot: 'bg-rose-300',
    bar: 'bg-rose-400',
  },
  roles: {
    bg: 'bg-violet-400/10',
    text: 'text-violet-300',
    border: 'border-violet-400/20',
    dot: 'bg-violet-300',
    bar: 'bg-violet-400',
  },
  automod: {
    bg: 'bg-amber-400/10',
    text: 'text-amber-300',
    border: 'border-amber-400/20',
    dot: 'bg-amber-300',
    bar: 'bg-amber-400',
  },
  personalization: {
    bg: 'bg-emerald-400/10',
    text: 'text-emerald-300',
    border: 'border-emerald-400/20',
    dot: 'bg-emerald-300',
    bar: 'bg-emerald-400',
  },
  autoreact: {
    bg: 'bg-amber-400/10',
    text: 'text-amber-300',
    border: 'border-amber-400/20',
    dot: 'bg-amber-300',
    bar: 'bg-amber-400',
  },
  tempvoice: {
    bg: 'bg-cyan-400/10',
    text: 'text-cyan-300',
    border: 'border-cyan-400/20',
    dot: 'bg-cyan-300',
    bar: 'bg-cyan-400',
  },
  counting: {
    bg: 'bg-blue-400/10',
    text: 'text-blue-300',
    border: 'border-blue-400/20',
    dot: 'bg-blue-300',
    bar: 'bg-blue-400',
  },
  birthday: {
    bg: 'bg-pink-400/10',
    text: 'text-pink-300',
    border: 'border-pink-400/20',
    dot: 'bg-pink-300',
    bar: 'bg-pink-400',
  },
  messages: {
    bg: 'bg-slate-400/10',
    text: 'text-slate-300',
    border: 'border-slate-400/20',
    dot: 'bg-slate-300',
    bar: 'bg-slate-400',
  },
  tags: {
    bg: 'bg-lime-400/10',
    text: 'text-lime-300',
    border: 'border-lime-400/20',
    dot: 'bg-lime-300',
    bar: 'bg-lime-400',
  },
  backups: {
    bg: 'bg-zinc-400/10',
    text: 'text-zinc-300',
    border: 'border-zinc-400/20',
    dot: 'bg-zinc-300',
    bar: 'bg-zinc-400',
  },
  notifier: {
    bg: 'bg-teal-400/10',
    text: 'text-teal-300',
    border: 'border-teal-400/20',
    dot: 'bg-teal-300',
    bar: 'bg-teal-400',
  },
  goals: {
    bg: 'bg-indigo-400/10',
    text: 'text-indigo-300',
    border: 'border-indigo-400/20',
    dot: 'bg-indigo-300',
    bar: 'bg-indigo-400',
  },
  giveaways: {
    bg: 'bg-yellow-400/10',
    text: 'text-yellow-300',
    border: 'border-yellow-400/20',
    dot: 'bg-yellow-300',
    bar: 'bg-yellow-400',
  },
};

const ACTION_LABELS: Record<string, string> = {
  automod_config_updated: 'AutoMod aktualisiert',
  blacklist_status_changed: 'Blacklist-Status geändert',
  blacklist_words_added: 'Wörter hinzugefügt',
  blacklist_words_removed: 'Wörter entfernt',
  modlog_channel_set: 'Modlog-Kanal gesetzt',
  modlog_channel_removed: 'Modlog-Kanal entfernt',
  warns_cleared: 'Verwarnungen gelöscht',
  warn_deleted: 'Verwarnung entfernt',
  autorole_updated: 'Autorole aktualisiert',
  reactionrole_created: 'Reaction-Role erstellt',
  reactionrole_meta_updated: 'Reaction-Role bearbeitet',
  reactionrole_entries_replaced: 'Reaction-Role Einträge ersetzt',
  reactionrole_refreshed: 'Reaction-Role aktualisiert',
  reactionrole_republished: 'Reaction-Role veröffentlicht',
  reactionrole_deleted: 'Reaction-Role gelöscht',
  config_updated: 'Konfiguration aktualisiert',
  panel_published: 'Panel veröffentlicht',
  panel_updated: 'Panel aktualisiert',
  panel_config_updated: 'Panel-Konfiguration aktualisiert',
  panel_deleted: 'Panel gelöscht',
  log_channel_set: 'Log-Kanal gesetzt',
  log_channel_removed: 'Log-Kanal entfernt',
  nickname_changed: 'Nickname geändert',
  avatar_uploaded: 'Avatar hochgeladen',
  banner_uploaded: 'Banner hochgeladen',
  avatar_deleted: 'Avatar entfernt',
  banner_deleted: 'Banner entfernt',
  reset: 'Zurückgesetzt',
  // --- Neue Module / Einstellungen ---
  autoreact_rule_added: 'AutoReact-Regel hinzugefügt',
  autoreact_rule_deleted: 'AutoReact-Regel entfernt',
  tempvoice_config_updated: 'Temporary Voice aktualisiert',
  tempvoice_disabled: 'Temporary Voice deaktiviert',
  counting_config_updated: 'Counting aktualisiert',
  counting_disabled: 'Counting deaktiviert',
  birthday_config_updated: 'Birthday aktualisiert',
  birthday_enabled_toggled: 'Birthday Status geändert',
  welcome_config_updated: 'Welcome-Nachricht aktualisiert',
  welcome_removed: 'Welcome-Nachricht entfernt',
  leave_config_updated: 'Leave-Nachricht aktualisiert',
  leave_removed: 'Leave-Nachricht entfernt',
  tag_created: 'Tag erstellt',
  tag_deleted: 'Tag gelöscht',
  backup_created: 'Backup erstellt',
  backup_restored: 'Backup wiederhergestellt',
  backup_deleted: 'Backup gelöscht',
  notifier_subscription_added: 'Notifier-Abo hinzugefügt',
  notifier_subscription_removed: 'Notifier-Abo entfernt',
  notifier_platform_enabled_toggled: 'Notifier-Status geändert',
  // Goals
  goal_created: 'Goal erstellt',
  goal_deleted: 'Goal gelöscht',
  goal_active_toggled: 'Goal-Status geändert',
  // Giveaways
  giveaway_ended: 'Giveaway beendet',
  giveaway_canceled: 'Giveaway abgebrochen',
  giveaway_rerolled: 'Giveaway neu ausgelost',
};

const formatAction = (action: string): string => ACTION_LABELS[action] ?? action.replace(/_/g, ' ');

const FALLBACK_STYLE = {
  bg: 'bg-[#8b90a8]/10',
  text: 'text-[#a0a6c0]',
  border: 'border-[#8b90a8]/20',
  dot: 'bg-[#8b90a8]',
  bar: 'bg-[#8b90a8]',
};

const getModuleStyle = (module: string) => {
  const key = module.toLowerCase();
  for (const [name, style] of Object.entries(MODULE_COLORS)) {
    if (key.includes(name)) return style;
  }
  return FALLBACK_STYLE;
};

const getModuleIcon = (module: string) => {
  const key = module.toLowerCase();
  for (const [name, icon] of Object.entries(MODULE_ICONS)) {
    if (key.includes(name)) return icon;
  }
  return <Activity className="h-4 w-4" />;
};

const formatDate = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMin < 1) return 'Gerade eben';
  if (diffMin < 60) return `vor ${diffMin} Min.`;
  if (diffHours < 24) return `vor ${diffHours} Std.`;
  if (diffDays < 7) return `vor ${diffDays} ${diffDays === 1 ? 'Tag' : 'Tagen'}`;

  return date.toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatTime = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('de-DE', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatDateHeading = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unbekanntes Datum';
  return date.toLocaleDateString('de-DE', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

const getDateKey = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'unknown';
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
};

const ServerLogs: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterModule, setFilterModule] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(6);
  const pageSize = 6;

  const loadEntries = () => {
    if (!guildId) return;

    setVisibleCount(pageSize);
    setLoading(true);
    setError(null);

    apiClient
        .get(`/changelog/${guildId}?limit=50`)
        .then(async (res) => {
          if (!res.ok) {
            setError('Logs konnten nicht geladen werden.');
            return;
          }

          const data = await res.json();
          setEntries(Array.isArray(data.entries) ? data.entries : []);
        })
        .catch((e: unknown) => {
          setError(
              e instanceof Error ? e.message : 'Fehler beim Laden der Logs.',
          );
        })
        .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEntries();
  }, [guildId]);

  useEffect(() => {
    setVisibleCount(pageSize);
  }, [filterModule, search]);

  const sortedEntries = useMemo(
      () => [...entries].sort((a, b) => {
        const timeA = new Date(a.created_at).getTime();
        const timeB = new Date(b.created_at).getTime();
        if (Number.isNaN(timeA) && Number.isNaN(timeB)) return b.id - a.id;
        if (Number.isNaN(timeA)) return 1;
        if (Number.isNaN(timeB)) return -1;
        return timeB - timeA;
      }),
      [entries],
  );

  const modules = useMemo(
      () => Array.from(new Set(sortedEntries.map((entry) => entry.module))).sort(),
      [sortedEntries],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sortedEntries.filter((entry) => {
      const matchesModule = !filterModule || entry.module === filterModule;
      const matchesSearch =
          !query ||
          [
            entry.module,
            entry.action,
            entry.description,
            entry.user_id,
          ]
              .filter(Boolean)
              .some((value) => value.toLowerCase().includes(query));

      return matchesModule && matchesSearch;
    });
  }, [sortedEntries, filterModule, search]);

  const visibleEntries = useMemo(
      () => filtered.slice(0, visibleCount),
      [filtered, visibleCount],
  );

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, LogEntry[]>();

    visibleEntries.forEach((entry) => {
      const key = getDateKey(entry.created_at);
      const group = groups.get(key) ?? [];
      group.push(entry);
      groups.set(key, group);
    });

    return Array.from(groups.entries()).sort((a, b) => {
      if (a[0] === 'unknown') return 1;
      if (b[0] === 'unknown') return -1;
      return new Date(b[0]).getTime() - new Date(a[0]).getTime();
    });
  }, [visibleEntries]);

  const moduleCounts = useMemo(
      () =>
          modules
              .map((module) => ({
                module,
                count: sortedEntries.filter((entry) => entry.module === module).length,
              }))
              .sort((a, b) => b.count - a.count),
      [sortedEntries, modules],
  );

  const topModule = moduleCounts[0];
  const activeModuleCount = modules.length;
  const latestEntry = sortedEntries[0];

  return (
      <div className="space-y-6">
        <SettingsPageHeader
            heading="Server-Logs"
            description="Alle Änderungen und Aktionen an Modulen und Systemen dieses Servers im Überblick."
        />

        {/* Overview */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="group relative overflow-hidden rounded-[1.05rem] border border-[#2e334a] bg-[linear-gradient(180deg,#151828_0%,#121524_100%)] p-4 transition-all duration-300 hover:border-astra-purple/50 shadow-astra sm:p-5">
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(140deg,rgba(255,255,255,0.04)_0%,rgba(255,255,255,0)_42%)]" />
            <div className="relative flex items-center justify-between gap-2">
              <span className="text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#858da8]">Einträge</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#7de3ff]/15 bg-[#7de3ff]/[0.07] text-[#7de3ff]">
                <BarChart3 className="h-4 w-4" />
              </div>
            </div>
            <p className="relative mt-4 text-2xl font-bold tracking-tight text-white tabular-nums">{sortedEntries.length}</p>
            <p className="relative mt-1 text-[0.72rem] text-[#68718d]">Geladene Protokolleinträge</p>
          </div>

          <div className="group relative overflow-hidden rounded-[1.05rem] border border-[#2e334a] bg-[linear-gradient(180deg,#151828_0%,#121524_100%)] p-4 transition-all duration-300 hover:border-astra-purple/50 shadow-astra sm:p-5">
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(140deg,rgba(255,255,255,0.04)_0%,rgba(255,255,255,0)_42%)]" />
            <div className="relative flex items-center justify-between gap-2">
              <span className="text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#858da8]">Aktive Module</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/15 bg-violet-400/[0.07] text-violet-300">
                <Activity className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-4 text-2xl font-bold tracking-tight text-white tabular-nums">{activeModuleCount}</p>
            <p className="mt-1 text-[0.72rem] text-[#68718d]">Module mit protokollierten Aktionen</p>
          </div>

          {topModule ? (
              <div className="group relative min-w-0 overflow-hidden rounded-[1.05rem] border border-[#2e334a] bg-[linear-gradient(180deg,#151828_0%,#121524_100%)] p-4 transition-all duration-300 hover:border-astra-purple/50 shadow-astra sm:p-5">
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(140deg,rgba(255,255,255,0.04)_0%,rgba(255,255,255,0)_42%)]" />
                <div className="relative flex items-center justify-between gap-2">
                  <span className="truncate text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#858da8]">Top-Modul</span>
                  <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border', getModuleStyle(topModule.module).bg, getModuleStyle(topModule.module).border, getModuleStyle(topModule.module).text)}>
                    {getModuleIcon(topModule.module)}
                  </div>
                </div>
                <p className="relative mt-4 truncate text-base font-semibold text-white" title={topModule.module}>{topModule.module}</p>
                <p className="relative mt-1 text-[0.72rem] text-[#68718d]">{topModule.count} {topModule.count === 1 ? 'Eintrag' : 'Einträge'}</p>
              </div>
          ) : (
              <div className="rounded-[1.05rem] border border-[#2e334a] bg-[linear-gradient(180deg,#151828_0%,#121524_100%)] p-5 shadow-astra">
                <p className="text-sm text-[#68718d]">Noch keine Modulaktivität vorhanden.</p>
              </div>
          )}
        </div>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
          {/* Main log panel */}
          <main className="min-w-0 space-y-4">
            {/* Toolbar */}
            <section className="rounded-2xl border border-[#292e43] bg-[#111522] p-3 sm:p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#68718d]" />
                  <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Logs durchsuchen …"
                      aria-label="Logs durchsuchen"
                      className="h-10 w-full rounded-xl border border-[#30364d] bg-[#0c0f19] pl-10 pr-10 text-[0.82rem] text-[#e5e9f8] outline-none transition placeholder:text-[#606984] hover:border-[#414865] focus:border-[#4b46c8] focus:ring-2 focus:ring-[#4b46c8]/20"
                  />
                  {search && (
                      <button
                          type="button"
                          onClick={() => setSearch('')}
                          aria-label="Suche löschen"
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#737b98] transition hover:bg-white/[0.06] hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                  )}
                </div>

                <button
                    type="button"
                    onClick={loadEntries}
                    disabled={loading}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#343951] bg-[#1a1d2b] px-4 text-[0.8rem] font-semibold text-[#c5cbe0] transition hover:border-[#4b46c8]/60 hover:bg-[#222640] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
                  Aktualisieren
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#292e43]/70 pt-3">
                <div className="mr-1 flex items-center gap-2 text-[#737b98]">
                  <Filter className="h-3.5 w-3.5" />
                  <span className="text-[0.72rem] font-semibold uppercase tracking-wider">Modul</span>
                </div>

                <button
                    type="button"
                    onClick={() => setFilterModule(null)}
                    aria-pressed={!filterModule}
                    className={cn(
                        'rounded-lg border px-3 py-1.5 text-[0.75rem] font-semibold transition',
                        !filterModule
                            ? 'border-[#625bd8]/35 bg-[#4b46c8]/20 text-[#c2beff]'
                            : 'border-transparent bg-white/[0.025] text-[#858da8] hover:bg-white/[0.06] hover:text-white',
                    )}
                >
                  Alle
                </button>

                {modules.map((module) => {
                  const style = getModuleStyle(module);
                  const active = filterModule === module;
                  return (
                      <button
                          key={module}
                          type="button"
                          onClick={() => setFilterModule(active ? null : module)}
                          aria-pressed={active}
                          className={cn(
                              'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[0.75rem] font-semibold transition',
                              active
                                  ? cn(style.bg, style.text, style.border)
                                  : 'border-transparent bg-white/[0.025] text-[#858da8] hover:bg-white/[0.06] hover:text-white',
                          )}
                      >
                        {getModuleIcon(module)}
                        {module}
                      </button>
                  );
                })}

                {(filterModule || search) && (
                    <button
                        type="button"
                        onClick={() => {
                          setFilterModule(null);
                          setSearch('');
                        }}
                        className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[0.72rem] font-medium text-[#8f97b1] transition hover:bg-white/[0.05] hover:text-white"
                    >
                      <X className="h-3 w-3" />
                      Filter zurücksetzen
                    </button>
                )}
              </div>
            </section>

            {/* Log list */}
            <section className="overflow-hidden rounded-2xl border border-[#292e43] bg-[#0f121c] shadow-[0_8px_32px_rgba(0,0,0,0.12)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292e43] bg-[#111522]/80 px-4 py-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#7de3ff]/15 bg-[#7de3ff]/[0.07] text-[#7de3ff]">
                    <History className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-[0.88rem] font-semibold text-[#e5e9f8]">Ereignisprotokoll</h3>
                    <p className="mt-0.5 text-[0.7rem] text-[#68718d]">Chronologische Übersicht der Serveraktionen</p>
                  </div>
                </div>

                <span className="rounded-lg border border-[#343951] bg-[#1a1d2b] px-2.5 py-1.5 text-[0.72rem] font-semibold text-[#aeb6d0] tabular-nums">
                {filtered.length} / {sortedEntries.length} Einträge
              </span>
              </div>

              <div className="p-3 sm:p-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center gap-3 py-16 text-[#737b98]">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#4b46c8]/25 bg-[#4b46c8]/10">
                        <RefreshCw className="h-5 w-5 animate-spin text-[#8d87ff]" />
                      </div>
                      <span className="text-[0.82rem]">Logs werden geladen …</span>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-rose-400/15 bg-rose-400/[0.04] px-5 py-12 text-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-400/10 text-rose-300">
                        <FileText className="h-5 w-5" />
                      </div>
                      <p className="text-[0.84rem] font-medium text-rose-200">{error}</p>
                      <button
                          type="button"
                          onClick={loadEntries}
                          className="mt-1 inline-flex items-center gap-2 rounded-lg border border-[#343951] bg-[#1a1d2b] px-3 py-2 text-[0.76rem] font-semibold text-[#c5cbe0] transition hover:border-[#4b46c8]/60 hover:text-white"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Erneut versuchen
                      </button>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#343951] bg-[#171b2a] text-[#737b98]">
                        <FileText className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-[0.88rem] font-semibold text-[#c5cbe0]">
                          {filterModule || search ? 'Keine passenden Einträge' : 'Noch keine Logs vorhanden'}
                        </p>
                        <p className="mt-1 max-w-sm text-[0.76rem] leading-relaxed text-[#68718d]">
                          {filterModule || search
                              ? 'Passe deine Suche oder den ausgewählten Modulfilter an.'
                              : 'Änderungen an Modulen werden hier automatisch protokolliert.'}
                        </p>
                      </div>
                      {(filterModule || search) && (
                          <button
                              type="button"
                              onClick={() => {
                                setFilterModule(null);
                                setSearch('');
                              }}
                              className="mt-1 text-[0.76rem] font-semibold text-[#9b96ff] transition hover:text-white"
                          >
                            Filter zurücksetzen
                          </button>
                      )}
                    </div>
                ) : (
                    <>
                      <div className="space-y-5">
                        {groupedByDate.map(([dateKey, dateEntries]) => (
                            <div key={dateKey}>
                              <div className="mb-2 flex items-center gap-3 px-1">
                        <span className="whitespace-nowrap text-[0.69rem] font-bold uppercase tracking-[0.12em] text-[#77809c]">
                          {dateKey === 'unknown'
                              ? 'Unbekanntes Datum'
                              : formatDateHeading(dateEntries[0].created_at)}
                        </span>
                                <div className="h-px flex-1 bg-gradient-to-r from-[#343951]/80 to-transparent" />
                                <span className="rounded-md bg-[#1a1d2b] px-2 py-0.5 text-[0.66rem] font-semibold text-[#737b98] tabular-nums">
                          {dateEntries.length}
                        </span>
                              </div>

                              <div className="space-y-1">
                                {dateEntries.map((entry) => {
                                  const style = getModuleStyle(entry.module);
                                  return (
                                      <article
                                          key={entry.id}
                                          className="group flex min-w-0 items-start gap-3 rounded-xl border border-transparent px-3 py-3 transition duration-150 hover:border-[#343951]/70 hover:bg-[#171b29] sm:items-center sm:px-3.5"
                                      >
                                        <div className={cn(
                                            'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border sm:mt-0',
                                            style.bg,
                                            style.border,
                                            style.text,
                                        )}>
                                          {getModuleIcon(entry.module)}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                          <div className="mb-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                                  <span className={cn('text-[0.69rem] font-bold uppercase tracking-[0.09em]', style.text)}>
                                    {entry.module}
                                  </span>
                                            {entry.action && (
                                                <>
                                                  <ChevronRight className="h-3 w-3 shrink-0 text-[#59617e]" />
                                                  <span className="truncate text-[0.7rem] font-medium text-[#929bb5]">
                                        {formatAction(entry.action)}
                                      </span>
                                                </>
                                            )}
                                          </div>
                                          <p className="break-words text-[0.8rem] leading-relaxed text-[#d3d8e9]">
                                            {entry.description}
                                          </p>
                                        </div>

                                        <div className="flex shrink-0 flex-col items-end gap-1 pl-1">
                                <span className="inline-flex items-center gap-1.5 text-[0.69rem] font-medium text-[#8b94ae]">
                                  <Clock3 className="h-3 w-3 text-[#626b88]" />
                                  {formatTime(entry.created_at)}
                                </span>
                                          <span className="hidden text-[0.65rem] text-[#626b88] sm:block">
                                  {formatDate(entry.created_at)}
                                </span>
                                        </div>
                                      </article>
                                  );
                                })}
                              </div>
                            </div>
                        ))}
                      </div>
                      {filtered.length > visibleCount && (
                          <div className="mt-4 border-t border-[#292e43] pt-4">
                            <div className="mb-3 flex items-center justify-between gap-3 px-1">
                            <span className="text-[0.7rem] text-[#737b98] tabular-nums">
                              {visibleEntries.length} von {filtered.length} Einträgen angezeigt
                            </span>
                              <span className="text-[0.68rem] font-medium text-[#626b88]">
                              Noch {filtered.length - visibleCount} weitere
                            </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setVisibleCount((count) => Math.min(count + pageSize, filtered.length))}
                                className="group flex w-full items-center justify-center gap-2 rounded-xl border border-[#343951] bg-gradient-to-r from-[#171b2a] via-[#1b1d32] to-[#171b2a] px-4 py-3 text-[0.78rem] font-semibold text-[#b8c0da] transition duration-200 hover:border-[#625bd8]/60 hover:bg-[#20243a] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4b46c8]/50"
                            >
                              <span>Mehr anzeigen</span>
                              <span className="rounded-md border border-[#4b46c8]/25 bg-[#4b46c8]/15 px-1.5 py-0.5 text-[0.65rem] font-bold text-[#aaa5ff] transition group-hover:border-[#4b46c8]/40 group-hover:bg-[#4b46c8]/25">
                              +{Math.min(pageSize, filtered.length - visibleCount)}
                            </span>
                              <ChevronRight className="h-3.5 w-3.5 rotate-90 text-[#8d87ff] transition-transform group-hover:translate-y-0.5" />
                            </button>
                          </div>
                      )}
                      {filtered.length > pageSize && visibleCount >= filtered.length && (
                          <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#292e43] pt-4">
                          <span className="text-[0.7rem] text-[#737b98]">
                            Alle {filtered.length} Einträge werden angezeigt
                          </span>
                            <button
                                type="button"
                                onClick={() => setVisibleCount(pageSize)}
                                className="text-[0.72rem] font-semibold text-[#929bb5] transition hover:text-white"
                            >
                              Weniger anzeigen
                            </button>
                          </div>
                      )}
                    </>
                )}
              </div>
            </section>
          </main>

          {/* Sidebar */}
          <aside className="space-y-4">
            <section className="overflow-hidden rounded-2xl border border-[#292e43] bg-[#111522]">
              <div className="flex items-center justify-between border-b border-[#292e43]/80 px-4 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#7de3ff]/15 bg-[#7de3ff]/[0.07] text-[#7de3ff]">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-[0.82rem] font-semibold text-[#e0e5f5]">Modul-Aktivität</h3>
                    <p className="text-[0.68rem] text-[#68718d]">Verteilung der Logs</p>
                  </div>
                </div>
                <span className="text-[0.7rem] font-semibold text-[#737b98] tabular-nums">{modules.length}</span>
              </div>

              <div className="space-y-4 p-4">
                {moduleCounts.length === 0 ? (
                    <p className="py-3 text-[0.78rem] text-[#68718d]">Keine Module protokolliert.</p>
                ) : (
                    moduleCounts.map(({ module, count }) => {
                      const style = getModuleStyle(module);
                      const percentage = sortedEntries.length > 0
                          ? Math.round((count / sortedEntries.length) * 100)
                          : 0;

                      return (
                          <div key={module}>
                            <div className="mb-2 flex items-center justify-between gap-3">
                        <span className={cn('flex min-w-0 items-center gap-2 truncate text-[0.76rem] font-semibold', style.text)}>
                          {getModuleIcon(module)}
                          <span className="truncate">{module}</span>
                        </span>
                              <span className="shrink-0 text-[0.74rem] font-semibold text-[#c8cee1] tabular-nums">{count}</span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-[#202538]">
                              <div
                                  className={cn('h-full rounded-full transition-[width] duration-500', style.bar)}
                                  style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <p className="mt-1 text-right text-[0.65rem] text-[#626b88]">{percentage}%</p>
                          </div>
                      );
                    })
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-[#4b46c8]/25 bg-gradient-to-br from-[#4b46c8]/[0.12] to-[#111522] p-4">
              <div className="mb-3 flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#8d87ff]/20 bg-[#4b46c8]/20 text-[#a5a1ff]">
                  <History className="h-4 w-4" />
                </div>
                <h3 className="text-[0.82rem] font-semibold text-[#c5c1ff]">Über Server-Logs</h3>
              </div>
              <p className="text-[0.76rem] leading-relaxed text-[#929bb8]">
                Hier werden Konfigurationsänderungen an Modulen automatisch protokolliert. So kannst du nachvollziehen, was auf deinem Server geändert wurde.
              </p>
            </section>

            <section className="rounded-2xl border border-[#292e43] bg-[#111522] p-4">
              <div className="mb-2 flex items-center gap-2 text-[#858da8]">
                <CalendarDays className="h-3.5 w-3.5" />
                <span className="text-[0.7rem] font-semibold uppercase tracking-wider">Letzte Aktivität</span>
              </div>
              {latestEntry ? (
                  <>
                    <p className="text-[0.82rem] font-semibold text-[#e0e5f5]">{latestEntry.module}</p>
                    <p className="mt-1 text-[0.72rem] text-[#737b98]">{formatDate(latestEntry.created_at)}</p>
                  </>
              ) : (
                  <p className="text-[0.76rem] text-[#68718d]">Noch keine Aktivität vorhanden.</p>
              )}
            </section>
          </aside>
        </div>
      </div>
  );
};

export default ServerLogs;
