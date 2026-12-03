import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { Users, MessageSquare, Mic, Loader2, AlertTriangle, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useServerContext } from '@/contexts/ServerContext';
import { serverStatsApi, type ServerStats30d, type DailyStats } from '@/services/server-stats-api';
import { apiClient } from '@/lib/api-client';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

// Lückenlose 30-Tage-Reihe erzeugen
const fillDailyData = (daily: DailyStats[]): DailyStats[] => {
  const map = new Map(daily.map(d => [d.date, d]));
  const result: DailyStats[] = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    result.push(map.get(key) ?? { date: key, messages: 0, voice_minutes: 0 });
  }
  return result;
};

const formatDateLabel = (date: string) => {
  try {
    const d = new Date(date + 'T00:00:00');
    return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
  } catch {
    return date;
  }
};

const formatVoiceTime = (minutes: number): string => {
  if (minutes < 60) return `${minutes} Min.`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${h.toLocaleString('de-DE')} Std.`;
  return `${h.toLocaleString('de-DE')} Std. ${m} Min.`;
};

// Custom Tooltip
const CustomTooltip = ({ active, payload, label, type }: any) => {
  if (!active || !payload?.length) return null;
  const value = payload[0]?.value ?? 0;
  const color = type === 'messages' ? '#a78bfa' : '#34d399';
  const glowColor = type === 'messages' ? 'rgba(167,139,250,0.25)' : 'rgba(52,211,153,0.25)';
  return (
    <div
      className="rounded-xl border bg-[#0d1017]/95 backdrop-blur-md px-4 py-3"
      style={{
        borderColor: `${color}40`,
        boxShadow: `0 8px 32px ${glowColor}, 0 0 0 1px ${color}15`,
      }}
    >
      <p className="text-[0.7rem] text-[#7a7f9a] mb-1.5 uppercase tracking-wider font-semibold">{formatDateLabel(label as string)}</p>
      <div className="flex items-center gap-2.5">
        <div className="w-2.5 h-2.5 rounded-full shadow-lg" style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }} />
        <p className="text-[1.05rem] font-bold text-white">
          {type === 'messages'
            ? `${(value as number).toLocaleString('de-DE')} Nachrichten`
            : formatVoiceTime(value as number)}
        </p>
      </div>
    </div>
  );
};

// Stat Card
const StatCard: React.FC<{ title: string; value: React.ReactNode; icon: React.ElementType; color: string }> = ({ title, value, icon: Icon, color }) => (
  <div className="rounded-xl border border-[#2a2f45] bg-[#111522] p-4">
    <div className="flex items-center gap-2 mb-2">
      <Icon className={`h-4 w-4 ${color}`} />
      <span className="text-[0.75rem] font-medium text-[#8b8fad] uppercase tracking-wider">{title}</span>
    </div>
    <p className="text-2xl font-bold text-white">{value}</p>
  </div>
);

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
    serverStatsApi.getStats30d(guildId, user.id)
      .then(setStats)
      .catch((e: any) => setError(e?.message || 'Fehler beim Laden der Statistiken.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [guildId, user]);

  // Membercount vom Server-Endpoint laden
  useEffect(() => {
    if (!guildId) return;
    apiClient.get(`/servers/${guildId}`)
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
    <div className="space-y-5">
      <SettingsPageHeader
        heading="Server-Statistiken"
        description="Übersicht über Mitglieder, Nachrichten und Voice-Aktivität der letzten 30 Tage."
      />

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-20 text-[#6b7194]">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="text-[0.85rem]">Statistiken werden geladen…</span>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5 text-center">
          <AlertTriangle className="h-6 w-6 text-red-400 mx-auto mb-2" />
          <p className="text-[0.85rem] text-red-300 mb-3">{error}</p>
          <button
            onClick={load}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1a1d35] text-[0.82rem] text-[#c1c7de] hover:bg-[#222640] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Erneut versuchen
          </button>
        </div>
      ) : (
        <>
          {/* Stat-Kacheln */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <StatCard
              title="Mitglieder"
              value={(serverMemberCount ?? selectedServer?.memberCount ?? stats?.members ?? 0).toLocaleString('de-DE')}
              icon={Users}
              color="text-[#7de3ff]"
            />
            <StatCard
              title="Nachrichten (30 Tage)"
              value={(stats?.messages_30d ?? 0).toLocaleString('de-DE')}
              icon={MessageSquare}
              color="text-[#a78bfa]"
            />
            <StatCard
              title="Voice-Zeit (30 Tage)"
              value={formatVoiceTime(stats?.voice_minutes_30d ?? 0)}
              icon={Mic}
              color="text-[#34d399]"
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Nachrichten-Chart */}
            <div className="rounded-2xl border border-[#2a2f45] bg-[#0d1017] overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-3.5 border-b border-[#2a2f45]/60 bg-[#111522]/50">
                <MessageSquare className="h-4 w-4 text-[#a78bfa]" />
                <span className="font-semibold text-[0.9rem] text-[#dbe3ff]">Nachrichten</span>
                <span className="ml-auto text-[0.72rem] text-[#555a73]">Letzte 30 Tage</span>
              </div>
              <div className="p-4 pt-2">
                <div className="h-[340px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={daily} margin={{ top: 12, right: 12, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="msgGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.5} />
                          <stop offset="40%" stopColor="#a78bfa" stopOpacity={0.2} />
                          <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
                        </linearGradient>
                        <filter id="msgGlow">
                          <feGaussianBlur stdDeviation="3" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e2235" vertical={false} />
                      <XAxis
                        dataKey="date"
                        tickFormatter={formatDateLabel}
                        tick={{ fontSize: 11, fill: '#555a73' }}
                        axisLine={{ stroke: '#1e2235' }}
                        tickLine={false}
                        interval="preserveStartEnd"
                        minTickGap={40}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#555a73' }}
                        axisLine={false}
                        tickLine={false}
                        width={45}
                        tickFormatter={(v: number) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)}
                      />
                      <Tooltip content={<CustomTooltip type="messages" />} cursor={{ stroke: '#a78bfa', strokeOpacity: 0.15, strokeWidth: 1, strokeDasharray: '4 4' }} />
                      <Area
                        type="monotone"
                        dataKey="messages"
                        stroke="#a78bfa"
                        strokeWidth={3}
                        fill="url(#msgGrad)"
                        dot={false}
                        activeDot={{ r: 6, fill: '#a78bfa', stroke: '#0d1017', strokeWidth: 3, style: { filter: 'drop-shadow(0 0 6px rgba(167,139,250,0.6))' } }}
                        style={{ filter: 'drop-shadow(0 0 4px rgba(167,139,250,0.35))' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Voice-Chart */}
            <div className="rounded-2xl border border-[#2a2f45] bg-[#0d1017] overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-3.5 border-b border-[#2a2f45]/60 bg-[#111522]/50">
                <Mic className="h-4 w-4 text-[#34d399]" />
                <span className="font-semibold text-[0.9rem] text-[#dbe3ff]">Voice-Aktivität</span>
                <span className="ml-auto text-[0.72rem] text-[#555a73]">Letzte 30 Tage</span>
              </div>
              <div className="p-4 pt-2">
                <div className="h-[340px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={daily} margin={{ top: 12, right: 12, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="voiceGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#34d399" stopOpacity={0.5} />
                          <stop offset="40%" stopColor="#34d399" stopOpacity={0.2} />
                          <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                        </linearGradient>
                        <filter id="voiceGlow">
                          <feGaussianBlur stdDeviation="3" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e2235" vertical={false} />
                      <XAxis
                        dataKey="date"
                        tickFormatter={formatDateLabel}
                        tick={{ fontSize: 11, fill: '#555a73' }}
                        axisLine={{ stroke: '#1e2235' }}
                        tickLine={false}
                        interval="preserveStartEnd"
                        minTickGap={40}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#555a73' }}
                        axisLine={false}
                        tickLine={false}
                        width={45}
                        tickFormatter={(v: number) => v >= 60 ? `${Math.floor(v / 60)}h` : `${v}m`}
                      />
                      <Tooltip content={<CustomTooltip type="voice" />} cursor={{ stroke: '#34d399', strokeOpacity: 0.15, strokeWidth: 1, strokeDasharray: '4 4' }} />
                      <Area
                        type="monotone"
                        dataKey="voice_minutes"
                        stroke="#34d399"
                        strokeWidth={3}
                        fill="url(#voiceGrad)"
                        dot={false}
                        activeDot={{ r: 6, fill: '#34d399', stroke: '#0d1017', strokeWidth: 3, style: { filter: 'drop-shadow(0 0 6px rgba(52,211,153,0.6))' } }}
                        style={{ filter: 'drop-shadow(0 0 4px rgba(52,211,153,0.35))' }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ServerStatsPlaceholder;
