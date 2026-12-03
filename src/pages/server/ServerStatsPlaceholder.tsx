
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import {
  Users,
  MessageSquare,
  Mic,
  Loader2,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useServerContext } from '@/contexts/ServerContext';
import {
  serverStatsApi,
  type ServerStats30d,
  type DailyStats,
} from '@/services/server-stats-api';
import { apiClient } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

// -----------------------------------------------------------------------------
// Configuration
// -----------------------------------------------------------------------------

const CHART_COLORS = {
  messages: {
    main: '#7de3ff',
    secondary: '#4b46c8',
    glow: 'rgba(125, 227, 255, 0.22)',
    fill: 'url(#messagesGradient)',
  },
  voice: {
    main: '#a78bfa',
    secondary: '#4b46c8',
    glow: 'rgba(167, 139, 250, 0.22)',
    fill: 'url(#voiceGradient)',
  },
};

const CHART_TEXT = '#777e9b';
const CHART_GRID = 'rgba(139, 148, 180, 0.10)';

// -----------------------------------------------------------------------------
// Date and number helpers
// -----------------------------------------------------------------------------

const getLocalDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const fillDailyData = (daily: DailyStats[]): DailyStats[] => {
  const map = new Map(daily.map((entry) => [entry.date, entry]));
  const result: DailyStats[] = [];
  const now = new Date();

  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);

    const key = getLocalDateKey(date);

    result.push(
        map.get(key) ?? {
          date: key,
          messages: 0,
          voice_minutes: 0,
        },
    );
  }

  return result;
};

const formatDateLabel = (date: string): string => {
  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
  });
};

const formatVoiceTime = (minutes: number): string => {
  if (minutes < 60) return `${minutes.toLocaleString('de-DE')} Min.`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours.toLocaleString('de-DE')} Std.`;
  }

  return `${hours.toLocaleString('de-DE')} Std. ${remainingMinutes} Min.`;
};

const formatCompactNumber = (value: number): string => {
  if (value >= 1000000) {
    return `${(value / 1000000).toLocaleString('de-DE', {
      maximumFractionDigits: 1,
    })} Mio.`;
  }

  if (value >= 1000) {
    return `${(value / 1000).toLocaleString('de-DE', {
      maximumFractionDigits: 1,
    })}k`;
  }

  return value.toLocaleString('de-DE');
};

// -----------------------------------------------------------------------------
// Custom chart tooltip
// -----------------------------------------------------------------------------

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    value?: number;
  }>;
  label?: string;
  type: 'messages' | 'voice';
}

const ChartTooltip: React.FC<ChartTooltipProps> = ({
                                                     active,
                                                     payload,
                                                     label,
                                                     type,
                                                   }) => {
  if (!active || !payload?.length) return null;

  const value = Number(payload[0]?.value ?? 0);
  const isMessages = type === 'messages';
  const color = isMessages
      ? CHART_COLORS.messages.main
      : CHART_COLORS.voice.main;

  return (
      <div className="min-w-[180px] rounded-xl border border-[#343951] bg-[#111522]/95 px-4 py-3 shadow-2xl backdrop-blur-xl">
        <p className="mb-2 text-[0.7rem] font-semibold uppercase tracking-wider text-[#7d849f]">
          {label ? formatDateLabel(label) : ''}
        </p>

        <div className="flex items-center gap-2.5">
        <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{
              backgroundColor: color,
              boxShadow: `0 0 10px ${color}`,
            }}
        />

          <span className="text-sm font-semibold text-white">
          {isMessages
              ? `${value.toLocaleString('de-DE')} Nachrichten`
              : formatVoiceTime(value)}
        </span>
        </div>
      </div>
  );
};

// -----------------------------------------------------------------------------
// Statistic card
// -----------------------------------------------------------------------------

interface StatCardProps {
  title: string;
  value: React.ReactNode;
  icon: React.ElementType;
  color: string;
  description: string;
}

const StatCard: React.FC<StatCardProps> = ({
                                             title,
                                             value,
                                             icon: Icon,
                                             color,
                                             description,
                                           }) => (
    <div className="group relative overflow-hidden rounded-2xl border border-[#292e43] bg-[#111522] p-5 transition-all duration-200 hover:border-[#414865]">
      <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/[0.025] blur-2xl transition-opacity group-hover:opacity-100" />

      <div className="relative flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.045]', color)}>
            <Icon className="h-[18px] w-[18px]" />
          </div>

          <span className="truncate text-[0.78rem] font-medium text-[#9299b4]">
          {title}
        </span>
        </div>

        <TrendingUp className="h-4 w-4 shrink-0 text-[#59617e]" />
      </div>

      <div className="relative mt-4">
        <p className="text-[1.65rem] font-bold tracking-tight text-white">
          {value}
        </p>
        <p className="mt-1 text-[0.73rem] text-[#666e8a]">
          {description}
        </p>
      </div>
    </div>
);

// -----------------------------------------------------------------------------
// Reusable chart card
// -----------------------------------------------------------------------------

interface ActivityChartProps {
  title: string;
  description: string;
  data: DailyStats[];
  dataKey: 'messages' | 'voice_minutes';
  type: 'messages' | 'voice';
  icon: React.ElementType;
  gradientId: string;
  color: string;
  glow: string;
  formatValue: (value: number) => string;
}

const ActivityChart: React.FC<ActivityChartProps> = ({
                                                       title,
                                                       description,
                                                       data,
                                                       dataKey,
                                                       type,
                                                       icon: Icon,
                                                       gradientId,
                                                       color,
                                                       glow,
                                                       formatValue,
                                                     }) => {
  const total = data.reduce((sum, entry) => sum + entry[dataKey], 0);
  const average = data.length > 0 ? total / data.length : 0;
  const hasActivity = total > 0;

  return (
      <section className="min-w-0 overflow-hidden rounded-2xl border border-[#292e43] bg-[#11131d] shadow-[0_8px_32px_rgba(0,0,0,0.12)]">
        {/* Chart header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#292e43]/80 px-5 py-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  color,
                  borderColor: `${color}25`,
                  backgroundColor: `${color}10`,
                }}
            >
              <Icon className="h-[19px] w-[19px]" />
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-[0.95rem] font-semibold text-[#e5e9f8]">
                {title}
              </h3>
              <p className="mt-0.5 text-[0.74rem] text-[#747c98]">
                {description}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[#343951]/80 bg-[#1a1d2b] px-3 py-1.5">
          <span className="text-[0.7rem] font-medium text-[#9299b4]">
            Letzte 30 Tage
          </span>
          </div>
        </div>

        {/* Chart summary */}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 px-5 pb-1 pt-5 sm:px-6">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-[#737b98]">
              Gesamt
            </p>
            <p className="mt-1 text-xl font-bold tracking-tight text-white">
              {formatValue(total)}
            </p>
          </div>

          <div className="h-9 w-px bg-[#343951]/70" />

          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-[#737b98]">
              Tagesdurchschnitt
            </p>
            <p className="mt-1 text-xl font-semibold tracking-tight text-[#c2c9df]">
              {formatValue(average)}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2">
          <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: color,
                boxShadow: `0 0 8px ${glow}`,
              }}
          />
            <span className="text-[0.73rem] text-[#8d95af]">
            {type === 'messages' ? 'Nachrichten' : 'Sprachzeit'}
          </span>
          </div>
        </div>

        {/* Chart */}
        <div className="px-3 pb-5 pt-4 sm:px-5">
          <div className="h-[290px] w-full sm:h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                  data={data}
                  margin={{
                    top: 12,
                    right: 12,
                    left: 0,
                    bottom: 0,
                  }}
              >
                <defs>
                  <linearGradient
                      id={gradientId}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                  >
                    <stop offset="0%" stopColor={color} stopOpacity={0.28} />
                    <stop offset="55%" stopColor={color} stopOpacity={0.10} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                    stroke={CHART_GRID}
                    strokeDasharray="3 5"
                    vertical={false}
                />

                <XAxis
                    dataKey="date"
                    tickFormatter={formatDateLabel}
                    tick={{
                      fontSize: 10,
                      fill: CHART_TEXT,
                    }}
                    axisLine={{
                      stroke: '#343951',
                      strokeOpacity: 0.65,
                    }}
                    tickLine={false}
                    tickMargin={12}
                    interval="preserveStartEnd"
                    minTickGap={30}
                />

                <YAxis
                    tick={{
                      fontSize: 10,
                      fill: CHART_TEXT,
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={10}
                    width={48}
                    allowDecimals={false}
                    domain={[
                      0,
                      (max: number) => Math.max(max, type === 'messages' ? 4 : 5),
                    ]}
                    tickFormatter={(value: number) =>
                        type === 'messages'
                            ? formatCompactNumber(value)
                            : value >= 60
                                ? `${Math.floor(value / 60)}h`
                                : `${value}m`
                    }
                />

                <Tooltip
                    content={<ChartTooltip type={type} />}
                    cursor={{
                      stroke: color,
                      strokeOpacity: 0.35,
                      strokeWidth: 1,
                      strokeDasharray: '4 4',
                    }}
                    animationDuration={150}
                />

                <Area
                    type="monotone"
                    dataKey={dataKey}
                    stroke={color}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill={`url(#${gradientId})`}
                    fillOpacity={1}
                    dot={false}
                    activeDot={{
                      r: 5,
                      fill: color,
                      stroke: '#11131d',
                      strokeWidth: 3,
                      style: {
                        filter: `drop-shadow(0 0 6px ${glow})`,
                      },
                    }}
                    isAnimationActive
                    animationDuration={900}
                    animationEasing="ease-out"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {!hasActivity && (
              <div className="mt-1 flex items-center justify-center">
                <p className="text-[0.72rem] text-[#666e8a]">
                  Noch keine Aktivität in diesem Zeitraum
                </p>
              </div>
          )}
        </div>
      </section>
  );
};

// -----------------------------------------------------------------------------
// Main page
// -----------------------------------------------------------------------------

const ServerStatsPlaceholder: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const { user } = useAuth();
  const { selectedServer } = useServerContext();

  const [stats, setStats] = useState<ServerStats30d | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [serverMemberCount, setServerMemberCount] = useState<number | null>(null);

  const load = () => {
    if (!guildId || !user) return;

    setLoading(true);
    setError(null);

    serverStatsApi
        .getStats30d(guildId, user.id)
        .then(setStats)
        .catch((e: any) => {
          setError(e?.message || 'Fehler beim Laden der Statistiken.');
        })
        .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [guildId, user]);

  // Member count from server endpoint
  useEffect(() => {
    if (!guildId) return;

    apiClient
        .get(`/servers/${guildId}`)
        .then(async (res) => {
          if (!res.ok) return;

          const data = await res.json();

          if (data?.server?.memberCount != null) {
            setServerMemberCount(data.server.memberCount);
          }
        })
        .catch(() => {});
  }, [guildId]);

  const daily = stats ? fillDailyData(stats.daily) : [];

  return (
      <div className="space-y-6">
        <SettingsPageHeader
            heading="Server-Statistiken"
            description="Übersicht über Mitglieder, Nachrichten und Voice-Aktivität der letzten 30 Tage."
        />

        {loading ? (
            <div className="flex items-center justify-center gap-3 py-20 text-[#7d849f]">
              <Loader2 className="h-6 w-6 animate-spin text-[#7de3ff]" />
              <span className="text-[0.85rem]">Statistiken werden geladen…</span>
            </div>
        ) : error ? (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.06] p-6 text-center">
              <AlertTriangle className="mx-auto mb-3 h-7 w-7 text-red-400" />
              <p className="mb-4 text-[0.85rem] text-red-300">{error}</p>

              <button
                  onClick={load}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#343951] bg-[#1a1d2b] px-4 py-2.5 text-[0.82rem] font-medium text-[#c1c7de] transition-colors hover:border-[#4b46c8] hover:bg-[#222640]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Erneut versuchen
              </button>
            </div>
        ) : (
            <>
              {/* Statistic cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <StatCard
                    title="Mitglieder"
                    value={(
                        serverMemberCount ??
                        selectedServer?.memberCount ??
                        stats?.members ??
                        0
                    ).toLocaleString('de-DE')}
                    icon={Users}
                    color="text-[#7de3ff]"
                    description="Aktuelle Servergröße"
                />

                <StatCard
                    title="Nachrichten"
                    value={(stats?.messages_30d ?? 0).toLocaleString('de-DE')}
                    icon={MessageSquare}
                    color="text-[#7de3ff]"
                    description="Gesendet in den letzten 30 Tagen"
                />

                <StatCard
                    title="Voice-Zeit"
                    value={formatVoiceTime(stats?.voice_minutes_30d ?? 0)}
                    icon={Mic}
                    color="text-[#a78bfa]"
                    description="Gesamte Sprachaktivität"
                />
              </div>

              {/* Separate activity charts */}
              <div className="grid grid-cols-1 gap-5">
                <ActivityChart
                    title="Nachrichtenaktivität"
                    description="Nachrichten pro Tag im zeitlichen Verlauf"
                    data={daily}
                    dataKey="messages"
                    type="messages"
                    icon={MessageSquare}
                    gradientId="messagesGradient"
                    color={CHART_COLORS.messages.main}
                    glow={CHART_COLORS.messages.glow}
                    formatValue={(value) =>
                        `${Math.round(value).toLocaleString('de-DE')}`
                    }
                />

                <ActivityChart
                    title="Voice-Aktivität"
                    description="Sprachzeit pro Tag im zeitlichen Verlauf"
                    data={daily}
                    dataKey="voice_minutes"
                    type="voice"
                    icon={Mic}
                    gradientId="voiceGradient"
                    color={CHART_COLORS.voice.main}
                    glow={CHART_COLORS.voice.glow}
                    formatValue={formatVoiceTime}
                />
              </div>
            </>
        )}
      </div>
  );
};

export default ServerStatsPlaceholder;
