
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  Info,
  Loader2,
  LockKeyhole,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useParams } from 'react-router-dom';
import { permissionsApi, type ApiError } from '@/services/permissions-api';
import type {
  PermModuleSummary,
  PermissionsDetailsResponse,
  PermissionsSummaryResponse,
} from '@/types/permissions';
import { cn } from '@/lib/utils';

// ============================================================
// CONFIG
// ============================================================

const statusConfig = {
  ok: {
    label: 'Alles in Ordnung',
    shortLabel: 'OK',
    icon: CheckCircle2,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    dot: 'bg-emerald-400',
  },
  warning: {
    label: 'Hinweis erforderlich',
    shortLabel: 'Hinweis',
    icon: AlertTriangle,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    dot: 'bg-amber-400',
  },
  error: {
    label: 'Handlungsbedarf',
    shortLabel: 'Fehler',
    icon: ShieldAlert,
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    dot: 'bg-red-400',
  },
} as const;

const moduleConfig: Record<
    string,
    {
      label: string;
      description: string;
      icon: React.ElementType;
    }
> = {
  tickets: {
    label: 'Tickets',
    description: 'Ticketverwaltung und Support',
    icon: LockKeyhole,
  },
  // Hinweis: Im Dashboard existieren nur drei Bereiche.
  // moderation wird im UI als "Automoderation" benannt.
  moderation: {
    label: 'Automoderation',
    description: 'Automatische Moderationsregeln und Prüfungen',
    icon: Shield,
  },
  roles: {
    label: 'Rollenmanagement',
    description: 'Rollenverwaltung und Zuweisungen',
    icon: ShieldCheck,
  },
};

const permissionLabels: Record<string, string> = {
  VIEW_CHANNEL: 'Kanäle ansehen',
  SEND_MESSAGES: 'Nachrichten senden',
  READ_MESSAGE_HISTORY: 'Nachrichtenverlauf lesen',
  MANAGE_THREADS: 'Threads verwalten',
  KICK_MEMBERS: 'Mitglieder entfernen',
  BAN_MEMBERS: 'Mitglieder bannen',
  MANAGE_MESSAGES: 'Nachrichten verwalten',
  MANAGE_ROLES: 'Rollen verwalten',
  ADMINISTRATOR: 'Administrator',
  CONNECT: 'Sprachkanälen beitreten',
  SPEAK: 'In Sprachkanälen sprechen',
  EMBED_LINKS: 'Links einbetten',
  ATTACH_FILES: 'Dateien anhängen',
  ADD_REACTIONS: 'Reaktionen hinzufügen',
  MANAGE_CHANNELS: 'Kanäle verwalten',
  MANAGE_GUILD: 'Server verwalten',
};

const checkTypeLabels: Record<string, string> = {
  permission: 'Serverberechtigung',
  'channel-permission': 'Channel-Berechtigung',
};

const permissionLabel = (key: string) =>
    permissionLabels[key] ?? key.replaceAll('_', ' ');

const getModuleLabel = (module: string) =>
    moduleConfig[module]?.label ?? module;

const formatDate = (value?: string) => {
  if (!value) return 'Unbekannt';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Unbekannt';

  return new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
};

// ============================================================
// STATUS BADGE
// ============================================================

const StatusBadge: React.FC<{
  status: 'ok' | 'warning' | 'error';
  compact?: boolean;
}> = ({ status, compact = false }) => {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
      <span
          className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-lg border font-semibold',
              config.bg,
              config.border,
              config.color,
              compact ? 'px-2 py-1 text-[0.7rem]' : 'px-2.5 py-1.5 text-xs'
          )}
      >
      <Icon className="h-3.5 w-3.5" />
        {compact ? config.shortLabel : config.label}
    </span>
  );
};

// ============================================================
// EMPTY STATE
// ============================================================

const EmptyState: React.FC<{
  title: string;
  description: string;
}> = ({ title, description }) => (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-layout-divider bg-[#111421]/40 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-astra-purple/20 bg-astra-purple/10 text-astra-cyan">
        <ShieldCheck className="h-6 w-6" />
      </div>
      <p className="text-sm font-semibold text-[#e2e7fa]">{title}</p>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#858ca8]">
        {description}
      </p>
    </div>
);

// ============================================================
// MODULE CARD
// ============================================================

const ModuleCard: React.FC<{
  item: PermModuleSummary;
  onClick: () => void;
}> = ({ item, onClick }) => {
  const config = moduleConfig[item.module];
  const Icon = config?.icon ?? Shield;

  return (
      <button
          type="button"
          onClick={onClick}
          className={cn(
              'group relative flex min-h-[178px] w-full flex-col overflow-hidden rounded-2xl',
              'border border-layout-divider bg-[#151827]/80 p-4 text-left',
              'transition-all duration-200',
              'hover:-translate-y-0.5 hover:border-astra-purple/50 hover:bg-[#191d31]',
              'hover:shadow-[0_8px_30px_rgba(75,70,200,0.10)]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-astra-purple/60'
          )}
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-astra-purple/0 blur-3xl transition-colors duration-300 group-hover:bg-astra-purple/15" />

        <div className="relative flex w-full items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-astra-purple/20 bg-astra-purple/10 text-astra-cyan transition-all duration-200 group-hover:border-astra-purple/40 group-hover:bg-astra-purple/20">
              <Icon className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-[0.95rem] font-semibold text-[#e2e7fa]">
                {config?.label ?? item.module}
              </h3>
              <p className="mt-1 line-clamp-1 text-xs text-[#858ca8]">
                {config?.description ?? 'Modulberechtigungen'}
              </p>
            </div>
          </div>

          <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#666d88] transition-all group-hover:translate-x-0.5 group-hover:text-astra-cyan" />
        </div>

        <div className="relative mt-auto pt-5">
          <div className="flex items-center justify-between gap-2">
            <StatusBadge status={item.status} compact />

            <span className="text-[0.72rem] text-[#858ca8]">
            {item.missing?.length
                ? `${item.missing.length} fehlend`
                : 'Keine fehlenden Pflichtrechte'}
          </span>
          </div>

          {item.notes && (
              <p className="mt-3 line-clamp-2 border-t border-layout-divider pt-3 text-xs leading-relaxed text-[#9299b2]">
                {item.notes}
              </p>
          )}
        </div>
      </button>
  );
};

// ============================================================
// DETAIL CHECK ROW
// ============================================================

const CheckRow: React.FC<{
  check: PermissionsDetailsResponse['checks'][number];
}> = ({ check }) => {
  const isMissingRequired = !check.present && check.required === 'required';
  const isMissingOptional = !check.present && check.required === 'optional';

  return (
      <div className="flex items-start gap-3 border-b border-layout-divider/70 py-3 last:border-0">
        <div
            className={cn(
                'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                check.present
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : isMissingRequired
                        ? 'bg-red-500/10 text-red-400'
                        : 'bg-amber-500/10 text-amber-400'
            )}
        >
          {check.present ? (
              <CheckCircle2 className="h-4 w-4" />
          ) : isMissingRequired ? (
              <AlertCircle className="h-4 w-4" />
          ) : (
              <AlertTriangle className="h-4 w-4" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-[#dce2f7]">
            {permissionLabel(check.key)}
          </span>

            <span
                className={cn(
                    'rounded-md px-1.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide',
                    check.required === 'required'
                        ? 'bg-astra-purple/15 text-[#aaa5ff]'
                        : 'bg-[#252a3d] text-[#9299b2]'
                )}
            >
            {check.required === 'required' ? 'Pflicht' : 'Optional'}
          </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.72rem] text-[#737b99]">
            <span>{checkTypeLabels[check.type] ?? check.type}</span>
            <span className="text-[#4d5570]">·</span>
            <span className="break-all">{check.source}</span>
          </div>

          {check.explanation && (
              <p className="mt-1.5 text-xs leading-relaxed text-[#9299b2]">
                {check.explanation}
              </p>
          )}
        </div>

        <span
            className={cn(
                'shrink-0 pt-1 text-[0.7rem] font-semibold',
                check.present
                    ? 'text-emerald-400'
                    : isMissingRequired
                        ? 'text-red-400'
                        : 'text-amber-400'
            )}
        >
        {check.present
            ? 'Erfüllt'
            : isMissingRequired
                ? 'Fehlt'
                : 'Optional'}
      </span>
      </div>
  );
};

// ============================================================
// DETAILS GROUP
// ============================================================

const DetailGroup: React.FC<{
  title: string;
  checks: PermissionsDetailsResponse['checks'];
}> = ({ title, checks }) => {
  const [expanded, setExpanded] = useState(true);

  const fulfilled = checks.filter((check) => check.present).length;

  return (
      <section className="overflow-hidden rounded-xl border border-layout-divider bg-[#111421]/50">
        <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-white/[0.02]"
        >
          <div>
            <h4 className="text-sm font-semibold text-[#dce2f7]">{title}</h4>
            <p className="mt-1 text-[0.7rem] text-[#858ca8]">
              {fulfilled} von {checks.length} erfüllt
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-[#292e43] sm:block">
              <div
                  className="h-full rounded-full bg-astra-cyan transition-all"
                  style={{
                    width: `${checks.length ? (fulfilled / checks.length) * 100 : 0}%`,
                  }}
              />
            </div>
            <ChevronDown
                className={cn(
                    'h-4 w-4 text-[#858ca8] transition-transform',
                    expanded && 'rotate-180'
                )}
            />
          </div>
        </button>

        {expanded && (
            <div className="border-t border-layout-divider px-4">
              {checks.map((check, index) => (
                  <CheckRow
                      key={`${check.key}-${check.source}-${index}`}
                      check={check}
                  />
              ))}
            </div>
        )}
      </section>
  );
};

// ============================================================
// DETAILS CONTENT
// ============================================================

const DetailsContent: React.FC<{
  details: PermissionsDetailsResponse;
}> = ({ details }) => {
  // Diese Seite bewertet ausschließlich Rechte, die Astra auf dem
  // Discord-Server bzw. in einzelnen Channels besitzt oder benötigt.
  // Gateway-Intents und OAuth-Scopes sind keine Serverberechtigungen
  // und werden deshalb hier bewusst nicht dargestellt.
  const permissionChecks = useMemo(
      () =>
          details.checks.filter(
              (check) =>
                  check.type === 'permission' ||
                  check.type === 'channel-permission'
          ),
      [details.checks]
  );

  const groups = useMemo(() => {
    const definitions = [
      { type: 'permission', label: 'Discord-Serverberechtigungen' },
      { type: 'channel-permission', label: 'Channel-Berechtigungen' },
    ] as const;

    return definitions
        .map((definition) => ({
          ...definition,
          checks: permissionChecks.filter(
              (check) => check.type === definition.type
          ),
        }))
        .filter((group) => group.checks.length > 0);
  }, [permissionChecks]);

  const missingRequired = permissionChecks.filter(
      (check) => !check.present && check.required === 'required'
  );

  const missingOptional = permissionChecks.filter(
      (check) => !check.present && check.required === 'optional'
  );

  return (
      <div className="space-y-5">
        {/* Module status */}

        <div className="rounded-xl border border-layout-divider bg-[#111421]/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <StatusBadge status={details.status} />
              <p className="mt-2 text-sm text-[#9299b2]">
                {permissionChecks.length} Discord-Berechtigungsprüfungen
              </p>
            </div>

            <div className="flex gap-2">
              <div className="rounded-lg border border-red-500/15 bg-red-500/5 px-3 py-2">
                <p className="text-lg font-bold text-red-400">
                  {missingRequired.length}
                </p>
                <p className="text-[0.65rem] text-[#858ca8]">Pflicht fehlt</p>
              </div>

              <div className="rounded-lg border border-amber-500/15 bg-amber-500/5 px-3 py-2">
                <p className="text-lg font-bold text-amber-400">
                  {missingOptional.length}
                </p>
                <p className="text-[0.65rem] text-[#858ca8]">Optional fehlt</p>
              </div>
            </div>
          </div>
        </div>

        {/* Checks */}

        <div>
          <div className="mb-3">
            <h3 className="text-sm font-semibold text-[#e2e7fa]">Prüfungen</h3>
            <p className="mt-1 text-xs text-[#858ca8]">
              Prüfe die Serverrechte von Astra und die kanalbezogenen Berechtigungen.
            </p>
          </div>

          {groups.length ? (
              <div className="space-y-2.5">
                {groups.map((group) => (
                    <DetailGroup
                        key={group.type}
                        title={group.label}
                        checks={group.checks}
                    />
                ))}
              </div>
          ) : (
              <EmptyState
                  title="Keine Discord-Berechtigungen zu prüfen"
                  description="Für dieses Modul wurden keine Server- oder Channel-Berechtigungen zurückgegeben."
              />
          )}
        </div>

        {/* Affected resources */}

        {details.affectedResources?.length > 0 && (
            <div>
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-[#e2e7fa]">
                  Betroffene Ressourcen
                </h3>
                <p className="mt-1 text-xs text-[#858ca8]">
                  Hier findest du konkrete Einschränkungen auf deinem Server.
                </p>
              </div>

              <div className="space-y-2">
                {details.affectedResources.map((resource, index) => {
                  if (resource.type === 'channel') {
                    const channelPermissions = [
                      ...(resource.missing ?? []),
                      ...(resource.denied ?? []),
                    ];

                    return (
                        <div
                            key={`channel-${resource.id}-${index}`}
                            className="rounded-xl border border-layout-divider bg-[#111421]/50 p-4"
                        >
                          <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-astra-purple/10 text-astra-cyan">
                              <Activity className="h-4 w-4" />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-[#dce2f7]">
                                #{resource.name || resource.id}
                              </p>
                              <p className="mt-1 break-all text-[0.7rem] text-[#737b99]">
                                Channel-ID: {resource.id}
                              </p>

                              {channelPermissions.length > 0 && (
                                  <div className="mt-3 flex flex-wrap gap-1.5">
                                    {[...new Set(channelPermissions)].map((key) => (
                                        <span
                                            key={key}
                                            className="rounded-md border border-red-500/15 bg-red-500/5 px-2 py-1 text-[0.7rem] text-red-300"
                                        >
                                {permissionLabel(key)}
                              </span>
                                    ))}
                                  </div>
                              )}
                            </div>

                            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                          </div>
                        </div>
                    );
                  }

                  return (
                      <div
                          key={`hierarchy-${index}`}
                          className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4"
                      >
                        <div className="flex items-start gap-3">
                          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#e2e7fa]">
                              Rollen-Hierarchie
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#9299b2]">
                              {resource.note ||
                                  'Einige Rollen können aufgrund ihrer Position nicht verwaltet werden.'}
                            </p>

                            {resource.blockedRoleIds.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-1.5">
                                  {resource.blockedRoleIds.map((id) => (
                                      <span
                                          key={id}
                                          className="rounded-md border border-amber-500/15 bg-amber-500/5 px-2 py-1 font-mono text-[0.68rem] text-amber-300"
                                      >
                              {id}
                            </span>
                                  ))}
                                </div>
                            )}
                          </div>
                        </div>
                      </div>
                  );
                })}
              </div>
            </div>
        )}

        {/* Recommendations */}

        {details.recommendations?.length > 0 && (
            <div>
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-[#e2e7fa]">
                  Empfehlungen
                </h3>
                <p className="mt-1 text-xs text-[#858ca8]">
                  Maßnahmen, um die Berechtigungen zu verbessern.
                </p>
              </div>

              <div className="space-y-2">
                {details.recommendations.map((recommendation, index) => (
                    <div
                        key={`${recommendation.key}-${index}`}
                        className="flex items-start gap-3 rounded-xl border border-layout-divider bg-[#111421]/50 p-4"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-astra-purple/10 text-astra-cyan">
                        <Sparkles className="h-4 w-4" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-[#dce2f7]">
                            {permissionLabel(recommendation.key)}
                          </p>

                          <span
                              className={cn(
                                  'rounded-md px-1.5 py-0.5 text-[0.62rem] font-bold uppercase',
                                  recommendation.impact === 'high'
                                      ? 'bg-red-500/10 text-red-300'
                                      : recommendation.impact === 'medium'
                                          ? 'bg-amber-500/10 text-amber-300'
                                          : 'bg-[#252a3d] text-[#9299b2]'
                              )}
                          >
                      {recommendation.impact === 'high'
                          ? 'Hohe Auswirkung'
                          : recommendation.impact === 'medium'
                              ? 'Mittlere Auswirkung'
                              : 'Geringe Auswirkung'}
                    </span>
                        </div>

                        <p className="mt-1.5 text-xs leading-relaxed text-[#9299b2]">
                          {recommendation.reason}
                        </p>
                      </div>
                    </div>
                ))}
              </div>
            </div>
        )}
      </div>
  );
};

// ============================================================
// MAIN PAGE
// ============================================================

const ServerPermissions: React.FC = () => {
  const params = useParams();
  const guildId = (params.serverId || params.guildId || params.id) as
      | string
      | undefined;

  const [summary, setSummary] =
      useState<PermissionsSummaryResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);

  const [detailsFor, setDetailsFor] = useState<string | null>(null);
  const [details, setDetails] =
      useState<PermissionsDetailsResponse | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
      'all' | 'ok' | 'warning' | 'error'
  >('all');

  // ----------------------------------------------------------
  // LOAD SUMMARY
  // ----------------------------------------------------------

  const loadSummary = useCallback(
      async (force = false) => {
        if (!guildId) {
          setLoading(false);
          setError('Keine Server-ID gefunden.');
          return;
        }

        if (force) setRefreshing(true);
        else setLoading(true);

        setError(null);
        setErrorCode(null);
        setErrorStatus(null);

        try {
          const result = await permissionsApi.getSummary(
              guildId,
              force ? { force: true } : undefined
          );

          setSummary(result);
        } catch (e: unknown) {
          let message = 'Berechtigungen konnten nicht geladen werden';
          if ((e as ApiError)?.status) {
            const ae = e as ApiError;
            setErrorCode(ae.code ?? null);
            setErrorStatus(ae.status);
            message = ae.message || message;
          } else if (e instanceof Error) {
            message = e.message;
          }
          setError(message);
        } finally {
          setLoading(false);
          setRefreshing(false);
        }
      },
      [guildId]
  );

  useEffect(() => {
    setSummary(null);
    setDetails(null);
    setDetailsFor(null);
    setError(null);
    setErrorCode(null);
    setErrorStatus(null);
    setLoading(true);
    void loadSummary();
  }, [loadSummary]);

  // ----------------------------------------------------------
  // LOAD DETAILS
  // ----------------------------------------------------------

  const openDetails = async (module: string) => {
    if (!guildId) return;

    setDetailsFor(module);
    setDetails(null);
    setDetailsError(null);
    setLoadingDetails(true);

    try {
      const result = await permissionsApi.getDetails(guildId, module);
      setDetails(result);
    } catch (e: unknown) {
      setDetailsError(
          e instanceof Error
              ? e.message
              : 'Die Moduldetails konnten nicht geladen werden.'
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  const closeDetails = () => {
    setDetailsFor(null);
    setDetails(null);
    setDetailsError(null);
  };

  // ----------------------------------------------------------
  // FILTER AND STATS
  // ----------------------------------------------------------

  const stats = useMemo(() => {
    const modules = summary?.modules ?? [];

    return {
      total: modules.length,
      ok: modules.filter((module) => module.status === 'ok').length,
      warning: modules.filter((module) => module.status === 'warning').length,
      error: modules.filter((module) => module.status === 'error').length,
    };
  }, [summary]);

  const filteredModules = useMemo(() => {
    const allow = new Set(['tickets', 'roles', 'moderation']);
    return (summary?.modules ?? [])
      .filter((module) => allow.has(module.module))
      .filter((module) => {
      const label = getModuleLabel(module.module).toLowerCase();
      const matchesSearch = label.includes(search.toLowerCase());

      const matchesStatus =
          statusFilter === 'all' || module.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [summary, search, statusFilter]);

  const overallStatus = summary?.overall.status ?? 'warning';
  const overallConfig = statusConfig[overallStatus];
  const OverallIcon = overallConfig.icon;

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
      <div className="space-y-6">
        {/* HEADER */}

        <SettingsPageHeader
            heading="Serverberechtigungen"
            description="Hier prüft Astra die Discord‑Berechtigungen, die der Bot selbst besitzt. Die Bewertung erfolgt ausschließlich serverseitig."
        />

        {/* TOP ACTIONS */}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#858ca8]">
            <span className="flex h-2 w-2 rounded-full bg-astra-cyan shadow-[0_0_8px_rgba(125,227,255,0.4)]" />
            {summary
                ? `Zuletzt geprüft: ${formatDate(summary.generatedAt)}`
                : 'Warte auf Berechtigungsprüfung'}
          </div>

          <button
              type="button"
              onClick={() => void loadSummary(true)}
              disabled={loading || refreshing}
              className={cn(
                  'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5',
                  'text-sm font-medium transition-all duration-200',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-astra-purple/50',
                  loading || refreshing
                      ? 'cursor-wait border-[#2a2f45] bg-[#171a2b] text-[#737b99]'
                      : 'border-[#343953] bg-[#171a2b] text-[#cdd3ea] hover:border-astra-purple/50 hover:bg-[#1d2238] hover:text-white'
              )}
          >
            <RefreshCw
                className={cn('h-4 w-4', (loading || refreshing) && 'animate-spin')}
            />
            Aktualisieren
          </button>
        </div>

        {/* ERROR STATES (special handling) */}
        {errorCode === 'permission_data_inconsistent' && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-red-400 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-300">Berechtigungsdaten stimmen nicht überein</p>
                <p className="mt-1 text-[0.85rem] leading-relaxed text-red-200/80">
                  Die aus den Discord‑Rollen von Astra berechneten Berechtigungen stimmen nicht mit den effektiven Serverberechtigungen des Bot‑Mitglieds überein. Die Prüfung wurde aus Sicherheitsgründen abgebrochen.
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => void loadSummary(true)}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#2a2f45] bg-[#0f1220] px-3 py-1.5 text-[0.9rem] text-[#cdd3ea] hover:border-astra-purple/40"
                  >
                    <RefreshCw className="h-4 w-4" /> Erneut prüfen
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {errorCode === 'upstream_unavailable' && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-400 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-300">Berechtigungsprüfung nicht verfügbar</p>
                <p className="mt-1 text-[0.85rem] leading-relaxed text-amber-200/80">
                  Die erforderlichen Bot‑ oder Guild‑Daten konnten aktuell nicht zuverlässig abgerufen werden.
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => void loadSummary(true)}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#2a2f45] bg-[#0f1220] px-3 py-1.5 text-[0.9rem] text-[#cdd3ea] hover:border-astra-purple/40"
                  >
                    <RefreshCw className="h-4 w-4" /> Erneut prüfen
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ERROR */}

        {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-red-300">
                  Berechtigungen konnten nicht geladen werden
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#9299b2]">
                  {error}
                </p>
                <button
                    type="button"
                    onClick={() => void loadSummary(true)}
                    className="mt-3 text-xs font-semibold text-astra-cyan transition hover:text-white"
                >
                  Erneut versuchen
                </button>
              </div>
            </div>
        )}

        {/* INITIAL LOADING */}

        {loading && !summary ? (
            <div className="space-y-4">
              <div className="h-44 animate-pulse rounded-2xl border border-layout-divider bg-[#151827]/70" />
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 5 }).map((_, index) => (
                    <div
                        key={index}
                        className="h-40 animate-pulse rounded-2xl border border-layout-divider bg-[#151827]/70"
                    />
                ))}
              </div>
            </div>
        ) : summary ? (
            <>
              {/* OVERALL STATUS */}

              <section
                  className={cn(
                      'relative overflow-hidden rounded-2xl border bg-[#151827]/80 p-5 md:p-6',
                      overallConfig.border
                  )}
              >
                <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-astra-purple/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-28 left-1/3 h-48 w-48 rounded-full bg-astra-cyan/5 blur-3xl" />

                <div className="relative">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-4">
                      <div
                          className={cn(
                              'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border',
                              overallConfig.bg,
                              overallConfig.border,
                              overallConfig.color
                          )}
                      >
                        <OverallIcon className="h-7 w-7" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#858ca8]">
                          Gesamtstatus
                        </p>
                        <h2 className="mt-1 text-xl font-bold tracking-tight text-[#e8ecfa]">
                          {overallConfig.label}
                        </h2>
                        <p className="mt-1 text-xs text-[#9299b2]">
                          {summary.overall.issues.length} erkannte Hinweise und Probleme
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-layout-divider bg-[#101321]/70 px-3 py-2">
                      <Clock3 className="h-4 w-4 text-astra-cyan" />
                      <div>
                        <p className="text-[0.62rem] text-[#737b99]">
                          Letzte Prüfung
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-[#cdd3ea]">
                          {formatDate(summary.generatedAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* STATS */}

                  <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <div className="rounded-xl border border-layout-divider bg-[#101321]/60 p-3.5">
                      <p className="text-[0.7rem] text-[#858ca8]">
                        Geprüfte Module
                      </p>
                      <p className="mt-1.5 text-2xl font-bold text-[#e2e7fa]">
                        {stats.total}
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.04] p-3.5">
                      <p className="text-[0.7rem] text-[#858ca8]">In Ordnung</p>
                      <p className="mt-1.5 text-2xl font-bold text-emerald-400">
                        {stats.ok}
                      </p>
                    </div>

                    <div className="rounded-xl border border-amber-500/15 bg-amber-500/[0.04] p-3.5">
                      <p className="text-[0.7rem] text-[#858ca8]">Hinweise</p>
                      <p className="mt-1.5 text-2xl font-bold text-amber-400">
                        {stats.warning}
                      </p>
                    </div>

                    <div className="rounded-xl border border-red-500/15 bg-red-500/[0.04] p-3.5">
                      <p className="text-[0.7rem] text-[#858ca8]">Probleme</p>
                      <p className="mt-1.5 text-2xl font-bold text-red-400">
                        {stats.error}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* ISSUES */}

              {summary.overall.issues?.length > 0 && (
                  <section className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-[#e2e7fa]">
                          Erkannte Probleme
                        </h3>
                        <p className="mt-1 text-xs text-[#858ca8]">
                          Wichtige Hinweise aus der aktuellen Berechtigungsprüfung.
                        </p>
                      </div>

                      <span className="rounded-lg border border-layout-divider bg-[#151827] px-2.5 py-1 text-xs text-[#9299b2]">
                  {summary.overall.issues.length} Einträge
                </span>
                    </div>

                    <div className="space-y-2">
                      {summary.overall.issues.slice(0, 5).map((issue, index) => {
                        const Icon =
                            issue.level === 'error'
                                ? AlertCircle
                                : issue.level === 'warning'
                                    ? AlertTriangle
                                    : Info;

                        const color =
                            issue.level === 'error'
                                ? 'text-red-400 bg-red-500/10'
                                : issue.level === 'warning'
                                    ? 'text-amber-400 bg-amber-500/10'
                                    : 'text-astra-cyan bg-astra-cyan/10';

                        return (
                            <div
                                key={`${issue.code}-${index}`}
                                className="flex items-start gap-3 rounded-xl border border-layout-divider bg-[#151827]/60 px-4 py-3"
                            >
                              <div
                                  className={cn(
                                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                                      color
                                  )}
                              >
                                <Icon className="h-4 w-4" />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="text-sm leading-relaxed text-[#d0d6eb]">
                                  {issue.message}
                                </p>
                                <p className="mt-1 text-[0.68rem] text-[#737b99]">
                                  {issue.code}
                                </p>
                              </div>
                            </div>
                        );
                      })}

                      {summary.overall.issues.length > 5 && (
                          <p className="px-1 text-xs text-[#737b99]">
                            + {summary.overall.issues.length - 5} weitere Einträge
                          </p>
                      )}
                    </div>
                  </section>
              )}

              {/* MODULES */}

              <section className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#e2e7fa]">
                      Modulübersicht
                    </h3>
                    <p className="mt-1 text-xs text-[#858ca8]">
                      Überprüfe die einzelnen Berechtigungen deiner Astra-Module.
                    </p>
                  </div>

                  <span className="text-xs text-[#737b99]">
                {filteredModules.length} von {summary.modules.length} Modulen
              </span>
                </div>

                {/* FILTER */}

                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative min-w-0 flex-1">
                    <Activity className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737b99]" />
                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Module suchen ..."
                        className={cn(
                            'h-10 w-full rounded-xl border border-layout-divider bg-[#151827]',
                            'pl-9 pr-3 text-sm text-[#dce2f7] outline-none',
                            'placeholder:text-[#666e89] transition',
                            'focus:border-astra-purple/60 focus:ring-2 focus:ring-astra-purple/10'
                        )}
                    />
                  </div>

                  <select
                      value={statusFilter}
                      onChange={(event) =>
                          setStatusFilter(
                              event.target.value as 'all' | 'ok' | 'warning' | 'error'
                          )
                      }
                      className="h-10 rounded-xl border border-layout-divider bg-[#151827] px-3 text-sm text-[#cdd3ea] outline-none transition focus:border-astra-purple/60"
                  >
                    <option value="all">Alle Status</option>
                    <option value="ok">In Ordnung</option>
                    <option value="warning">Hinweise</option>
                    <option value="error">Probleme</option>
                  </select>
                </div>

                {filteredModules.length > 0 ? (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                      {filteredModules.map((module) => (
                          <ModuleCard
                              key={module.module}
                              item={module}
                              onClick={() => void openDetails(module.module)}
                          />
                      ))}
                    </div>
                ) : (
                    <EmptyState
                        title="Keine Module gefunden"
                        description="Passe deine Suche oder den ausgewählten Statusfilter an."
                    />
                )}
              </section>
            </>
        ) : (
            !error && (
                <EmptyState
                    title="Keine Berechtigungsdaten"
                    description="Für diesen Server wurden noch keine Berechtigungsdaten bereitgestellt."
                />
            )
        )}

        {/* DETAILS MODAL */}

        {detailsFor && (
            <div
                className="fixed inset-0 z-[100] flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) closeDetails();
                }}
            >
              <div
                  className={cn(
                      'flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden',
                      'rounded-t-2xl border border-layout-divider bg-[#161a2d]',
                      'shadow-[0_20px_80px_rgba(0,0,0,0.45)]',
                      'sm:rounded-2xl'
                  )}
              >
                {/* MODAL HEADER */}

                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-layout-divider px-5 py-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-astra-purple/20 bg-astra-purple/10 text-astra-cyan">
                      {React.createElement(
                          moduleConfig[detailsFor]?.icon ?? Shield,
                          { className: 'h-5 w-5' }
                      )}
                    </div>

                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-semibold text-white">
                        {getModuleLabel(detailsFor)}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#858ca8]">
                        Berechtigungsdetails
                      </p>
                    </div>
                  </div>

                  <button
                      type="button"
                      onClick={closeDetails}
                      aria-label="Details schließen"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-layout-divider text-[#9299b2] transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-300"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* MODAL CONTENT */}

                <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
                  {loadingDetails ? (
                      <div className="flex min-h-48 flex-col items-center justify-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-astra-purple/10 text-astra-cyan">
                          <Loader2 className="h-5 w-5 animate-spin" />
                        </div>
                        <p className="text-sm font-medium text-[#cdd3ea]">
                          Berechtigungen werden geprüft …
                        </p>
                        <p className="text-xs text-[#737b99]">
                          Die Moduldaten werden geladen.
                        </p>
                      </div>
                  ) : detailsError ? (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                          <AlertCircle className="h-5 w-5" />
                        </div>
                        <p className="text-sm font-semibold text-[#e2e7fa]">
                          Details konnten nicht geladen werden
                        </p>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#858ca8]">
                          {detailsError}
                        </p>
                        <button
                            type="button"
                            onClick={() => void openDetails(detailsFor)}
                            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-astra-purple/30 bg-astra-purple/10 px-3 py-2 text-xs font-semibold text-astra-cyan transition hover:bg-astra-purple/20"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Erneut versuchen
                        </button>
                      </div>
                  ) : details ? (
                      <DetailsContent details={details} />
                  ) : null}
                </div>

                {/* MODAL FOOTER */}

                <div className="flex shrink-0 items-center justify-between gap-3 border-t border-layout-divider bg-[#121526]/80 px-5 py-3">
              <span className="text-[0.68rem] text-[#737b99]">
                Astra Permissions-System
              </span>

                  <button
                      type="button"
                      onClick={closeDetails}
                      className="rounded-lg border border-layout-divider bg-[#20253a] px-4 py-2 text-xs font-semibold text-[#cdd3ea] transition hover:border-astra-purple/40 hover:text-white"
                  >
                    Schließen
                  </button>
                </div>
              </div>
            </div>
        )}
      </div>
  );
};

export default ServerPermissions;
