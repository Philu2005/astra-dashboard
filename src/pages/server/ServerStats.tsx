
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
    CalendarDays,
    Check,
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
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from 'recharts';

// -----------------------------------------------------------------------------
// Configuration
// -----------------------------------------------------------------------------

type Period = 7 | 30;

const CHART_COLORS = {
    messages: {
        main: '#7de3ff',
        gradientStart: '#7de3ff',
        gradientEnd: '#4b46c8',
    },
    voice: {
        main: '#a78bfa',
        gradientStart: '#c4b5fd',
        gradientEnd: '#4b46c8',
    },
};

const CHART_TEXT = '#858da8';
const CHART_GRID = 'rgba(139, 148, 180, 0.10)';
const CHART_AXIS = 'rgba(139, 148, 180, 0.18)';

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

const parseLocalDate = (date: string): Date => {
    const [year, month, day] = date.split('-').map(Number);
    return new Date(year, month - 1, day);
};

const formatDateLabel = (date: string): string => {
    const parsed = parseLocalDate(date);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString('de-DE', {
        day: '2-digit',
        month: '2-digit',
    });
};

const formatFullDate = (date: string): string => {
    const parsed = parseLocalDate(date);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString('de-DE', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
};

const formatVoiceTime = (minutes: number): string => {
    if (minutes < 60) {
        return `${minutes.toLocaleString('de-DE')} Min.`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (remainingMinutes === 0) {
        return `${hours.toLocaleString('de-DE')} Std.`;
    }

    return `${hours.toLocaleString('de-DE')} Std. ${remainingMinutes} Min.`;
};

const formatCompactNumber = (value: number): string => {
    if (value >= 1_000_000) {
        return `${(value / 1_000_000).toLocaleString('de-DE', {
            maximumFractionDigits: 1,
        })} Mio.`;
    }

    if (value >= 1_000) {
        return `${(value / 1_000).toLocaleString('de-DE', {
            maximumFractionDigits: 1,
        })}k`;
    }

    return Math.round(value).toLocaleString('de-DE');
};

// -----------------------------------------------------------------------------
// Period switch
// -----------------------------------------------------------------------------

interface PeriodSwitchProps {
    value: Period;
    onChange: (period: Period) => void;
}

const PeriodSwitch: React.FC<PeriodSwitchProps> = ({
                                                       value,
                                                       onChange,
                                                   }) => (
    <div className="flex flex-col gap-3 rounded-[1.05rem] border border-[#2e334a] bg-[linear-gradient(180deg,#151828_0%,#121524_100%)] p-4 shadow-astra sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#4b46c8]/25 bg-[#4b46c8]/10 text-[#a5a1ff]">
                <CalendarDays className="h-[17px] w-[17px]" />
            </div>

            <div>
                <p className="text-[0.84rem] font-semibold text-[#e5e9f8]">
                    Zeitraum
                </p>
                <p className="mt-0.5 text-[0.72rem] text-[#747c98]">
                    Angezeigten Statistikzeitraum auswählen
                </p>
            </div>
        </div>

        <div
            className="inline-flex w-full rounded-xl border border-[#30364d] bg-[#0c0f19] p-1 sm:w-auto"
            role="group"
            aria-label="Statistikzeitraum auswählen"
        >
            {([7, 30] as const).map((period) => {
                const active = value === period;

                return (
                    <button
                        key={period}
                        type="button"
                        onClick={() => onChange(period)}
                        aria-pressed={active}
                        className={cn(
                            'flex flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-[0.8rem] font-semibold transition-all duration-200 sm:min-w-[112px]',
                            active
                                ? 'border border-[#625bd8]/40 bg-[#4b46c8]/25 text-white shadow-[0_2px_12px_rgba(75,70,200,0.18)]'
                                : 'border border-transparent text-[#858da8] hover:bg-white/[0.04] hover:text-[#dbe3ff]',
                        )}
                    >
                        {active && <Check className="h-3.5 w-3.5 text-[#a5a1ff]" />}
                        {period} Tage
                    </button>
                );
            })}
        </div>
    </div>
);

// -----------------------------------------------------------------------------
// Custom tooltip
// -----------------------------------------------------------------------------

interface ChartTooltipProps {
    active?: boolean;
    payload?: Array<{
        value?: number;
        payload?: DailyStats;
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

    const entry = payload[0];
    const value = Number(entry?.value ?? 0);
    const date = entry?.payload?.date ?? label ?? '';
    const isMessages = type === 'messages';
    const color = isMessages ? CHART_COLORS.messages.main : CHART_COLORS.voice.main;
    const formattedValue = isMessages
        ? `${value.toLocaleString('de-DE')} Nachrichten`
        : formatVoiceTime(value);

    return (
        <div className="pointer-events-none min-w-[190px] overflow-hidden rounded-xl border border-white/[0.12] bg-[#10131f]/[0.98] shadow-[0_16px_48px_rgba(0,0,0,0.55)] ring-1 ring-black/20 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-[0.7rem] font-medium text-[#a6aec8]">
                    <CalendarDays className="h-3.5 w-3.5" />
                    <span>{date ? formatFullDate(date) : ''}</span>
                </div>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}` }} />
            </div>
            <div className="px-3.5 py-3">
                <p className="text-[0.68rem] font-medium text-[#7f89a7]">
                    {isMessages ? 'Nachrichten' : 'Sprachzeit'}
                </p>
                <p className="mt-1 text-[1.05rem] font-bold tracking-tight text-white tabular-nums">
                    {formattedValue}
                </p>
            </div>
            <div className="h-[2px] w-full opacity-90" style={{ backgroundColor: color }} />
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
    <div className="group relative overflow-hidden rounded-[1.05rem] border border-[#2e334a] bg-[linear-gradient(180deg,#151828_0%,#121524_100%)] p-5 transition-all duration-300 hover:border-astra-purple/50 shadow-astra">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(140deg,rgba(255,255,255,0.04)_0%,rgba(255,255,255,0)_42%)]" />

        <div className="relative flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
                <div
                    className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-xl bg-[#1d2238] border border-[#353c56] shadow-[0_12px_26px_-20px_rgba(75,70,200,0.95)] group-hover:text-astra-cyan group-hover:bg-astra-purple/18 transition-all duration-300',
                        color,
                    )}
                >
                    <Icon className="h-[18px] w-[18px]" />
                </div>

                <span className="truncate text-[0.78rem] font-medium text-[#9299b4]">
          {title}
        </span>
            </div>

            <TrendingUp className="h-4 w-4 shrink-0 text-[#59617e]" />
        </div>

        <div className="relative mt-4">
            <p className="text-[1.65rem] font-bold tracking-tight text-white tabular-nums">
                {value}
            </p>

            <p className="mt-1 text-[0.73rem] text-[#666e8a]">
                {description}
            </p>
        </div>
    </div>
);

// -----------------------------------------------------------------------------
// Reusable activity chart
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
    gradientStart: string;
    gradientEnd: string;
    period: Period;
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
                                                         gradientStart,
                                                         gradientEnd,
                                                         period,
                                                         formatValue,
                                                     }) => {
    const total = data.reduce((sum, entry) => sum + entry[dataKey], 0);
    const average = data.length > 0 ? total / data.length : 0;
    const maxValue = Math.max(0, ...data.map((entry) => entry[dataKey]));
    const hasActivity = total > 0;

    const yAxisDomain: [number, (max: number) => number] = [
        0,
        (max: number) => {
            if (max <= 0) return 5;
            return Math.ceil((max * 1.18) / 5) * 5;
        },
    ];

    return (
        <section className="min-w-0 overflow-visible rounded-2xl border border-[#292e43] bg-[#11131d] shadow-[0_8px_32px_rgba(0,0,0,0.12)] transition-colors duration-200 hover:border-[#343b55]">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292e43]/80 px-4 py-4">
                <div className="flex min-w-0 items-center gap-3">
                    <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                        style={{
                            color,
                            borderColor: `${color}30`,
                            backgroundColor: `${color}10`,
                        }}
                    >
                        <Icon className="h-[19px] w-[19px]" />
                    </div>

                    <div className="min-w-0">
                        <h3 className="truncate text-[0.95rem] font-semibold text-[#e5e9f8]">
                            {title}
                        </h3>

                        <p className="mt-0.5 text-[0.68rem] text-[#747c98]">
                            {description}
                        </p>
                    </div>
                </div>

                <div className="rounded-lg border border-[#343951]/80 bg-[#1a1d2b] px-2.5 py-1.5">
          <span className="text-[0.7rem] font-medium text-[#9299b4]">
            Letzte {period} Tage
          </span>
                </div>
            </div>

            {/* Summary */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 px-4 pb-1 pt-4">
                <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-[#737b98]">
                        Gesamt
                    </p>

                    <p className="mt-1 text-xl font-bold tracking-tight text-white tabular-nums">
                        {formatValue(total)}
                    </p>
                </div>

                <div className="h-9 w-px bg-[#343951]/70" />

                <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-[#737b98]">
                        Tagesdurchschnitt
                    </p>

                    <p className="mt-1 text-lg font-semibold tracking-tight text-[#c2c9df] tabular-nums">
                        {formatValue(average)}
                    </p>
                </div>

                <div className="ml-auto flex items-center gap-2">
          <span
              className="h-2 w-2 rounded-full"
              style={{
                  backgroundColor: color,
                  boxShadow: `0 0 8px ${color}`,
              }}
          />

                    <span className="text-[0.73rem] text-[#8d95af]">
            {type === 'messages' ? 'Nachrichten' : 'Sprachzeit'}
          </span>
                </div>
            </div>

            {/* Chart */}
            <div className="px-2.5 pb-4 pt-3 sm:px-3">
                <div className="h-[270px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                            data={data}
                            margin={{
                                top: 12,
                                right: 10,
                                left: -12,
                                bottom: 0,
                            }}
                        >
                            <defs>
                                <linearGradient
                                    id={gradientId}
                                    x1="0"
                                    y1="0"
                                    x2="1"
                                    y2="0"
                                >
                                    <stop offset="0%" stopColor={gradientStart} />
                                    <stop offset="100%" stopColor={gradientEnd} />
                                </linearGradient>
                            </defs>

                            <CartesianGrid
                                stroke={CHART_GRID}
                                strokeDasharray="3 7"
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
                                    stroke: CHART_AXIS,
                                }}
                                tickLine={false}
                                tickMargin={13}
                                interval="preserveStartEnd"
                                minTickGap={30}
                                padding={{
                                    left: 8,
                                    right: 8,
                                }}
                            />

                            <YAxis
                                tick={{
                                    fontSize: 10,
                                    fill: CHART_TEXT,
                                }}
                                axisLine={false}
                                tickLine={false}
                                tickMargin={12}
                                width={48}
                                allowDecimals={false}
                                domain={yAxisDomain}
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
                                    strokeOpacity: 0.55,
                                    strokeWidth: 1,
                                    strokeDasharray: '3 5',
                                }}
                                isAnimationActive={false}
                                animationDuration={0}
                                wrapperStyle={{
                                    outline: 'none',
                                    zIndex: 100,
                                    pointerEvents: 'none',
                                }}
                            />

                            <Line
                                type="monotone"
                                dataKey={dataKey}
                                stroke={color}
                                strokeWidth={3.6}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                dot={false}
                                activeDot={{
                                    r: 6,
                                    fill: color,
                                    stroke: '#11131d',
                                    strokeWidth: 3,
                                    style: {
                                        filter: `drop-shadow(0 0 7px ${color})`,
                                    },
                                }}
                                isAnimationActive={false}
                                connectNulls={false}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {!hasActivity && (
                    <div className="mt-1 flex items-center justify-center">
                        <p className="text-[0.72rem] text-[#666e8a]">
                            Noch keine Aktivität in diesem Zeitraum
                        </p>
                    </div>
                )}

                {hasActivity && (
                    <div className="mt-1 flex items-center justify-between border-t border-[#292e43]/50 px-1 pt-3">
            <span className="text-[0.68rem] text-[#626a86]">
              Spitzenwert
            </span>

                        <span className="text-[0.72rem] font-semibold text-[#aeb6d0] tabular-nums">
              {formatValue(maxValue)}
            </span>
                    </div>
                )}
            </div>
        </section>
    );
};

// -----------------------------------------------------------------------------
// Main page
// -----------------------------------------------------------------------------

const ServerStats: React.FC = () => {
    const { guildId } = useParams<{ guildId: string }>();
    const { user } = useAuth();
    const { selectedServer } = useServerContext();

    const [stats, setStats] = useState<ServerStats30d | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [serverMemberCount, setServerMemberCount] = useState<number | null>(
        null,
    );
    const [period, setPeriod] = useState<Period>(30);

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

    // Always load the 30-day dataset and derive the selected period locally.
    const allDaily = stats ? fillDailyData(stats.daily) : [];
    const daily = allDaily.slice(-period);

    const messagesTotal = daily.reduce(
        (sum, entry) => sum + entry.messages,
        0,
    );

    const voiceTotal = daily.reduce(
        (sum, entry) => sum + entry.voice_minutes,
        0,
    );

    return (
        <div className="space-y-6">
            <SettingsPageHeader
                heading="Server-Statistiken"
                description="Übersicht über Mitglieder, Nachrichten und Voice-Aktivität."
            />

            {loading ? (
                <div className="flex items-center justify-center gap-3 py-20 text-[#7d849f]">
                    <Loader2 className="h-6 w-6 animate-spin text-[#7de3ff]" />
                    <span className="text-[0.85rem]">Statistiken werden geladen…</span>
                </div>
            ) : error ? (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.06] p-6 text-center">
                    <AlertTriangle className="mx-auto mb-3 h-7 w-7 text-red-400" />

                    <p className="mb-4 text-[0.85rem] text-red-300">
                        {error}
                    </p>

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
                    {/* Global period switch */}
                    <PeriodSwitch
                        value={period}
                        onChange={setPeriod}
                    />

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
                            title={`Nachrichten (${period} Tage)`}
                            value={messagesTotal.toLocaleString('de-DE')}
                            icon={MessageSquare}
                            color="text-[#7de3ff]"
                            description={`Gesendet in den letzten ${period} Tagen`}
                        />

                        <StatCard
                            title={`Voice-Zeit (${period} Tage)`}
                            value={formatVoiceTime(voiceTotal)}
                            icon={Mic}
                            color="text-[#a78bfa]"
                            description={`Gesamte Sprachaktivität der letzten ${period} Tage`}
                        />
                    </div>

                    {/* Separate activity charts */}
                    <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
                        <ActivityChart
                            title="Nachrichtenaktivität"
                            description="Nachrichten pro Tag im zeitlichen Verlauf"
                            data={daily}
                            dataKey="messages"
                            type="messages"
                            icon={MessageSquare}
                            gradientId="messagesLineGradient"
                            color={CHART_COLORS.messages.main}
                            gradientStart={CHART_COLORS.messages.gradientStart}
                            gradientEnd={CHART_COLORS.messages.gradientEnd}
                            period={period}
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
                            gradientId="voiceLineGradient"
                            color={CHART_COLORS.voice.main}
                            gradientStart={CHART_COLORS.voice.gradientStart}
                            gradientEnd={CHART_COLORS.voice.gradientEnd}
                            period={period}
                            formatValue={formatVoiceTime}
                        />
                    </div>
                </>
            )}
        </div>
    );
};

export default ServerStats;
