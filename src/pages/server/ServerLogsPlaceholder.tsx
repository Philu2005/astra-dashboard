import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { History, Clock, FileText, Filter, RefreshCw, Activity, BarChart3, Shield, Ticket, Palette, Users } from 'lucide-react';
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
  tickets: <Ticket className="h-3.5 w-3.5" />,
  moderation: <Shield className="h-3.5 w-3.5" />,
  roles: <Users className="h-3.5 w-3.5" />,
  automod: <Shield className="h-3.5 w-3.5" />,
  personalization: <Palette className="h-3.5 w-3.5" />,
};

const MODULE_COLORS: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  tickets: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', dot: 'bg-blue-400' },
  moderation: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/20', dot: 'bg-rose-400' },
  roles: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/20', dot: 'bg-violet-400' },
  automod: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20', dot: 'bg-amber-400' },
  personalization: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', dot: 'bg-emerald-400' },
};

const getModuleStyle = (module: string) => {
  const key = module.toLowerCase();
  for (const [k, v] of Object.entries(MODULE_COLORS)) {
    if (key.includes(k)) return v;
  }
  return { bg: 'bg-[#1a1d35]', text: 'text-[#8288a5]', border: 'border-[#2a2f45]', dot: 'bg-[#6b7194]' };
};

const getModuleIcon = (module: string) => {
  const key = module.toLowerCase();
  for (const [k, icon] of Object.entries(MODULE_ICONS)) {
    if (key.includes(k)) return icon;
  }
  return <Activity className="h-3.5 w-3.5" />;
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

  return (
    <div className="space-y-5 pb-8">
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
          <SettingsCard header={
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-astra-accent" />
                <span className="font-medium text-[#dbe3ff]">Ereignisprotokoll</span>
              </div>
              <span className="text-[0.8rem] text-[#6b7194]">
                {filtered.length} {filtered.length === 1 ? 'Eintrag' : 'Einträge'}
              </span>
            </div>
          }>
            {loading ? (
              <div className="flex items-center justify-center gap-3 py-16 text-[#6b7194]">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-astra-purple border-t-transparent" />
                <span className="text-[0.85rem]">Logs werden geladen…</span>
              </div>
            ) : error ? (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-[0.85rem] text-red-300">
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
              <div className="divide-y divide-[#2a2f45]/40">
                {filtered.map((entry) => {
                  const style = getModuleStyle(entry.module);
                  return (
                    <div
                      key={entry.id}
                      className="flex items-start gap-3 px-1 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className={cn(
                        'mt-0.5 h-8 w-8 rounded-lg flex items-center justify-center shrink-0',
                        style.bg, style.text
                      )}>
                        {getModuleIcon(entry.module)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[0.85rem] text-[#c1c7de] leading-relaxed">{entry.description}</p>
                        <div className="flex items-center gap-2.5 mt-1.5 flex-wrap">
                          <span className={cn(
                            'inline-flex items-center gap-1 px-2 py-0.5 rounded text-[0.72rem] font-medium border',
                            style.bg, style.text, style.border
                          )}>
                            {entry.module}
                          </span>
                          {entry.action && (
                            <span className="text-[0.72rem] text-[#6b7194] bg-[#1a1d35] px-1.5 py-0.5 rounded border border-[#2a2f45]">
                              {entry.action}
                            </span>
                          )}
                          <span className="text-[0.75rem] text-[#555a73] flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(entry.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SettingsCard>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <SettingsCard header={
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#7de3ff]" />
              <span className="text-[0.85rem] font-medium text-[#dbe3ff]">Modul-Aktivität</span>
            </div>
          }>
            <div className="space-y-3">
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
                        <span className="text-[#dbe3ff] font-medium">{count}</span>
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
          </SettingsCard>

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
