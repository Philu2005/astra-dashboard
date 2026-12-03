import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { History, Clock, FileText, Filter, RefreshCw } from 'lucide-react';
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

const MODULE_COLORS: Record<string, string> = {
  tickets: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  moderation: 'bg-rose-500/15 text-rose-400 border-rose-500/20',
  roles: 'bg-violet-500/15 text-violet-400 border-violet-500/20',
  automod: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  personalization: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
};

const getModuleStyle = (module: string) => {
  const key = module.toLowerCase();
  for (const [k, v] of Object.entries(MODULE_COLORS)) {
    if (key.includes(k)) return v;
  }
  return 'bg-[#1a1d35] text-[#8288a5] border-[#2a2f45]';
};

const formatDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleString('de-DE', {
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
    <div className="space-y-4 max-w-[1100px]">
      <SettingsPageHeader
        heading="Server-Logs"
        description="Protokoll aller Änderungen und Aktionen an Modulen und Systemen dieses Servers."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_260px] items-start">
        {/* Hauptbereich: Log-Einträge */}
        <div className="space-y-4 min-w-0">
          {/* Filter-Leiste */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setFilterModule(null)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-[0.8rem] font-medium border transition-colors',
                !filterModule
                  ? 'bg-astra-purple/15 text-astra-purple border-astra-purple/30'
                  : 'bg-[#111522] text-[#8b8fad] border-[#2a2f45] hover:border-[#3a4060]'
              )}
            >
              Alle
            </button>
            {modules.map(mod => (
              <button
                key={mod}
                type="button"
                onClick={() => setFilterModule(mod === filterModule ? null : mod)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-[0.8rem] font-medium border transition-colors',
                  filterModule === mod
                    ? 'bg-astra-purple/15 text-astra-purple border-astra-purple/30'
                    : 'bg-[#111522] text-[#8b8fad] border-[#2a2f45] hover:border-[#3a4060]'
                )}
              >
                {mod}
              </button>
            ))}
            <button
              type="button"
              onClick={loadEntries}
              disabled={loading}
              className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[0.8rem] font-medium text-[#8b8fad] border border-[#2a2f45] bg-[#111522] hover:border-[#3a4060] hover:text-white transition-colors disabled:opacity-50"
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
              <div className="flex items-center justify-center gap-3 py-12 text-[#6b7194]">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-astra-purple border-t-transparent" />
                <span className="text-[0.85rem]">Logs werden geladen…</span>
              </div>
            ) : error ? (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-[0.85rem] text-red-300">
                {error}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-[#6b7194]">
                <FileText className="h-8 w-8" />
                <p className="text-[0.85rem]">
                  {filterModule
                    ? `Keine Einträge für "${filterModule}" gefunden.`
                    : 'Noch keine Änderungen protokolliert.'}
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {filtered.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start gap-3 rounded-lg border border-[#2a2f45]/40 bg-[#0e1120]/60 px-3.5 py-3 transition-colors hover:border-[#3a4060]/60"
                  >
                    <Clock className="h-4 w-4 text-[#555a73] mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[0.85rem] text-[#c1c7de] leading-relaxed">{entry.description}</p>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span className={cn(
                          'inline-flex px-2 py-0.5 rounded text-[0.72rem] font-medium border',
                          getModuleStyle(entry.module)
                        )}>
                          {entry.module}
                        </span>
                        {entry.action && (
                          <span className="text-[0.72rem] text-[#6b7194] bg-[#1a1d35] px-1.5 py-0.5 rounded">
                            {entry.action}
                          </span>
                        )}
                        <span className="text-[0.75rem] text-[#555a73]">
                          {formatDate(entry.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SettingsCard>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <SettingsCard header={
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-[#7de3ff]" />
              <span className="text-[0.85rem] font-medium text-[#dbe3ff]">Übersicht</span>
            </div>
          }>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[0.82rem]">
                <span className="text-[#8b8fad]">Gesamt</span>
                <span className="text-[#dbe3ff] font-medium">{entries.length}</span>
              </div>
              {modules.map(mod => (
                <div key={mod} className="flex items-center justify-between text-[0.82rem]">
                  <span className="text-[#8b8fad]">{mod}</span>
                  <span className="text-[#dbe3ff] font-medium">
                    {entries.filter(e => e.module === mod).length}
                  </span>
                </div>
              ))}
              {modules.length === 0 && !loading && (
                <p className="text-[0.8rem] text-[#6b7194]">Keine Module protokolliert.</p>
              )}
            </div>
          </SettingsCard>

          <div className="rounded-2xl border border-astra-purple/20 bg-astra-purple/5 p-4">
            <div className="flex items-center gap-2 mb-2 text-astra-purple">
              <History className="h-4 w-4" />
              <h4 className="font-bold text-[0.82rem]">Info</h4>
            </div>
            <p className="text-[0.82rem] leading-relaxed text-[#8fa1c6]">
              Hier werden alle Konfigurationsänderungen an Modulen automatisch protokolliert. Die Logs helfen dir, Änderungen nachzuvollziehen.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServerLogsPlaceholder;
