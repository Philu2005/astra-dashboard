import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Server,
  Search,
  CheckCircle2,
  ExternalLink,
  Settings,
  Filter,
  RefreshCw,
  Users,
  Info,
  Loader2,
  AlertTriangle,
  WifiOff,
  ArrowRight,
  Hash,
  Shield,
  Bot,
  BotOff,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { appConfig } from '@/lib/app-config';
import { useServerContext, iconColors, type DisplayServer } from '@/contexts/ServerContext';
import { useAuth } from '@/contexts/AuthContext';
import { serverApi } from '@/services/server-api';
import { MiniLoader } from '@/components/ui/MiniLoader';

// --- Helpers ---

type FilterType = 'all' | 'owner' | 'admin';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return 'Gute Nacht';
  if (hour < 12) return 'Guten Morgen';
  if (hour < 18) return 'Guten Tag';
  return 'Guten Abend';
}

// --- Server Card Component ---

interface ServerCardProps {
  server: DisplayServer;
  colorClass: string;
  onManage?: () => void;
}

/**
 * Discord kennzeichnet animierte Guild-Icons mit einem Hash, der mit "a_" beginnt.
 * Falls eine vorgelagerte API trotzdem .png/.webp anhängt, wird die Endung nur
 * bei solchen animierten Hashes auf .gif korrigiert.
 */
function getServerIconSrc(icon: string | null, serverId: string): string | null {
  if (!icon) return null;

  const value = icon.trim();
  if (!value) return null;

  if (/^a_[^/?#]+$/i.test(value)) {
    return `https://cdn.discordapp.com/icons/${serverId}/${value}.gif`;
  }

  return value.replace(
      /(\/a_[^/?#]+)\.(?:png|webp|jpe?g)(?=([?#]|$))/i,
      '$1.gif'
  );
}

const ServerCard: React.FC<ServerCardProps> = ({ server, colorClass, onManage }) => {
  const [details, setDetails] = useState<{ channelCount: number; roleCount: number } | null>(null);
  const [iconFailed, setIconFailed] = useState(false);
  const rootRef = React.useRef<HTMLElement>(null!);
  const [isVisible, setIsVisible] = useState(false);

  const astraInstalled = server.astraInstalled === true;
  const iconSrc = useMemo(() => getServerIconSrc(server.icon, server.id), [server.icon, server.id]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '120px', threshold: 0.01 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!astraInstalled || !isVisible) {
      setDetails(null);
      return () => { cancelled = true; };
    }
    const timeout = window.setTimeout(() => {
      serverApi.getServer(server.id).then((res) => {
        if (cancelled) return;
        const channelCount = res.server?.channelCount;
        const roleCount = res.server?.roleCount;
        if (typeof channelCount === 'number' && typeof roleCount === 'number') {
          setDetails({ channelCount, roleCount });
        }
      }).catch(() => {
        // Optionale Kennzahlen dürfen die Serverkarte nicht blockieren.
      });
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [server.id, astraInstalled, isVisible]);

  useEffect(() => setIconFailed(false), [iconSrc]);

  return (
      <article
          ref={rootRef}
          className={cn(
              'group relative isolate flex min-h-[218px] flex-col items-center overflow-hidden rounded-[1.15rem] border px-4 pb-4 pt-6 text-center shadow-[0_8px_24px_-20px_rgba(0,0,0,0.9)] transition-all duration-300',
              astraInstalled
                  ? 'border-[#34394b] bg-[#151722] hover:-translate-y-1 hover:border-[#625ce0]/60 hover:bg-[#191c2b] hover:shadow-[0_18px_38px_-24px_rgba(91,83,220,0.45)]'
                  : 'border-[#303442] bg-[#14161f] hover:-translate-y-1 hover:border-[#62697c]/65 hover:bg-[#191b25]'
          )}
      >
        <div className={cn(
            'pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100',
            astraInstalled
                ? 'bg-[radial-gradient(circle_at_50%_18%,rgba(99,91,230,0.14),transparent_58%)]'
                : 'bg-[radial-gradient(circle_at_50%_18%,rgba(148,155,174,0.09),transparent_58%)]'
        )} />

        {!astraInstalled && (
            <a
                href={appConfig.botInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Astra zu ${server.name} hinzufügen`}
                title="Astra einladen"
                className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-lg border border-[#454a5a] bg-[#1a1d28]/90 text-[#c5cada] shadow-sm transition-all duration-200 hover:border-[#8c83ff] hover:bg-[#4b46c8] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff]/50"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
        )}

        <div className="relative z-10 flex w-full flex-1 flex-col items-center">
          <div
              className={cn(
                  'relative mb-3 flex h-[76px] w-[76px] shrink-0 items-center justify-center transition-[filter,opacity] duration-300',
                  !astraInstalled && 'grayscale opacity-55'
              )}
          >
            <div className={cn(
                'absolute inset-0 rounded-[1.5rem] blur-xl transition-opacity duration-300',
                astraInstalled ? 'bg-[#625ce0]/20 opacity-70 group-hover:opacity-100' : 'bg-white/[0.04] opacity-60'
            )} />
            {iconSrc && !iconFailed ? (
                <img
                    src={iconSrc}
                    alt={`${server.name} Server-Icon`}
                    loading="lazy"
                    decoding="async"
                    onError={() => setIconFailed(true)}
                    className={cn(
                        'relative h-[76px] w-[76px] rounded-[1.35rem] border border-white/[0.09] object-cover shadow-[0_8px_22px_-12px_rgba(0,0,0,0.95)] transition-transform duration-300',
                        astraInstalled && 'group-hover:scale-[1.04]'
                    )}
                />
            ) : (
                <div className={cn(
                    'relative flex h-[76px] w-[76px] items-center justify-center rounded-[1.35rem] border border-white/[0.09] text-xl font-bold text-white shadow-inner transition-transform duration-300',
                    astraInstalled && 'group-hover:scale-[1.04]',
                    colorClass
                )}>
                  {server.initials}
                </div>
            )}
          </div>

          <div className="flex min-h-[34px] w-full items-center justify-center px-2">
            <h4 title={server.name} className="max-w-full truncate rounded-lg border border-white/[0.055] bg-white/[0.055] px-3 py-1.5 text-[0.86rem] font-semibold tracking-[-0.015em] text-[#f0f1f7] shadow-sm">
              {server.name}
            </h4>
          </div>

          {/* Discord-Berechtigung: Eigentümer oder Administrator */}
          <div className="mt-2 flex min-h-[22px] items-center justify-center">
            <span
                className={cn(
                    'inline-flex items-center rounded-full border px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.075em]',
                    server.owner
                        ? 'border-[#817aff]/25 bg-[#625ce0]/[0.13] text-[#c5c0ff]'
                        : 'border-white/[0.08] bg-white/[0.035] text-[#9299ad]'
                )}
            >
              {server.owner ? 'Eigentümer' : 'Admin'}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-center gap-1.5 text-[0.75rem]">
            {astraInstalled ? (
                <>
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-30" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.65)]" />
              </span>
                  <span className="font-medium text-[#aeb5c7]">Astra ist hier</span>
                </>
            ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-[#73798a]" />
                  <span className="font-medium text-[#a0a6b6]">Astra nicht installiert</span>
                </>
            )}
          </div>

          {astraInstalled && (
              <div className="mt-3 flex min-h-[25px] flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.07] bg-white/[0.035] px-2 py-1 text-[0.68rem] text-[#aab1c5]">
              <Hash className="h-3 w-3 text-[#818aa5]" />
              <span className="tabular-nums">{details ? details.channelCount.toLocaleString('de-DE') : '–'}</span> Kanäle
            </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.07] bg-white/[0.035] px-2 py-1 text-[0.68rem] text-[#aab1c5]">
              <Shield className="h-3 w-3 text-[#818aa5]" />
              <span className="tabular-nums">{details ? details.roleCount.toLocaleString('de-DE') : '–'}</span> Rollen
            </span>
              </div>
          )}

          <div className="mt-auto flex w-full items-end justify-center pt-4">
            {astraInstalled ? (
                <button
                    type="button"
                    onClick={onManage}
                    className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#625ce0]/45 bg-[#4b46c8]/[0.13] text-[0.78rem] font-semibold text-[#d8d5ff] transition-all duration-200 hover:border-[#817aff]/75 hover:bg-[#4b46c8]/[0.28] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff]/45"
                >
                  <Settings className="h-3.5 w-3.5" /> Server verwalten <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                </button>
            ) : (
                <a
                    href={appConfig.botInviteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#a87943]/25 bg-[#a87943]/[0.07] text-[0.78rem] font-semibold text-[#e2ad72] transition-all duration-200 hover:border-[#d59b5c]/55 hover:bg-[#a87943]/[0.14] hover:text-[#ffd09a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2ad72]/35"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Astra einladen
                </a>
            )}
          </div>
        </div>
      </article>
  );
};


// --- Main Component ---

export const Servers = () => {
  const { servers, selectServer, selectedServer, loadingState, refresh } = useServerContext();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [managingServerId, setManagingServerId] = useState<string | null>(null);
  const navigate = useNavigate();

  // Route-parametrisierten Server ermitteln (Quelle der Wahrheit)
  const path = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : '';
  const routeMatch = path.match(/^\/servers\/(.+)$/);
  const routeServerId = routeMatch && routeMatch[1] ? decodeURIComponent(routeMatch[1]) : null;

  // Öffne die Verwaltungsansicht nur nach expliziter Nutzeraktion (z. B. Button "Verwalten").
  // Keine automatische Synchronisierung von ausgewähltem Server → Liste soll zuerst sichtbar sein.

  const displayName = user?.display_name || user?.username || 'Benutzer';

  // Filtered servers
  const filteredServers = useMemo(() => {
    return servers.filter((server) => {
      const matchesSearch = server.name.toLowerCase().includes(search.toLowerCase());
      const matchesFilter =
          filter === 'all' ||
          (filter === 'owner' && server.owner) ||
          (filter === 'admin' && !server.owner);
      return matchesSearch && matchesFilter;
    });
  }, [search, filter, servers]);

  // Server werden unabhängig von der gewählten Rollen-/Suchfilterung
  // in zwei klar getrennte Gruppen aufgeteilt.
  const installedServers = useMemo(
      () => filteredServers.filter((server) => server.astraInstalled === true),
      [filteredServers]
  );

  const notInstalledServers = useMemo(
      () => filteredServers.filter((server) => server.astraInstalled !== true),
      [filteredServers]
  );

  const filterButtons: { label: string; value: FilterType }[] = [
    { label: 'Alle Server', value: 'all' },
    { label: 'Eigene Server', value: 'owner' },
    { label: 'Admin-Zugriff', value: 'admin' },
  ];

  // --- Loading State ---
  if (loadingState.status === 'idle' || loadingState.status === 'loading') {
    const loadingMessage = loadingState.status === 'loading' && loadingState.message
        ? loadingState.message
        : 'Serverliste wird geladen…';

    return (
        <div className="space-y-5 lg:space-y-6 w-full">
          <section className="pt-2 lg:pt-3 space-y-2">
            <h2 className="text-[2.65rem] xl:text-[2.95rem] font-semibold text-white tracking-[-0.02em] leading-[1.1]">
              {getGreeting()}, {displayName}
            </h2>
          </section>
          <div className="bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] border border-[#2d3246] rounded-[1.15rem] p-10 shadow-astra text-center">
            <MiniLoader label={loadingMessage} />
          </div>
        </div>
    );
  }

  // --- Unavailable State ---
  if (loadingState.status === 'unavailable') {
    return (
        <div className="space-y-5 lg:space-y-6 w-full">
          <section className="pt-2 lg:pt-3 space-y-2">
            <h2 className="text-[2.65rem] xl:text-[2.95rem] font-semibold text-white tracking-[-0.02em] leading-[1.1]">
              {getGreeting()}, {displayName}
            </h2>
            <p className="text-[#c1c7de] text-[1.75rem] xl:text-[1.95rem] font-normal max-w-4xl leading-tight">
              Astra ist derzeit nicht erreichbar.
            </p>
          </section>
          <div className="bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] border border-[#2d3246] rounded-[1.15rem] p-10 shadow-astra text-center space-y-3">
            <WifiOff className="w-10 h-10 text-[#8288a5] mx-auto" />
            <p className="text-[#9ca2be] text-[1.1rem] font-medium">Astra ist derzeit nicht erreichbar.</p>
            <p className="text-[#6b7194] text-[0.9rem]">Bitte versuche es später erneut.</p>
            <button
                onClick={refresh}
                className="mt-2 flex items-center gap-2 px-4 h-10 rounded-xl border border-[#5f58d8] bg-[linear-gradient(90deg,rgba(83,76,205,0.5)_0%,rgba(83,76,205,0.25)_100%)] text-white text-[0.88rem] font-semibold hover:border-[#8881ff] hover:shadow-[0_14px_30px_-18px_rgba(110,100,255,0.8)] transition-all duration-300 mx-auto"
            >
              <RefreshCw className="w-4 h-4" />
              Erneut versuchen
            </button>
          </div>
        </div>
    );
  }

  // --- Error State ---
  if (loadingState.status === 'error') {
    return (
        <div className="space-y-5 lg:space-y-6 w-full">
          <section className="pt-2 lg:pt-3 space-y-2">
            <h2 className="text-[2.65rem] xl:text-[2.95rem] font-semibold text-white tracking-[-0.02em] leading-[1.1]">
              {getGreeting()}, {displayName}
            </h2>
            <p className="text-[#c1c7de] text-[1.75rem] xl:text-[1.95rem] font-normal max-w-4xl leading-tight">
              Fehler beim Laden der Server.
            </p>
          </section>
          <div className="bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] border border-[#2d3246] rounded-[1.15rem] p-10 shadow-astra text-center space-y-3">
            <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
            <p className="text-[#9ca2be] text-[1.1rem] font-medium">{loadingState.error}</p>
            <button
                onClick={refresh}
                className="mt-2 flex items-center gap-2 px-4 h-10 rounded-xl border border-[#5f58d8] bg-[linear-gradient(90deg,rgba(83,76,205,0.5)_0%,rgba(83,76,205,0.25)_100%)] text-white text-[0.88rem] font-semibold hover:border-[#8881ff] hover:shadow-[0_14px_30px_-18px_rgba(110,100,255,0.8)] transition-all duration-300 mx-auto"
            >
              <RefreshCw className="w-4 h-4" />
              Erneut versuchen
            </button>
          </div>
        </div>
    );
  }

  // --- Server Management View ---
  const managingServer = routeServerId
      ? servers.find((s) => s.id === routeServerId) ?? null
      : null;

  if (managingServer) {
    return (
        <div className="space-y-5 lg:space-y-6 w-full">
          <section className="space-y-2 pt-2 lg:pt-3">
            <button
                onClick={() => { window.location.href = '/servers'; }}
                className="text-[#9d94ff] hover:text-astra-cyan text-[1rem] font-medium transition-colors duration-300 mb-1 flex items-center gap-1.5"
            >
              ← Zurück zur Serverliste
            </button>
            <h2 className="text-[2.65rem] xl:text-[2.95rem] font-semibold text-white tracking-[-0.02em] flex flex-wrap items-center gap-3 leading-[1.1]">
              {managingServer.name}
            </h2>
            <p className="text-[#c1c7de] text-[1.75rem] xl:text-[1.95rem] font-normal max-w-4xl leading-tight">
              Serververwaltung für {managingServer.name}
            </p>
          </section>

          <div className="bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] border border-[#2d3246] rounded-[1.15rem] p-5 space-y-4 shadow-astra">
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-[#9d94ff]" />
              <h3 className="text-white font-semibold text-[2.1rem] tracking-tight leading-none">Serververwaltung</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#1a1e33] border border-[#2d3246] rounded-xl p-4 space-y-2">
                <p className="text-[#8288a5] text-[0.73rem] font-medium uppercase tracking-[0.08em]">Mitglieder</p>
                <p className="text-white text-[1.1rem] font-semibold">{managingServer.memberCount.toLocaleString('de-DE')}</p>
              </div>
              <div className="bg-[#1a1e33] border border-[#2d3246] rounded-xl p-4 space-y-2">
                <p className="text-[#8288a5] text-[0.73rem] font-medium uppercase tracking-[0.08em]">Status</p>
                <p className="text-emerald-300 text-[1.1rem] font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Astra installiert
                </p>
              </div>
              <div className="bg-[#1a1e33] border border-[#2d3246] rounded-xl p-4 space-y-2">
                <p className="text-[#8288a5] text-[0.73rem] font-medium uppercase tracking-[0.08em]">Rolle</p>
                <p className="text-white text-[1.1rem] font-semibold">{managingServer.owner ? 'Eigentümer' : 'Administrator'}</p>
              </div>
            </div>
            <div className="mt-4 p-6 rounded-xl border border-[#2d3246] bg-[#12152480] text-center">
              <p className="text-[#9ca2be] text-[1.1rem]">
                Die Serververwaltung wird in einem zukünftigen Update verfügbar sein.
              </p>
            </div>
          </div>
        </div>
    );
  }

  // --- Main Server List View ---
  return (
      <div className="space-y-5 lg:space-y-6 w-full">
        {/* Greeting */}
        <section className="pt-2 lg:pt-3">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-3">
            <div className="space-y-2">
              <h2 className="text-[1.8rem] xs:text-[2.2rem] sm:text-[2.65rem] xl:text-[2.95rem] font-semibold text-white tracking-[-0.02em] leading-[1.1]">
                {getGreeting()}, {displayName}
              </h2>
              <p className="text-[#c1c7de] text-[1.1rem] xs:text-[1.3rem] sm:text-[1.75rem] xl:text-[1.95rem] font-normal max-w-4xl leading-tight">
                Du verwaltest {servers.length} Server mit Astra.
              </p>
            </div>
            <button
                onClick={refresh}
                disabled={false}
                className="flex items-center justify-center gap-2 px-4 h-11 sm:h-10 rounded-xl border border-[#5f58d8] bg-[linear-gradient(90deg,rgba(83,76,205,0.5)_0%,rgba(83,76,205,0.25)_100%)] text-white text-[0.88rem] font-semibold hover:border-[#8881ff] hover:shadow-[0_14px_30px_-18px_rgba(110,100,255,0.8)] transition-all duration-300 shrink-0 disabled:opacity-60 w-full sm:w-auto"
            >
              <RefreshCw className="w-4 h-4" />
              Aktualisieren
            </button>
          </div>
        </section>

        {/* Search & Filters */}
        <div className="bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] border border-[#2d3246] rounded-[1.15rem] p-4 xs:p-5 shadow-astra space-y-4">
          <div className="flex flex-col gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[#8288a5] pointer-events-none" />
              <input
                  type="text"
                  placeholder="Server suchen..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full h-11 pl-11 pr-4 bg-[#1a1e33] border border-[#2d3246] rounded-xl text-white text-[0.95rem] font-medium placeholder:text-[#6b7194] focus:outline-none focus:border-[#5f58d8] focus:ring-1 focus:ring-[#5f58d8]/30 transition-all duration-200"
              />
            </div>
            <div className="flex flex-col xs:flex-row xs:items-center gap-2">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#8288a5] shrink-0" />
                <span className="text-[0.82rem] font-bold uppercase tracking-wider text-[#6b7194] xs:hidden">Filter</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {filterButtons.map((btn) => (
                    <button
                        key={btn.value}
                        onClick={() => setFilter(btn.value)}
                        className={cn(
                            "flex-1 xs:flex-none px-3 h-10 xs:h-11 rounded-xl text-[0.82rem] xs:text-[0.88rem] font-medium transition-all duration-200 border whitespace-nowrap",
                            filter === btn.value
                                ? "bg-[linear-gradient(90deg,rgba(83,76,205,0.6)_0%,rgba(83,76,205,0.3)_100%)] border-[#5f58d8] text-white shadow-[0_10px_26px_-18px_rgba(75,70,200,0.92)]"
                                : "text-[#acb3cf] border-[#2d3246] bg-[#1a1e33] hover:text-[#f0f2ff] hover:border-[#373c53]"
                        )}
                    >
                      {btn.label}
                    </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Server nach Installationsstatus gruppieren */}
        {filteredServers.length === 0 ? (
            <div className="bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] border border-[#2d3246] rounded-[1.15rem] p-10 shadow-astra text-center">
              <Server className="w-10 h-10 text-[#8288a5] mx-auto mb-3" />
              <p className="text-[#9ca2be] text-[1.1rem] font-medium">
                {servers.length === 0 ? 'Keine verwaltbaren Server gefunden.' : 'Keine Server gefunden.'}
              </p>
              <p className="text-[#6b7194] text-[0.9rem] mt-1">
                {servers.length === 0
                    ? 'Lade Astra auf einen Server ein, auf dem du Verwaltungsrechte besitzt.'
                    : 'Passe deine Suche oder Filter an.'}
              </p>
              {servers.length === 0 && (
                  <a
                      href={appConfig.botInviteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 px-4 h-10 rounded-xl border border-[#2d3246] bg-[#1a1e33] text-[#acb3cf] text-[0.88rem] font-semibold hover:text-white hover:border-[#5f58d8] hover:bg-[linear-gradient(90deg,rgba(83,76,205,0.4)_0%,rgba(83,76,205,0.2)_100%)] transition-all duration-300"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Astra einladen
                  </a>
              )}
            </div>
        ) : (
            <div className="max-w-[1500px] space-y-8">
              {/* Gruppe 1: Astra installiert */}
              {installedServers.length > 0 && (
                  <section className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/15 bg-emerald-400/[0.08]">
                        <Bot className="h-4 w-4 text-emerald-300" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[1.05rem] font-semibold tracking-tight text-white">
                            Astra installiert
                          </h3>
                          <span className="rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] px-2 py-0.5 text-[0.68rem] font-semibold tabular-nums text-emerald-200">
                            {installedServers.length}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[0.78rem] text-[#858ca2]">
                          Diese Server kannst du direkt mit Astra verwalten.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                      {installedServers.map((server, idx) => (
                          <ServerCard
                              key={server.id}
                              server={server}
                              colorClass={iconColors[idx % iconColors.length]}
                              onManage={() => {
                                selectServer(server.id);
                                navigate(`/servers/${server.id}`);
                              }}
                          />
                      ))}
                    </div>
                  </section>
              )}

              {/* Gruppe 2: Astra nicht installiert */}
              {notInstalledServers.length > 0 && (
                  <section className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-300/15 bg-amber-300/[0.07]">
                        <BotOff className="h-4 w-4 text-amber-200" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[1.05rem] font-semibold tracking-tight text-white">
                            Astra nicht installiert
                          </h3>
                          <span className="rounded-full border border-amber-300/15 bg-amber-300/[0.07] px-2 py-0.5 text-[0.68rem] font-semibold tabular-nums text-amber-200">
                            {notInstalledServers.length}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[0.78rem] text-[#858ca2]">
                          Lade Astra auf diese Server ein, um sie hier verwalten zu können.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                      {notInstalledServers.map((server, idx) => (
                          <ServerCard
                              key={server.id}
                              server={server}
                              colorClass={iconColors[(installedServers.length + idx) % iconColors.length]}
                              onManage={() => {
                                selectServer(server.id);
                                window.open(appConfig.botInviteUrl, '_blank', 'noopener,noreferrer');
                              }}
                          />
                      ))}
                    </div>
                  </section>
              )}
            </div>
        )}

        {/* Missing Server Hint */}
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl border border-[#2d3246] bg-[#141728]/60 text-[#8288a5] text-[0.85rem] leading-relaxed">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
          Ein Server fehlt? Du brauchst dort das Recht „Server verwalten". Nach dem Einladen von Astra kannst du auf „Aktualisieren" klicken.
        </span>
        </div>
      </div>
  );
};
