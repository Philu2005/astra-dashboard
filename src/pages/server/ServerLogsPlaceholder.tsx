import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { History, Clock, FileText, Filter, RefreshCw, Activity, BarChart3, Shield, Ticket, Palette, Users, ChevronRight } from 'lucide-react';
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
};

const MODULE_COLORS: Record<string, { bg: string; text: string; border: string; dot: string; glow: string }> = {
  tickets: { bg: 'bg-blue-500/15', text: 'text-blue-300', border: 'border-blue-500/20', dot: 'bg-blue-400', glow: 'shadow-blue-500/10' },
  moderation: { bg: 'bg-rose-500/15', text: 'text-rose-300', border: 'border-rose-500/20', dot: 'bg-rose-400', glow: 'shadow-rose-500/10' },
  roles: { bg: 'bg-violet-500/15', text: 'text-violet-300', border: 'border-violet-500/20', dot: 'bg-violet-400', glow: 'shadow-violet-500/10' },
  automod: { bg: 'bg-amber-500/15', text: 'text-amber-300', border: 'border-amber-500/20', dot: 'bg-amber-400', glow: 'shadow-amber-500/10' },
  personalization: { bg: 'bg-emerald-500/15', text: 'text-emerald-300', border: 'border-emerald-500/20', dot: 'bg-emerald-400', glow: 'shadow-emerald-500/10' },
};

const getModuleStyle = (module: string) => {
  const key = module.toLowerCase();
  for (const [k, v] of Object.entries(MODULE_COLORS)) {
    if (key.includes(k)) return v;
  }
  return { bg: 'bg-[#1a1d35]', text: 'text-[#a0a6c0]', border: 'border-[#2a2f45]', dot: 'bg-[#8b90a8]', glow: '' };
};

const getModuleIcon = (module: string) => {
  const key = module.toLowerCase();
  for (const [k, icon] of Object.entries(MODULE_ICONS)) {
    if (key.includes(k)) return icon;
  }
  return <Activity className="h-4 w-4" />;
};

const formatDate = (iso: string) => {
  try {
    const d = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffH = Math.floor(diffMs / 3600000);
    const diffD = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return 'Gerade eben';
    if (diffMin < 60) return `vor ${diffMin} Min.`;
    if (diffH < 24) return `vor ${diffH} Std.`;
    if (diffD < 7) return `vor ${diffD} ${diffD === 1 ? 'Tag' : 'Tagen'}`;

    return d.toLocaleString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
};

const formatTime = (iso: string) => {
  try {
    const d = new Date(iso);
    return d.toLocaleString('de-DE', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
};

const ServerLogsPlaceholder: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterModule, setFilterModule] = useState<string | null>(null);

  const loadEntries = () => {
    if (!guildId) return;
    setLoading(true);
    setError(null);
    apiClient.get(`/changelog/${guildId}?limit=50`)
      .then(async (res) => {
        if (!res.ok) {
          setError('Logs konnten nicht geladen werden.');
          setLoading(false);
          return;
        }
        const data = await res.json();
        if (Array.isArray(data.entries)) {
          setEntries(data.entries);
        } else {
          setEntries([]);
        }
      })
      .catch((e: any) => {
        setError(e?.message || 'Fehler beim Laden der Logs.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEntries();
  }, [guildId]);

  const modules = Array.from(new Set(entries.map(e => e.module))).sort();
  const filtered = filterModule
    ? entries.filter(e => e.module === filterModule)
    : entries;

  // Gruppiere Einträge nach Datum
  const groupedByDate = filtered.reduce<Record<string, LogEntry[]>>((acc, entry) => {
    const dateKey = new Date(entry.created_at).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(entry);
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <SettingsPageHeader
        heading="Server-Logs"
        description="Protokoll aller Änderungen und Aktionen an Modulen und Systemen dieses Servers."
      />

      {/* Statistik-Karten */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#2a2f45] bg-[#111522] p-4">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="h-4 w-4 text-[#7de3ff]" />
            <span className="text-[0.75rem] font-medium text-[#8b8fad] uppercase tracking-wider">Gesamt</span>
          </div>
          <p className="text-2xl font-bold text-white">{entries.length}</p>
        </div>
        {modules.slice(0, 3).map(mod => {
          const style = getModuleStyle(mod);
          const count = entries.filter(e => e.module === mod).length;
          return (
            <div key={mod} className="rounded-xl border border-[#2a2f45] bg-[#111522] p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className={cn('h-2 w-2 rounded-full', style.dot)} />
                <span className="text-[0.75rem] font-medium text-[#8b8fad] uppercase tracking-wider truncate">{mod}</span>
              </div>
              <p className="text-2xl font-bold text-white">{count}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px] items-start">
        {/* Hauptbereich: Log-Einträge */}
        <div className="space-y-4 min-w-0">
          {/* Filter-Leiste */}
          <div className="flex items-center gap-2 flex-wrap rounded-xl border border-[#2a2f45] bg-[#111522] p-3">
            <Filter className="h-4 w-4 text-[#6b7194] shrink-0" />
            <button
              type="button"
              onClick={() => setFilterModule(null)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-[0.8rem] font-medium transition-colors',
                !filterModule
                  ? 'bg-astra-purple/15 text-astra-purple'
                  : 'text-[#8b8fad] hover:text-white hover:bg-white/5'
              )}
            >
              Alle
            </button>
            {modules.map(mod => {
              const style = getModuleStyle(mod);
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => setFilterModule(mod === filterModule ? null : mod)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[0.8rem] font-medium transition-colors',
                    filterModule === mod
                      ? cn(style.bg, style.text)
                      : 'text-[#8b8fad] hover:text-white hover:bg-white/5'
                  )}
                >
                  {getModuleIcon(mod)}
                  {mod}
                </button>
              );
            })}
            <button
              type="button"
              onClick={loadEntries}
              disabled={loading}
              className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[0.8rem] font-medium text-[#8b8fad] hover:text-white hover:bg-white/5 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
              Aktualisieren
            </button>
          </div>

          {/* Log-Liste */}
          <div className="rounded-2xl border border-[#2a2f45] bg-[#0d1017] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#2a2f45]/60 bg-[#111522]/50">
              <div className="flex items-center gap-2.5">
                <History className="h-4.5 w-4.5 text-astra-accent" />
                <span className="font-semibold text-[0.9rem] text-[#dbe3ff]">Ereignisprotokoll</span>
              </div>
              <span className="text-[0.78rem] text-[#555a73] bg-[#1a1d35] px-2.5 py-1 rounded-md">
                {filtered.length} {filtered.length === 1 ? 'Eintrag' : 'Einträge'}
              </span>
            </div>

            {/* Content */}
            <div className="p-2">
              {loading ? (
                <div className="flex items-center justify-center gap-3 py-16 text-[#6b7194]">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-astra-purple border-t-transparent" />
                  <span className="text-[0.85rem]">Logs werden geladen…</span>
                </div>
              ) : error ? (
                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-[0.85rem] text-red-300 m-2">
                  {error}
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-4 py-16 text-[#6b7194]">
                  <div className="h-14 w-14 rounded-2xl bg-[#1a1d35] flex items-center justify-center">
                    <FileText className="h-7 w-7" />
                  </div>
                  <div className="text-center">
                    <p className="text-[0.9rem] font-medium text-[#8b8fad]">
                      {filterModule
                        ? `Keine Einträge für „${filterModule}" gefunden.`
                        : 'Noch keine Änderungen protokolliert.'}
                    </p>
                    <p className="text-[0.8rem] text-[#555a73] mt-1">
                      Änderungen an Modulen werden hier automatisch erfasst.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  {Object.entries(groupedByDate).map(([dateLabel, dateEntries]) => (
                    <div key={dateLabel}>
                      {/* Datums-Separator */}
                      <div className="flex items-center gap-3 px-3 py-2">
                        <span className="text-[0.72rem] font-semibold text-[#555a73] uppercase tracking-wider whitespace-nowrap">
                          {dateLabel}
                        </span>
                        <div className="flex-1 h-px bg-[#2a2f45]/40" />
                      </div>

                      {/* Einträge für dieses Datum */}
                      <div className="space-y-0.5">
                        {dateEntries.map((entry) => {
                          const style = getModuleStyle(entry.module);
                          return (
                            <div
                              key={entry.id}
                              className="group flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#151929] transition-colors cursor-default"
                            >
                              {/* Modul-Icon */}
                              <div className={cn(
                                'h-9 w-9 rounded-lg flex items-center justify-center shrink-0 shadow-sm',
                                style.bg, style.text, style.glow
                              )}>
                                {getModuleIcon(entry.module)}
                              </div>

                              {/* Inhalt */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                  <span className={cn(
                                    'text-[0.7rem] font-semibold uppercase tracking-wider',
                                    style.text
                                  )}>
                                    {entry.module}
                                  </span>
                                  {entry.action && (
                                    <>
                                      <ChevronRight className="h-3 w-3 text-[#555a73]" />
                                      <span className="text-[0.7rem] font-medium text-[#9298b4]">
                                        {entry.action}
                                      </span>
                                    </>
                                  )}
                                </div>
                                <p className="text-[0.82rem] text-[#d4d8eb] leading-snug truncate">
                                  {entry.description}
                                </p>
                              </div>

                              {/* Zeitstempel */}
                              <div className="shrink-0 text-right">
                                <span className="text-[0.72rem] text-[#555a73] flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {formatDate(entry.created_at)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#2a2f45] bg-[#111522] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#2a2f45]/60">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#7de3ff]" />
                <span className="text-[0.85rem] font-semibold text-[#dbe3ff]">Modul-Aktivität</span>
              </div>
            </div>
            <div className="p-4 space-y-3.5">
              {modules.length === 0 && !loading ? (
                <p className="text-[0.8rem] text-[#6b7194]">Keine Module protokolliert.</p>
              ) : (
                modules.map(mod => {
                  const style = getModuleStyle(mod);
                  const count = entries.filter(e => e.module === mod).length;
                  const pct = entries.length > 0 ? Math.round((count / entries.length) * 100) : 0;
                  return (
                    <div key={mod}>
                      <div className="flex items-center justify-between text-[0.82rem] mb-1.5">
                        <span className={cn('flex items-center gap-1.5 font-medium', style.text)}>
                          {getModuleIcon(mod)}
                          {mod}
                        </span>
                        <span className="text-[#dbe3ff] font-semibold text-[0.8rem]">{count}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#1a1d35] overflow-hidden">
                        <div
                          className={cn('h-full rounded-full transition-all duration-500', style.dot)}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-astra-purple/20 bg-astra-purple/5 p-4">
            <div className="flex items-center gap-2 mb-2.5">
              <History className="h-4 w-4 text-astra-purple" />
              <h4 className="font-bold text-[0.82rem] text-astra-purple">Über Server-Logs</h4>
            </div>
            <p className="text-[0.8rem] leading-relaxed text-[#8fa1c6]">
              Hier werden alle Konfigurationsänderungen an Modulen automatisch protokolliert. Die Logs helfen dir, Änderungen nachzuvollziehen und bei Bedarf Fehler zu identifizieren.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServerLogsPlaceholder;
