import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import {
  User, AtSign, Hash, Calendar, Shield, ExternalLink, Sparkles, Globe, Clock,
  Award, Fingerprint, Activity, Zap, Star, TrendingUp, MessageSquare, Mic,
  Wallet, Briefcase, Vote, Trophy, Server, ChevronRight, Copy, Check,
  ShieldOff, Trash2, AlertTriangle, Loader2, RefreshCw, Eye, EyeOff,
  BarChart3, Crown, Gift,
} from 'lucide-react';
import { StyledSwitch } from '@/components/ui/StyledSwitch';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import {
  fetchDiscordProfile, fetchUserStats, fetchPrivacyOptout, setPrivacyOptout,
  purgeUserData, parseBadges,
  type DiscordProfile, type UserStats, type PrivacyOptout, type PurgeResult,
} from '@/services/profile-api';

// ─── Tabs ───
const TABS = [
  { id: 'overview', label: 'Übersicht', icon: User },
  { id: 'stats', label: 'Statistiken', icon: BarChart3 },
  { id: 'servers', label: 'Serveraktivität', icon: Server },
  { id: 'privacy', label: 'Datenschutz', icon: Shield },
] as const;
type TabId = (typeof TABS)[number]['id'];

// ─── Helpers ───
function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString('de-DE');
}

function formatMinutes(mins: number): string {
  if (mins < 60) return `${mins} Min.`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h >= 24) {
    const d = Math.floor(h / 24);
    const rh = h % 24;
    return `${d}d ${rh}h`;
  }
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('de-DE', {
    day: '2-digit', month: 'long', year: 'numeric',
  });
}

function formatTimestamp(ts: string | null): string {
  if (!ts) return '–';
  return new Date(ts).toLocaleDateString('de-DE', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function timeUntil(ts: string | null): string {
  if (!ts) return '–';
  const diff = new Date(ts).getTime() - Date.now();
  if (diff <= 0) return 'Jetzt möglich';
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return h > 0 ? `${h}h ${m}m` : `${m} Min.`;
}

// ─── Main Component ───
const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  // Data states
  const [discordProfile, setDiscordProfile] = useState<DiscordProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [stats, setStats] = useState<UserStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState<string | null>(null);

  const [guildStats, setGuildStats] = useState<UserStats | null>(null);
  const [guildStatsLoading, setGuildStatsLoading] = useState(false);
  const [guildStatsError, setGuildStatsError] = useState<string | null>(null);
  const [guildPeriod, setGuildPeriod] = useState<'all' | '30' | '7'>('30');

  const [privacy, setPrivacy] = useState<PrivacyOptout | null>(null);
  const [privacyLoading, setPrivacyLoading] = useState(true);
  const [privacyError, setPrivacyError] = useState<string | null>(null);
  const [optoutBusy, setOptoutBusy] = useState(false);
  const [optoutError, setOptoutError] = useState<string | null>(null);

  const [purgeOpen, setPurgeOpen] = useState(false);
  const [purgeBusy, setPurgeBusy] = useState(false);
  const [purgeError, setPurgeError] = useState<string | null>(null);
  const [purgeResult, setPurgeResult] = useState<PurgeResult | null>(null);

  const [copiedId, setCopiedId] = useState(false);

  // Load discord profile
  useEffect(() => {
    let cancelled = false;
    setProfileLoading(true);
    fetchDiscordProfile()
        .then((data) => { if (!cancelled) setDiscordProfile(data); })
        .catch((err) => { if (!cancelled) setProfileError(err.message); })
        .finally(() => { if (!cancelled) setProfileLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Load basic stats
  useEffect(() => {
    let cancelled = false;
    setStatsLoading(true);
    fetchUserStats()
        .then((data) => { if (!cancelled) setStats(data); })
        .catch((err) => { if (!cancelled) setStatsError(err.message); })
        .finally(() => { if (!cancelled) setStatsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Load guild stats when servers tab is active
  useEffect(() => {
    if (activeTab !== 'servers') return;
    let cancelled = false;
    setGuildStatsLoading(true);
    fetchUserStats({ includeGuilds: true, includeServers: true, perGuildDays: guildPeriod, topN: 10 })
        .then((data) => { if (!cancelled) setGuildStats(data); })
        .catch((err) => { if (!cancelled) setGuildStatsError(err.message); })
        .finally(() => { if (!cancelled) setGuildStatsLoading(false); });
    return () => { cancelled = true; };
  }, [activeTab, guildPeriod]);

  // Load privacy when tab is active
  useEffect(() => {
    if (activeTab !== 'privacy') return;
    let cancelled = false;
    setPrivacyLoading(true);
    fetchPrivacyOptout()
        .then((data) => { if (!cancelled) setPrivacy(data); })
        .catch((err) => { if (!cancelled) setPrivacyError(err.message); })
        .finally(() => { if (!cancelled) setPrivacyLoading(false); });
    return () => { cancelled = true; };
  }, [activeTab]);

  // Snowflake date
  const createdAt = useMemo(() => {
    if (!user) return null;
    try {
      const snowflake = BigInt(user.id);
      const timestamp = Number(snowflake >> 22n) + 1420070400000;
      return new Date(timestamp);
    } catch { return null; }
  }, [user?.id]);

  const accountAge = useMemo(() => {
    if (!createdAt) return null;
    const days = Math.floor((Date.now() - createdAt.getTime()) / 86400000);
    const years = Math.floor(days / 365);
    const months = Math.floor((days % 365) / 30);
    if (years > 0) return `${years} Jahr${years > 1 ? 'e' : ''}${months > 0 ? `, ${months} Monat${months > 1 ? 'e' : ''}` : ''}`;
    if (months > 0) return `${months} Monat${months > 1 ? 'e' : ''}`;
    return `${days} Tag${days !== 1 ? 'e' : ''}`;
  }, [createdAt]);

  const badges = useMemo(() => {
    if (!discordProfile) return [];
    return parseBadges(discordProfile.public_flags);
  }, [discordProfile]);

  const handleCopyId = useCallback(() => {
    if (!user) return;
    navigator.clipboard.writeText(user.id).then(() => {
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 2000);
    }).catch(() => setCopiedId(false));
  }, [user]);

  const handleOptoutToggle = useCallback(async (checked: boolean) => {
    setOptoutBusy(true);
    setOptoutError(null);
    try {
      const result = await setPrivacyOptout(checked);
      setPrivacy(result);
    } catch (err: any) {
      setOptoutError(err.message || 'Fehler beim Ändern des Opt-out-Status.');
    } finally {
      setOptoutBusy(false);
    }
  }, []);

  const handlePurge = useCallback(async () => {
    setPurgeBusy(true);
    setPurgeError(null);
    try {
      const result = await purgeUserData();
      setPurgeResult(result);
      setPurgeOpen(false);
      // Reload stats
      setStatsLoading(true);
      fetchUserStats()
          .then(setStats)
          .catch(() => {})
          .finally(() => setStatsLoading(false));
    } catch (err: any) {
      setPurgeError(err.message || 'Fehler beim Löschen der Daten.');
    } finally {
      setPurgeBusy(false);
    }
  }, []);

  if (!user) return null;

  const dp = discordProfile;
  const displayName = dp?.global_name || user.display_name || user.username;
  const avatarUrl = dp?.avatar_url || user.avatar_url || 'https://cdn.discordapp.com/embed/avatars/0.png';
  const bannerUrl = dp?.banner_url;
  const accentColor = dp?.accent_color ? `#${dp.accent_color.toString(16).padStart(6, '0')}` : null;

  return (
      <div className="min-h-[calc(100vh-78px)] w-full min-w-0 px-3 py-4 sm:px-5 sm:py-5 xl:px-7">
        <div className="mx-auto w-full max-w-[1600px] min-w-0 space-y-4 sm:space-y-5">

          {/* ═══ Profile Header ═══ */}
          <div className="relative isolate rounded-[1.25rem] border border-[#2d3246] bg-[linear-gradient(180deg,#171421_0%,#11111a_100%)] shadow-astra">
            {/* Banner */}
            <div className="relative h-[112px] overflow-hidden rounded-t-[1.25rem] sm:h-[142px] lg:h-[168px]">
              {bannerUrl ? (
                  <img src={bannerUrl} alt="" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
              ) : (
                  <>
                    <div className="absolute inset-0" style={accentColor ? { backgroundColor: accentColor } : undefined}>
                      {!accentColor && (
                          <>
                            <div className="absolute inset-0 bg-gradient-to-br from-[#4b46c8]/70 via-[#6c63ff]/35 to-[#7de3ff]/25" />
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_50%,rgba(108,99,255,0.5)_0%,transparent_55%)]" />
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_25%,rgba(125,227,255,0.3)_0%,transparent_45%)]" />
                          </>
                      )}
                    </div>
                  </>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#15121b]/90 via-transparent to-transparent" />
              {/* Decorative */}
              <div className="absolute top-6 right-8 opacity-10 animate-pulse">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </div>

            {/* Avatar + profile information */}
            <div className="relative px-4 pb-4 sm:px-6 sm:pb-5 lg:px-7">
              <div className="flex min-w-0 flex-col items-center gap-3 text-center sm:flex-row sm:items-end sm:gap-4 sm:text-left">
                {/* Avatar: decoration is outside the clipped image circle */}
                <div className="relative z-10 -mt-[48px] h-[96px] w-[96px] shrink-0 sm:-mt-[52px] sm:h-[108px] sm:w-[108px] lg:h-[116px] lg:w-[116px]">
                  <div className="pointer-events-none absolute -inset-[9%] z-20">
                    {dp?.avatar_decoration_data?.asset && (
                        <img
                            src={`https://cdn.discordapp.com/avatar-decoration-presets/${dp.avatar_decoration_data.asset}.png?size=256`}
                            alt=""
                            className="h-full w-full object-contain"
                            draggable={false}
                        />
                    )}
                  </div>
                  <div className="absolute inset-[5%] overflow-hidden rounded-full border-[3px] border-[#171421] bg-[#1a1d35] shadow-[0_8px_28px_rgba(0,0,0,0.55),0_0_0_1px_rgba(157,151,255,0.45)]">
                    <img
                        src={avatarUrl}
                        alt={`${displayName} Avatar`}
                        className="h-full w-full rounded-full object-cover"
                        draggable={false}
                        referrerPolicy="no-referrer"
                    />
                  </div>
                  <span className="absolute bottom-[7%] right-[5%] z-30 h-4 w-4 rounded-full border-[3px] border-[#171421] bg-[#747b8d]" title="Discord-Status nicht verfügbar" />
                </div>

                {/* Name + badges */}
                <div className="min-w-0 flex-1 pb-0.5">
                  <div className="mb-1 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span className="inline-flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#e7a5c5]">
                    <Sparkles className="h-3 w-3" /> Dein persönlicher Bereich
                  </span>
                    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-2 py-0.5 text-[0.58rem] font-bold uppercase tracking-wider text-emerald-300">Profil</span>
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center justify-center gap-2 sm:justify-start">
                    <h1 className="max-w-full truncate text-[1.45rem] font-extrabold leading-tight tracking-tight text-white sm:text-[1.75rem] lg:text-[1.95rem]">
                      {displayName}
                    </h1>
                    {(dp?.clan || dp?.primary_guild) && (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.06] px-2 py-1 text-[0.7rem] font-semibold text-[#a6adca]">
                      {dp?.clan?.badge && (
                          <img src={`https://cdn.discordapp.com/clan-badges/${dp.clan.identity_guild_id}/${dp.clan.badge}.png?size=32`} alt="" className="h-3.5 w-3.5 rounded-sm" />
                      )}
                          {dp?.clan?.tag || dp?.primary_guild?.tag}
                    </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[0.82rem] font-medium text-[#9290a3]">@{dp?.username || user.username}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                    {badges.map((badge, i) => (
                        <span key={`${badge.name}-${i}`} className="inline-flex items-center gap-1 rounded-full border border-[#5865F2]/25 bg-[#5865F2]/10 px-2 py-0.5 text-[0.65rem] font-semibold text-[#aab5ff]" title={badge.name}>
                      <span>{badge.icon}</span>{badge.name}
                    </span>
                    ))}
                    {accountAge && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#23a55a]/20 bg-[#23a55a]/[0.07] px-2 py-0.5 text-[0.65rem] font-semibold text-[#72d99a]">
                      <Award className="h-3 w-3" /> {accountAge} dabei
                    </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex w-full shrink-0 flex-wrap items-center justify-center gap-2 sm:w-auto sm:pb-1">
                  <button
                      onClick={handleCopyId}
                      className="inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-2 text-[0.7rem] font-medium text-[#a0a0b2] transition-colors hover:bg-white/[0.07] hover:text-white"
                      title="User ID kopieren"
                  >
                    {copiedId ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedId ? 'Kopiert!' : user.id}</span>
                  </button>
                  <a
                      href={`https://discord.com/users/${user.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#5865F2]/30 bg-[#5865F2]/10 px-3 py-2 text-[0.7rem] font-semibold text-[#aab5ff] transition-colors hover:bg-[#5865F2]/20 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Discord
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* ═══ Tab Navigation ═══ */}
          <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-[#2d3246] bg-[#131625]/80 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                  <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                          'inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[0.75rem] font-semibold transition-all duration-200 whitespace-nowrap sm:px-3.5',
                          active
                              ? 'bg-[#4b46c8]/15 border border-[#4b46c8]/30 text-white shadow-[0_0_12px_rgba(75,70,200,0.1)]'
                              : 'border border-transparent text-[#6b7194] hover:text-[#a6adca] hover:bg-white/[0.03]',
                      )}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
              );
            })}
          </div>

          {/* ═══ Tab Content ═══ */}
          {activeTab === 'overview' && (
              <OverviewTab
                  stats={stats}
                  statsLoading={statsLoading}
                  statsError={statsError}
                  createdAt={createdAt}
                  accountAge={accountAge}
                  user={user}
              />
          )}
          {activeTab === 'stats' && (
              <StatsTab stats={stats} loading={statsLoading} error={statsError} />
          )}
          {activeTab === 'servers' && (
              <ServersTab
                  guildStats={guildStats}
                  loading={guildStatsLoading}
                  error={guildStatsError}
                  period={guildPeriod}
                  onPeriodChange={setGuildPeriod}
              />
          )}
          {activeTab === 'privacy' && (
              <PrivacyTab
                  privacy={privacy}
                  privacyLoading={privacyLoading}
                  privacyError={privacyError}
                  optoutBusy={optoutBusy}
                  optoutError={optoutError}
                  onOptoutToggle={handleOptoutToggle}
                  purgeOpen={purgeOpen}
                  setPurgeOpen={setPurgeOpen}
                  purgeBusy={purgeBusy}
                  purgeError={purgeError}
                  purgeResult={purgeResult}
                  onPurge={handlePurge}
              />
          )}
        </div>
      </div>
  );
};

// ─── Section Card ───
const SectionCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
    <div className={cn('rounded-[1.05rem] border border-[#2d3246] bg-[linear-gradient(180deg,#171421_0%,#12111a_100%)] p-3.5 shadow-astra sm:p-4', className)}>
      {children}
    </div>
);

const SectionHeader: React.FC<{ icon: React.ReactNode; title: string; subtitle?: string }> = ({ icon, title, subtitle }) => (
    <div className="mb-3.5 flex min-w-0 items-center gap-2.5">
      <div className="shrink-0 rounded-lg bg-[#4b46c8]/10 p-2 text-[#e17cac]">{icon}</div>
      <div className="min-w-0">
        <h2 className="text-[0.95rem] font-bold leading-tight text-white">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[0.7rem] leading-snug text-[#858197]">{subtitle}</p>}
      </div>
    </div>
);

const LoadingState: React.FC<{ text?: string }> = ({ text = 'Laden…' }) => (
    <div className="flex items-center justify-center gap-3 py-16 text-[#6b7194]">
      <Loader2 className="w-5 h-5 animate-spin" />
      <span className="text-[0.9rem]">{text}</span>
    </div>
);

const ErrorState: React.FC<{ text: string }> = ({ text }) => (
    <div className="flex items-center justify-center gap-3 py-16 text-rose-400/80">
      <AlertTriangle className="w-5 h-5" />
      <span className="text-[0.9rem]">{text}</span>
    </div>
);

// ─── Stat Mini Card ───
const StatMini: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  color?: 'purple' | 'cyan' | 'green' | 'amber' | 'rose' | 'blue';
}> = ({ icon, label, value, sub, color = 'purple' }) => {
  const colors = {
    purple: { bg: 'bg-[#9d97ff]/10', text: 'text-[#9d97ff]' },
    cyan: { bg: 'bg-[#7de3ff]/10', text: 'text-[#7de3ff]' },
    green: { bg: 'bg-[#23a55a]/10', text: 'text-[#5ddb8a]' },
    amber: { bg: 'bg-[#f0b232]/10', text: 'text-[#f0b232]' },
    rose: { bg: 'bg-[#f23f5e]/10', text: 'text-[#f87185]' },
    blue: { bg: 'bg-[#5865F2]/10', text: 'text-[#8a9cff]' },
  };
  const c = colors[color];
  return (
      <div className="min-w-0 rounded-[0.85rem] border border-[#302b3b] bg-[#17141e]/75 p-3 transition-colors hover:border-[#51445b]">
        <div className="mb-1.5 flex min-w-0 items-center gap-2">
          <div className={cn('shrink-0 rounded-md p-1.5', c.bg, c.text)}>{icon}</div>
          <span className="min-w-0 truncate text-[0.64rem] font-semibold uppercase tracking-[0.09em] text-[#898397]">{label}</span>
        </div>
        <p className="truncate text-[1.05rem] font-bold leading-tight text-[#f0edf5] sm:text-[1.15rem]">{value}</p>
        {sub && <p className="mt-1 truncate text-[0.67rem] text-[#777184]">{sub}</p>}
      </div>
  );
};

// ─── Overview Tab ───
const OverviewTab: React.FC<{
  stats: UserStats | null;
  statsLoading: boolean;
  statsError: string | null;
  createdAt: Date | null;
  accountAge: string | null;
  user: { id: string; username: string; display_name: string };
}> = ({ stats, statsLoading, statsError, createdAt, accountAge, user }) => {
  if (statsLoading) return <SectionCard><LoadingState text="Statistiken werden geladen…" /></SectionCard>;
  if (statsError) return <SectionCard><ErrorState text={statsError} /></SectionCard>;

  const s = stats;
  const msgs = s?.activity?.global?.messages;
  const voice = s?.activity?.global?.voice_minutes;
  const eco = s?.economy;
  const voting = s?.voting;
  const highlights = s?.highlights;
  // Optional daily buckets are rendered only when the API actually supplies them.
  // Aggregate totals must never be expanded into invented day-by-day activity.
  const dailyActivity = (() => {
    const activity = (s as any)?.activity;
    const raw = activity?.daily ?? activity?.global?.daily;
    if (!Array.isArray(raw)) return [];
    return raw
        .map((item: any) => ({
          date: String(item.date ?? item.day ?? ''),
          messages: Number(item.messages ?? item.count ?? 0),
          voiceMinutes: Number(item.voice_minutes ?? item.voice_minutes_total ?? 0),
        }))
        .filter((item: { date: string; messages: number; voiceMinutes: number }) =>
            /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
            Number.isFinite(item.messages) && Number.isFinite(item.voiceMinutes)
        );
  })();

  return (
      <div className="space-y-4">
        {/* Highlights */}
        {highlights && (highlights.net_worth != null || highlights.active_job || highlights.best_streak != null) && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
              {highlights.net_worth != null && (
                  <StatMini icon={<Trophy className="w-4 h-4" />} label="Net Worth" value={formatNumber(highlights.net_worth)} color="amber" />
              )}
              {highlights.active_job && (
                  <StatMini icon={<Briefcase className="w-4 h-4" />} label="Aktueller Job" value={highlights.active_job} color="cyan" />
              )}
              {highlights.best_streak != null && (
                  <StatMini icon={<Zap className="w-4 h-4" />} label="Beste Vote-Streak" value={`${highlights.best_streak} Tage`} color="rose" />
              )}
            </div>
        )}

        {/* Account + Activity Overview */}
        <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-2">
          {/* Account Info */}
          <SectionCard>
            <SectionHeader icon={<Fingerprint className="w-5 h-5" />} title="Account" subtitle="Discord-Account Informationen" />
            <div className="grid grid-cols-2 gap-2.5">
              <StatMini icon={<AtSign className="w-4 h-4" />} label="Username" value={user.username || '–'} color="purple" />
              <StatMini icon={<Calendar className="w-4 h-4" />} label="Erstellt" value={createdAt ? createdAt.toLocaleDateString('de-DE', { day: '2-digit', month: 'short', year: 'numeric' }) : (s?.account?.created_at ? formatDate(s.account.created_at) : '–')} color="green" />
              <StatMini icon={<Clock className="w-4 h-4" />} label="Account-Alter" value={accountAge || (s?.account?.age_days ? `${s.account.age_days} Tage` : '–')} color="amber" />
              <StatMini icon={<TrendingUp className="w-4 h-4" />} label="Erstellungsjahr" value={createdAt ? String(createdAt.getFullYear()) : '–'} color="blue" />
            </div>
          </SectionCard>

          {/* Activity Summary */}
          <SectionCard>
            <SectionHeader icon={<Activity className="w-5 h-5" />} title="Aktivität" subtitle="Globale Nachrichten- und Voice-Statistiken" />
            <div className="grid grid-cols-2 gap-2.5">
              <StatMini icon={<MessageSquare className="w-4 h-4" />} label="Nachrichten gesamt" value={msgs ? formatNumber(msgs.total) : '–'} color="cyan" />
              <StatMini icon={<MessageSquare className="w-4 h-4" />} label="Letzte 30 Tage" value={msgs ? formatNumber(msgs.last_30d) : '–'} sub={msgs ? `${formatNumber(msgs.last_7d)} letzte 7 Tage` : undefined} color="purple" />
              <StatMini icon={<Mic className="w-4 h-4" />} label="Voice gesamt" value={voice ? formatMinutes(voice.total) : '–'} color="green" />
              <StatMini icon={<Mic className="w-4 h-4" />} label="Voice 30 Tage" value={voice ? formatMinutes(voice.last_30d) : '–'} sub={voice ? `${formatMinutes(voice.last_7d)} letzte 7 Tage` : undefined} color="amber" />
            </div>
          </SectionCard>
        </div>

        {/* Contribution-style activity overview */}
        <SectionCard>
          <SectionHeader
              icon={<Calendar className="h-4 w-4" />}
              title="Aktivitätsverlauf"
              subtitle="Deine tägliche Aktivität über die letzten 26 Wochen"
          />
          <ActivityHeatmap items={dailyActivity} />
        </SectionCard>

        {/* Economy + Voting */}
        <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-2">
          {eco && (
              <SectionCard>
                <SectionHeader icon={<Wallet className="w-5 h-5" />} title="Economy" subtitle="Dein Kontostand und Job" />
                <div className="grid grid-cols-2 gap-2.5">
                  {eco.wallet != null && <StatMini icon={<Wallet className="w-4 h-4" />} label="Wallet" value={formatNumber(eco.wallet)} color="amber" />}
                  {eco.bank != null && <StatMini icon={<Crown className="w-4 h-4" />} label="Bank" value={formatNumber(eco.bank)} color="purple" />}
                  {eco.net_worth != null && <StatMini icon={<Trophy className="w-4 h-4" />} label="Net Worth" value={formatNumber(eco.net_worth)} color="cyan" />}
                  {eco.job && <StatMini icon={<Briefcase className="w-4 h-4" />} label="Job" value={eco.job} color="green" />}
                </div>
              </SectionCard>
          )}

          {voting && (
              <SectionCard>
                <SectionHeader icon={<Vote className="w-5 h-5" />} title="Voting" subtitle="Top.gg Vote-Aktivität" />
                <div className="grid grid-cols-2 gap-2.5">
                  <StatMini icon={<Vote className="w-4 h-4" />} label="Votes diesen Monat" value={String(voting.month_count)} color="purple" />
                  <StatMini icon={<Zap className="w-4 h-4" />} label="Aktuelle Streak" value={`${voting.streak} Tage`} color="rose" />
                  <StatMini icon={<Star className="w-4 h-4" />} label="Beste Streak" value={`${voting.best_streak} Tage`} color="amber" />
                  <StatMini icon={<Clock className="w-4 h-4" />} label="Nächster Vote" value={timeUntil(voting.next_vote_ts)} color="cyan" />
                </div>
              </SectionCard>
          )}
        </div>
      </div>
  );
};

// ─── Stats Tab ───
const StatsTab: React.FC<{
  stats: UserStats | null;
  loading: boolean;
  error: string | null;
}> = ({ stats, loading, error }) => {
  if (loading) return <SectionCard><LoadingState text="Statistiken werden geladen…" /></SectionCard>;
  if (error) return <SectionCard><ErrorState text={error} /></SectionCard>;
  if (!stats) return <SectionCard><ErrorState text="Keine Statistiken verfügbar." /></SectionCard>;

  const msgs = stats.activity?.global?.messages;
  const voice = stats.activity?.global?.voice_minutes;

  return (
      <div className="space-y-4">
        {/* Messages Detail */}
        <SectionCard>
          <SectionHeader icon={<MessageSquare className="w-5 h-5" />} title="Nachrichtenaktivität" subtitle="Detaillierte Nachrichtenstatistiken" />
          {msgs ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
                  <StatMini icon={<MessageSquare className="w-4 h-4" />} label="Gesamt" value={formatNumber(msgs.total)} color="cyan" />
                  <StatMini icon={<MessageSquare className="w-4 h-4" />} label="Letzte 30 Tage" value={formatNumber(msgs.last_30d)} color="purple" />
                  <StatMini icon={<MessageSquare className="w-4 h-4" />} label="Letzte 7 Tage" value={formatNumber(msgs.last_7d)} color="blue" />
                </div>
                {/* Simple bar visualization */}
                {msgs.total > 0 && (
                    <div className="space-y-2 pt-2">
                      <ActivityBar label="30 Tage" value={msgs.last_30d} max={msgs.total} color="bg-[#9d97ff]" />
                      <ActivityBar label="7 Tage" value={msgs.last_7d} max={msgs.total} color="bg-[#7de3ff]" />
                    </div>
                )}
              </div>
          ) : (
              <p className="text-[#6b7194] text-[0.9rem]">Keine Nachrichtendaten verfügbar.</p>
          )}
        </SectionCard>

        {/* Voice Detail */}
        <SectionCard>
          <SectionHeader icon={<Mic className="w-5 h-5" />} title="Voice-Aktivität" subtitle="Detaillierte Voice-Statistiken" />
          {voice ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
                  <StatMini icon={<Mic className="w-4 h-4" />} label="Gesamt" value={formatMinutes(voice.total)} sub={voice.total >= 60 ? `${Math.floor(voice.total / 60)} Stunden` : undefined} color="green" />
                  <StatMini icon={<Mic className="w-4 h-4" />} label="Letzte 30 Tage" value={formatMinutes(voice.last_30d)} color="amber" />
                  <StatMini icon={<Mic className="w-4 h-4" />} label="Letzte 7 Tage" value={formatMinutes(voice.last_7d)} color="rose" />
                </div>
                {voice.total > 0 && (
                    <div className="space-y-2 pt-2">
                      <ActivityBar label="30 Tage" value={voice.last_30d} max={voice.total} color="bg-[#23a55a]" />
                      <ActivityBar label="7 Tage" value={voice.last_7d} max={voice.total} color="bg-[#f0b232]" />
                    </div>
                )}
              </div>
          ) : (
              <p className="text-[#6b7194] text-[0.9rem]">Keine Voice-Daten verfügbar.</p>
          )}
        </SectionCard>

        {/* Totals */}
        {stats.totals && (
            <SectionCard>
              <SectionHeader icon={<BarChart3 className="w-5 h-5" />} title="Gesamtstatistiken" subtitle="Über alle Server hinweg" />
              <div className="grid grid-cols-2 gap-2.5">
                <StatMini icon={<AlertTriangle className="w-4 h-4" />} label="Verwarnungen" value={String(stats.totals.warns)} color="rose" />
                <StatMini icon={<Gift className="w-4 h-4" />} label="Giveaway-Teilnahmen" value={String(stats.totals.giveaway_entries)} color="purple" />
              </div>
            </SectionCard>
        )}
      </div>
  );
};

// ─── Contribution-style activity heatmap ───
type DailyActivityPoint = { date: string; messages: number; voiceMinutes: number };

const ActivityHeatmap: React.FC<{ items: DailyActivityPoint[] }> = ({ items }) => {
  const days = useMemo(() => {
    if (!items.length) return [];
    const byDate = new Map<string, DailyActivityPoint>(items.map((item): [string, DailyActivityPoint] => [item.date, item]));
    const end = new Date();
    end.setHours(0, 0, 0, 0);
    const start = new Date(end);
    start.setDate(start.getDate() - 181);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    const result: Array<DailyActivityPoint & { intensity: number }> = [];
    const max = Math.max(1, ...items.map((item) => item.messages + item.voiceMinutes / 10));
    for (let cursor = new Date(start); cursor <= end; cursor.setDate(cursor.getDate() + 1)) {
      const date = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
      const item = byDate.get(date);
      const score = item ? item.messages + item.voiceMinutes / 10 : 0;
      const intensity = score <= 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((score / max) * 4)));
      result.push({ date, messages: item?.messages ?? 0, voiceMinutes: item?.voiceMinutes ?? 0, intensity });
    }
    return result;
  }, [items]);

  const monthLabels = useMemo(() => {
    if (!days.length) return [];
    const labels: Array<{ label: string; index: number }> = [];
    days.forEach((day, index) => {
      const date = new Date(`${day.date}T12:00:00`);
      if (date.getDate() <= 7 && (index === 0 || date.getMonth() !== new Date(`${days[index - 1].date}T12:00:00`).getMonth())) {
        labels.push({ label: date.toLocaleDateString('de-DE', { month: 'short' }), index: Math.floor(index / 7) });
      }
    });
    return labels;
  }, [days]);

  if (!items.length) {
    return (
        <div className="flex min-h-[104px] flex-col items-center justify-center rounded-xl border border-dashed border-[#393244] bg-[#14111a]/60 px-4 py-5 text-center">
          <Activity className="mb-2 h-5 w-5 text-[#a66b91]" />
          <p className="text-[0.78rem] font-medium text-[#c5bdcc]">Tagesverlauf noch nicht verfügbar</p>
          <p className="mt-1 max-w-lg text-[0.68rem] leading-relaxed text-[#777184]">
            Die aktuelle Statistik-API liefert Gesamt-, 30-Tage- und 7-Tage-Werte, aber noch keine einzelnen Tageswerte für eine echte Heatmap.
          </p>
        </div>
    );
  }

  return (
      <div className="min-w-0">
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[590px]">
            <div className="relative mb-2 ml-8 h-4 text-[0.62rem] text-[#777184]">
              {monthLabels.map((month) => (
                  <span key={`${month.label}-${month.index}`} className="absolute" style={{ left: `${(month.index / 26) * 100}%` }}>
                {month.label}
              </span>
              ))}
            </div>
            <div className="flex gap-2">
              <div className="flex w-6 shrink-0 flex-col justify-between py-0.5 text-[0.58rem] text-[#777184]">
                <span>Mo</span><span>Mi</span><span>Fr</span>
              </div>
              <div className="grid flex-1 grid-flow-col grid-rows-7 gap-[3px]">
                {days.map((day) => {
                  const shades = ['bg-[#29232f]', 'bg-[#63334f]', 'bg-[#913d68]', 'bg-[#c14d83]', 'bg-[#ed6ba4]'];
                  const title = `${new Date(`${day.date}T12:00:00`).toLocaleDateString('de-DE')}: ${day.messages.toLocaleString('de-DE')} Nachrichten, ${formatMinutes(day.voiceMinutes)} Voice`;
                  return (
                      <div
                          key={day.date}
                          title={title}
                          aria-label={title}
                          className={cn('aspect-square min-w-0 rounded-[3px] transition-colors hover:outline hover:outline-1 hover:outline-[#f3a5ca]', shades[day.intensity])}
                      />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[0.65rem] text-[#858092]">
          <span>{items.reduce((sum, item) => sum + item.messages, 0).toLocaleString('de-DE')} Nachrichten · {formatMinutes(items.reduce((sum, item) => sum + item.voiceMinutes, 0))} Voice</span>
          <div className="flex items-center gap-1.5">
            <span>Weniger</span>
            {['bg-[#29232f]', 'bg-[#63334f]', 'bg-[#913d68]', 'bg-[#c14d83]', 'bg-[#ed6ba4]'].map((shade) => <span key={shade} className={cn('h-2.5 w-2.5 rounded-[3px]', shade)} />)}
            <span>Mehr</span>
          </div>
        </div>
      </div>
  );
};

// ─── Activity Bar ───
const ActivityBar: React.FC<{ label: string; value: number; max: number; color: string }> = ({ label, value, max, color }) => {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  return (
      <div className="flex items-center gap-3">
        <span className="text-[0.72rem] text-[#6b7194] w-16 shrink-0">{label}</span>
        <div className="flex-1 h-2 rounded-full bg-white/[0.04] overflow-hidden">
          <div className={cn('h-full rounded-full transition-all duration-500', color)} style={{ width: `${pct}%` }} />
        </div>
        <span className="text-[0.72rem] text-[#8a90ad] w-12 text-right">{pct.toFixed(1)}%</span>
      </div>
  );
};

// ─── Servers Tab ───
const ServersTab: React.FC<{
  guildStats: UserStats | null;
  loading: boolean;
  error: string | null;
  period: 'all' | '30' | '7';
  onPeriodChange: (p: 'all' | '30' | '7') => void;
}> = ({ guildStats, loading, error, period, onPeriodChange }) => {
  if (loading) return <SectionCard><LoadingState text="Serverdaten werden geladen…" /></SectionCard>;
  if (error) return <SectionCard><ErrorState text={error} /></SectionCard>;
  if (!guildStats) return <SectionCard><ErrorState text="Keine Serverdaten verfügbar." /></SectionCard>;

  const servers = guildStats.servers;
  const guilds = guildStats.guilds;
  const perGuild = guildStats.activity?.per_guild;

  return (
      <div className="space-y-4">
        {/* Period Selector */}
        <div className="flex items-center gap-2">
          <span className="text-[0.8rem] text-[#6b7194] mr-2">Zeitraum:</span>
          {(['7', '30', 'all'] as const).map((p) => (
              <button
                  key={p}
                  onClick={() => onPeriodChange(p)}
                  className={cn(
                      'rounded-lg px-3 py-1.5 text-[0.78rem] font-semibold transition-all',
                      period === p
                          ? 'bg-[#4b46c8]/15 border border-[#4b46c8]/30 text-white'
                          : 'border border-transparent text-[#6b7194] hover:text-[#a6adca] hover:bg-white/[0.03]',
                  )}
              >
                {p === 'all' ? 'Gesamt' : p === '30' ? '30 Tage' : '7 Tage'}
              </button>
          ))}
        </div>

        {/* Server List */}
        {servers && servers.items.length > 0 && (
            <SectionCard>
              <SectionHeader icon={<Server className="w-5 h-5" />} title={`Server (${servers.count})`} subtitle="Server auf denen Astra aktiv ist" />
              <div className="space-y-2">
                {servers.items.map((srv) => {
                  const guildData = guilds?.find((g) => g.guild_id === srv.guild_id);
                  const activityData = perGuild?.find((g) => g.guild_id === srv.guild_id);
                  return (
                      <div key={srv.guild_id} className="flex min-w-0 flex-wrap items-center gap-2.5 rounded-xl border border-[#2d3246]/60 bg-[#141728]/40 p-3 transition-all hover:border-[#3d4260] sm:flex-nowrap">
                        {/* Server Icon */}
                        <div className="w-10 h-10 rounded-xl bg-[#1e2240] border border-[#2d3246] flex items-center justify-center shrink-0 overflow-hidden">
                          {srv.icon_url ? (
                              <img src={srv.icon_url} alt="" className="w-full h-full object-cover rounded-xl" />
                          ) : (
                              <Server className="w-4 h-4 text-[#6b7194]" />
                          )}
                        </div>
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-[0.88rem] font-semibold text-[#dbe3ff] truncate">{srv.name}</p>
                          <div className="flex items-center gap-3 mt-0.5 text-[0.72rem] text-[#6b7194]">
                            {guildData?.level != null && <span>Level {guildData.level}</span>}
                            {guildData?.rank != null && <span>Rang #{guildData.rank}</span>}
                            {guildData?.xp != null && <span>{formatNumber(guildData.xp)} XP</span>}
                          </div>
                        </div>
                        {/* Activity */}
                        <div className="ml-auto flex w-full items-center justify-end gap-4 text-[0.7rem] sm:w-auto">
                          {activityData && (
                              <>
                                <div className="text-right">
                                  <p className="text-[#7de3ff] font-semibold">{formatNumber(activityData.messages?.total ?? 0)}</p>
                                  <p className="text-[#525a7a]">Nachrichten</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-[#9d97ff] font-semibold">{formatMinutes(activityData.voice_minutes?.total ?? 0)}</p>
                                  <p className="text-[#525a7a]">Voice</p>
                                </div>
                              </>
                          )}
                          {guildData?.warns_count != null && guildData.warns_count > 0 && (
                              <div className="text-right">
                                <p className="text-[#f87185] font-semibold">{guildData.warns_count}</p>
                                <p className="text-[#525a7a]">Warns</p>
                              </div>
                          )}
                        </div>
                      </div>
                  );
                })}
              </div>
            </SectionCard>
        )}

        {/* Empty state */}
        {(!servers || servers.items.length === 0) && !guilds?.length && (
            <SectionCard>
              <div className="flex flex-col items-center justify-center py-12 text-[#6b7194]">
                <Server className="w-10 h-10 mb-3 opacity-40" />
                <p className="text-[0.9rem]">Keine Serverdaten verfügbar.</p>
              </div>
            </SectionCard>
        )}
      </div>
  );
};

// ─── Privacy Tab ───
const PrivacyTab: React.FC<{
  privacy: PrivacyOptout | null;
  privacyLoading: boolean;
  privacyError: string | null;
  optoutBusy: boolean;
  optoutError: string | null;
  onOptoutToggle: (checked: boolean) => void;
  purgeOpen: boolean;
  setPurgeOpen: (open: boolean) => void;
  purgeBusy: boolean;
  purgeError: string | null;
  purgeResult: PurgeResult | null;
  onPurge: () => void;
}> = ({ privacy, privacyLoading, privacyError, optoutBusy, optoutError, onOptoutToggle, purgeOpen, setPurgeOpen, purgeBusy, purgeError, purgeResult, onPurge }) => {
  return (
      <div className="space-y-4">
        {/* Leaderboard Opt-out */}
        <SectionCard>
          <SectionHeader icon={<EyeOff className="w-5 h-5" />} title="Leaderboard Opt-out" subtitle="Verwalte deine Sichtbarkeit in Ranglisten" />
          {privacyLoading ? (
              <LoadingState text="Privacy-Status wird geladen…" />
          ) : privacyError ? (
              <ErrorState text={privacyError} />
          ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#2d3246] bg-[#141728]/60 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[0.9rem] font-semibold text-[#dbe3ff]">Aus Leaderboards ausblenden</p>
                      <p className="text-[0.78rem] text-[#6b7194] mt-0.5">
                        Wenn aktiviert, wirst du aus allen Ranglisten ausgeblendet. Dein Rang wird nicht mehr angezeigt.
                      </p>
                    </div>
                    <StyledSwitch
                        checked={privacy?.opt_out_leaderboards ?? false}
                        onChange={onOptoutToggle}
                        disabled={optoutBusy}
                    />
                  </div>
                  {optoutBusy && (
                      <div className="flex items-center gap-2 mt-3 text-[0.78rem] text-[#6b7194]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Wird gespeichert…
                      </div>
                  )}
                  {optoutError && (
                      <p className="mt-3 text-[0.78rem] text-rose-400">{optoutError}</p>
                  )}
                </div>

                <div className="rounded-xl border border-[#7de3ff]/10 bg-[#7de3ff]/[0.03] p-4">
                  <div className="flex items-start gap-2.5">
                    <Eye className="w-4 h-4 text-[#7de3ff] mt-0.5 shrink-0" />
                    <div className="text-[0.78rem] text-[#8a90ad] space-y-1">
                      <p><strong className="text-[#a6adca]">Was bedeutet das?</strong></p>
                      <p>Bei aktiviertem Opt-out wirst du aus allen Leaderboards (Level, XP, Nachrichten etc.) ausgeschlossen. Dein Rang wird als nicht verfügbar angezeigt. Du kannst das Opt-out jederzeit wieder deaktivieren.</p>
                    </div>
                  </div>
                </div>
              </div>
          )}
        </SectionCard>

        {/* Data Purge */}
        <SectionCard>
          <SectionHeader icon={<Trash2 className="w-5 h-5" />} title="Daten löschen" subtitle="Persönliche Statistikdaten unwiderruflich entfernen" />
          <div className="space-y-4">
            <div className="rounded-xl border border-rose-500/15 bg-rose-500/[0.03] p-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                <div className="text-[0.78rem] text-[#8a90ad] space-y-1.5">
                  <p><strong className="text-rose-300">Achtung – Dieser Vorgang ist nicht rückgängig zu machen!</strong></p>
                  <p>Folgende persönliche Daten werden gelöscht:</p>
                  <ul className="list-disc list-inside space-y-0.5 text-[#6b7194]">
                    <li>Nachrichtenstatistiken (analytics_messages)</li>
                    <li>Voice-Statistiken (analytics_voice, analytics_voice_sessions)</li>
                    <li>Level- und XP-Daten (level_users)</li>
                    <li>Economy-Daten (economy_users)</li>
                    <li>Top.gg Voting-Daten (topgg)</li>
                    <li>Geburtstags-Einträge (birthdays_guild)</li>
                  </ul>
                  <p className="text-[#7784a6]">Modulkonfigurationen werden <strong>nicht</strong> gelöscht.</p>
                </div>
              </div>
            </div>

            <button
                onClick={() => setPurgeOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-[0.85rem] font-semibold text-rose-300 hover:bg-rose-500/15 hover:border-rose-500/40 transition-all"
            >
              <Trash2 className="w-4 h-4" />
              Alle persönlichen Daten löschen
            </button>

            {/* Purge Result */}
            {purgeResult && purgeResult.deleted && (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] p-4">
                  <div className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <div className="text-[0.78rem] text-[#8a90ad]">
                      <p className="font-semibold text-emerald-300 mb-1.5">Daten erfolgreich gelöscht</p>
                      <div className="space-y-0.5">
                        {Object.entries(purgeResult.deleted).map(([table, count]) => (
                            <p key={table} className="text-[#6b7194]">
                              <span className="font-mono text-[#8a90ad]">{table}</span>: {count} Einträge entfernt
                            </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
            )}
          </div>
        </SectionCard>

        {/* Purge Confirm Dialog */}
        <AstraConfirmDialog
            open={purgeOpen}
            title="Alle persönlichen Daten löschen?"
            description="Dieser Vorgang löscht alle deine persönlichen Statistikdaten unwiderruflich. Modulkonfigurationen bleiben erhalten."
            warning="Dieser Vorgang kann nicht rückgängig gemacht werden. Alle Nachrichten-, Voice-, Level-, Economy- und Voting-Daten werden dauerhaft gelöscht."
            confirmLabel="Endgültig löschen"
            cancelLabel="Abbrechen"
            loading={purgeBusy}
            error={purgeError}
            onConfirm={onPurge}
            onCancel={() => setPurgeOpen(false)}
        />
      </div>
  );
};

export default ProfilePage;