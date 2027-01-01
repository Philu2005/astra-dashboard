import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import {
  User, AtSign, Calendar, Shield, ExternalLink, Sparkles, Clock,
  Award, Fingerprint, Activity, Zap, Star, MessageSquare, Mic,
  Wallet, Briefcase, Vote, Trophy, Server, Copy, Check,
  Trash2, AlertTriangle, Loader2, Eye, EyeOff,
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


function timeUntil(ts: string | number | null, now = Date.now()): string {
  // Missing or expired timestamps mean the user can vote right now.
  if (ts == null || ts === '') return 'Jetzt';

  // The API may return either an ISO date string or a Unix timestamp.
  const timestamp = typeof ts === 'number'
      ? (ts < 1_000_000_000_000 ? ts * 1000 : ts)
      : new Date(ts).getTime();

  if (!Number.isFinite(timestamp)) return '–';

  const diff = timestamp - now;
  if (diff <= 0) return 'Jetzt';

  const totalMinutes = Math.ceil(diff / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days}T ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${Math.max(1, minutes)} Min.`;
}

// ─── Main Component ───
const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>(() => {
    if (typeof window === 'undefined') return 'overview';
    const savedTab = window.sessionStorage.getItem('astra-profile-active-tab');
    return TABS.some((tab) => tab.id === savedTab) ? savedTab as TabId : 'overview';
  });

  // Keep the selected profile tab across reloads in the current browser session.
  useEffect(() => {
    window.sessionStorage.setItem('astra-profile-active-tab', activeTab);
  }, [activeTab]);

  // Data states
  const [discordProfile, setDiscordProfile] = useState<DiscordProfile | null>(null);
  const [, setProfileLoading] = useState(true);
  const [, setProfileError] = useState<string | null>(null);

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

  // Load and refresh global profile stats so the displayed totals stay current.
  useEffect(() => {
    let cancelled = false;
    let hasLoaded = false;

    const loadStats = async () => {
      try {
        const data = await fetchUserStats();
        if (!cancelled) {
          setStats(data);
          setStatsError(null);
        }
      } catch (err) {
        if (!cancelled && !hasLoaded) {
          setStatsError(err instanceof Error ? err.message : 'Statistiken konnten nicht geladen werden.');
        }
      } finally {
        if (!cancelled && !hasLoaded) {
          hasLoaded = true;
          setStatsLoading(false);
        }
      }
    };

    setStatsLoading(true);
    void loadStats();
    const interval = window.setInterval(() => { void loadStats(); }, 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  // Load and refresh server activity while the statistics tab is visible.
  useEffect(() => {
    if (activeTab !== 'stats') return;
    let cancelled = false;
    let hasLoaded = false;

    const loadGuildStats = async () => {
      try {
        const data = await fetchUserStats({ includeGuilds: true, includeServers: true, perGuildDays: guildPeriod, topN: 10 });
        if (!cancelled) {
          setGuildStats(data);
          setGuildStatsError(null);
        }
      } catch (err) {
        if (!cancelled && !hasLoaded) {
          setGuildStatsError(err instanceof Error ? err.message : 'Serverdaten konnten nicht geladen werden.');
        }
      } finally {
        if (!cancelled && !hasLoaded) {
          hasLoaded = true;
          setGuildStatsLoading(false);
        }
      }
    };

    setGuildStatsLoading(true);
    setGuildStatsError(null);
    void loadGuildStats();
    const interval = window.setInterval(() => { void loadGuildStats(); }, 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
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
    navigator.clipboard.writeText(user.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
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
      <div className="min-h-[calc(100vh-78px)] w-full min-w-0 px-3 py-3 sm:px-4 sm:py-4 lg:px-5">
        <div className="w-full min-w-0 space-y-3 sm:space-y-4">

          {/* ═══ Profile Header ═══ */}
          <div className="rounded-[1.4rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] overflow-hidden shadow-astra">
            {/* Banner */}
            <div className="h-[105px] sm:h-[125px] lg:h-[145px] relative overflow-hidden">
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
              <div className="absolute inset-0 bg-gradient-to-t from-[#141728]/80 via-transparent to-transparent" />
              {/* Decorative */}
              <div className="absolute top-6 right-8 opacity-10 animate-pulse">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </div>

            {/* Avatar + Name */}
            <div className="relative px-4 sm:px-5 pb-4 sm:pb-5">
              <div className="flex min-w-0 flex-col items-start gap-4 sm:flex-row sm:items-end sm:gap-6">
                {/* Avatar */}
                <div className="relative -mt-[42px] sm:-mt-[48px] shrink-0">
                  <div className="relative isolate h-[84px] w-[84px] shrink-0 sm:h-[96px] sm:w-[96px]">
                    {dp?.avatar_decoration_data?.asset && (
                        <img
                            src={`https://cdn.discordapp.com/avatar-decoration-presets/${dp.avatar_decoration_data.asset}.png?size=256`}
                            alt=""
                            className="pointer-events-none absolute -inset-[10%] z-20 h-[120%] w-[120%] object-contain"
                            draggable={false}
                        />
                    )}
                    <div className="absolute inset-[5%] z-10 overflow-hidden rounded-full border-[5px] border-[#141728] bg-[#1a1d35] shadow-[0_12px_40px_-8px_rgba(0,0,0,0.9),0_0_0_2px_rgba(108,99,255,0.15)]">
                      <img src={avatarUrl} alt="Avatar" className="h-full w-full rounded-full object-cover" draggable={false} />
                    </div>
                  </div>
                </div>

                {/* Name + Badges */}
                <div className="flex-1 min-w-0 pb-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-[1.25rem] sm:text-[1.5rem] lg:text-[1.65rem] font-extrabold text-white leading-tight tracking-tight truncate">
                      {displayName}
                    </h1>
                    {/* Clan / Primary Guild Tag */}
                    {(dp?.clan || dp?.primary_guild) && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] border border-white/[0.08] px-2.5 py-1 text-[0.78rem] font-semibold text-[#a6adca]">
                      {dp?.clan?.badge && (
                          <img src={`https://cdn.discordapp.com/clan-badges/${dp.clan.identity_guild_id}/${dp.clan.badge}.png?size=32`} alt="" className="w-4 h-4 rounded-sm" />
                      )}
                          {dp?.clan?.tag || dp?.primary_guild?.tag}
                    </span>
                    )}
                  </div>
                  <p className="text-[0.82rem] sm:text-[0.9rem] text-[#8a90ad] font-medium mt-0.5">
                    @{dp?.username || user.username}
                  </p>
                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    {badges.map((badge, i) => (
                        <span key={i} className="inline-flex items-center gap-1 rounded-full bg-[#5865F2]/12 border border-[#5865F2]/25 px-2.5 py-0.5 text-[0.72rem] font-semibold text-[#8a9cff]" title={badge.name}>
                      <span>{badge.icon}</span>
                          {badge.name}
                    </span>
                    ))}
                    {accountAge && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#23a55a]/12 border border-[#23a55a]/25 px-2.5 py-0.5 text-[0.72rem] font-semibold text-[#5ddb8a]">
                      <Award className="w-3 h-3" />
                          {accountAge} dabei
                    </span>
                    )}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex items-center gap-2 sm:pb-1">
                  <button
                      onClick={handleCopyId}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[0.8rem] font-medium text-[#8a90ad] hover:bg-white/[0.06] hover:text-white transition-colors duration-200"
                      title="User ID kopieren"
                  >
                    {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId ? 'Kopiert!' : user.id}
                  </button>
                  <a
                      href={`https://discord.com/users/${user.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#5865F2]/30 bg-[#5865F2]/10 px-3 py-2 text-[0.8rem] font-semibold text-[#8a9cff] hover:bg-[#5865F2]/20 hover:text-white transition-colors duration-200"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Discord
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* ═══ Tab Navigation ═══ */}
          <div className="flex items-center gap-1 rounded-2xl border border-[#2d3246] bg-[#131625]/80 p-1.5 overflow-x-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                  <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                          'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[0.76rem] font-semibold transition-colors duration-200 whitespace-nowrap',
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
              <StatsTab
                  stats={stats}
                  loading={statsLoading}
                  error={statsError}
                  createdAt={createdAt}
                  accountAge={accountAge}
                  username={dp?.username || user.username}
                  guildStats={guildStats}
                  guildStatsLoading={guildStatsLoading}
                  guildStatsError={guildStatsError}
                  guildPeriod={guildPeriod}
                  onGuildPeriodChange={setGuildPeriod}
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
    <div className={cn('rounded-[1.3rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-3 sm:p-4 shadow-astra', className)}>
      {children}
    </div>
);

const SectionHeader: React.FC<{ icon: React.ReactNode; title: string; subtitle?: string }> = ({ icon, title, subtitle }) => (
    <div className="flex items-center gap-3 mb-3">
      <div className="p-2.5 rounded-xl bg-[#4b46c8]/10 text-[#9d97ff]">{icon}</div>
      <div>
        <h2 className="text-[1.1rem] font-bold text-white">{title}</h2>
        {subtitle && <p className="text-[0.8rem] text-[#6b7194]">{subtitle}</p>}
      </div>
    </div>
);

const LoadingState: React.FC<{ text?: string }> = ({ text = 'Laden…' }) => (
    <div className="flex items-center justify-center gap-3 py-8 text-[#6b7194]">
      <Loader2 className="w-5 h-5 animate-spin" />
      <span className="text-[0.9rem]">{text}</span>
    </div>
);

const ErrorState: React.FC<{ text: string }> = ({ text }) => (
    <div className="flex items-center justify-center gap-3 py-8 text-rose-400/80">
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
      <div className="rounded-[1.1rem] border border-[#2d3246] bg-[#141728]/60 p-2.5 sm:p-3 transition-[border-color] duration-200 hover:border-[#3d4260]">
        <div className="flex items-center gap-2.5 mb-2.5">
          <div className={cn('p-1.5 rounded-lg', c.bg, c.text)}>{icon}</div>
          <span className="text-[0.65rem] font-semibold text-[#6b7194] uppercase tracking-wider">{label}</span>
        </div>
        <p className="text-[1rem] sm:text-[1.1rem] font-bold text-[#dbe3ff] leading-snug truncate">{value}</p>
        {sub && <p className="text-[0.75rem] text-[#525a7a] mt-1">{sub}</p>}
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
}> = ({ stats, statsLoading, statsError }) => {
  if (statsLoading) return <SectionCard><LoadingState text="Profilübersicht wird geladen…" /></SectionCard>;
  if (statsError) return <SectionCard><ErrorState text={statsError} /></SectionCard>;

  const messages = stats?.activity?.global?.messages;
  const voice = stats?.activity?.global?.voice_minutes;
  const highlights = stats?.highlights;
  const voting = stats?.voting;

  return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <StatMini icon={<MessageSquare className="w-4 h-4" />} label="Nachrichten" value={messages ? formatNumber(messages.total) : '–'} sub={messages ? `${formatNumber(messages.last_30d)} in 30 Tagen` : 'Keine Daten'} color="cyan" />
          <StatMini icon={<Mic className="w-4 h-4" />} label="Voice-Zeit" value={voice ? formatMinutes(voice.total) : '–'} sub={voice ? `${formatMinutes(voice.last_30d)} in 30 Tagen` : 'Keine Daten'} color="green" />
          <StatMini icon={<Vote className="w-4 h-4" />} label="Vote-Streak" value={voting ? `${voting.streak} Tage` : '–'} sub={voting ? `Beste Streak: ${voting.best_streak} Tage` : 'Keine Daten'} color="rose" />
          <StatMini icon={<Trophy className="w-4 h-4" />} label="Net Worth" value={highlights?.net_worth != null ? formatNumber(highlights.net_worth) : '–'} sub={highlights?.active_job || 'Economy-Highlight'} color="amber" />
        </div>

        <div className={cn(
            'grid grid-cols-1 items-start justify-start gap-3 xl:gap-4',
            highlights && (highlights.active_job || highlights.best_streak != null)
                ? 'lg:grid-cols-[minmax(0,610px)_minmax(320px,390px)]'
                : 'lg:grid-cols-[minmax(0,610px)]'
        )}>
          <SectionCard className="w-full min-w-0 !p-4 sm:!p-5">
            <SectionHeader icon={<Activity className="w-5 h-5" />} title="Globale Aktivität" subtitle="Nachrichten & Voice über alle Server – letzte 26 Wochen" />
            <ContributionGrid stats={stats} />
          </SectionCard>

          {highlights && (highlights.active_job || highlights.best_streak != null) && (
              <SectionCard className="w-full min-w-0 !p-4 sm:!p-5">
                <SectionHeader icon={<Sparkles className="w-5 h-5" />} title="Highlights" subtitle="Besondere Profilwerte" />
                <div className="grid grid-cols-1 gap-3">
                  {highlights.active_job && (
                      <div className="flex min-h-[104px] items-center gap-4 rounded-[1.1rem] border border-[#2d3246] bg-[#141728]/60 px-5 py-5 transition-[border-color,background-color] duration-200 hover:border-[#454b6b] hover:bg-[#181c30]/80">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7de3ff]/10 text-[#7de3ff]">
                          <Briefcase className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#6b7194]">Aktiver Job</p>
                          <p className="mt-1.5 truncate text-[1.15rem] font-bold text-[#dbe3ff]">{highlights.active_job}</p>
                        </div>
                      </div>
                  )}
                  {highlights.best_streak != null && (
                      <div className="flex min-h-[104px] items-center gap-4 rounded-[1.1rem] border border-[#2d3246] bg-[#141728]/60 px-5 py-5 transition-[border-color,background-color] duration-200 hover:border-[#454b6b] hover:bg-[#181c30]/80">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f23f5e]/10 text-[#f87185]">
                          <Zap className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#6b7194]">Beste Vote-Streak</p>
                          <p className="mt-1.5 text-[1.15rem] font-bold text-[#dbe3ff]">{highlights.best_streak} Tage</p>
                        </div>
                      </div>
                  )}
                </div>
              </SectionCard>
          )}
        </div>
      </div>
  );
};

// ─── Contribution grid based on the available aggregate activity data ───
const ContributionGrid: React.FC<{ stats: UserStats | null }> = ({ stats }) => {
  const msgs = stats?.activity?.global?.messages;
  const voice = stats?.activity?.global?.voice_minutes;
  const totalMessages = msgs?.total ?? 0;
  const totalVoice = voice?.total ?? 0;
  const msgs7d = msgs?.last_7d ?? 0;
  const msgs30d = msgs?.last_30d ?? 0;
  const voice7d = voice?.last_7d ?? 0;
  const voice30d = voice?.last_30d ?? 0;
  const totalActivity = totalMessages + totalVoice;

  const today = useMemo(() => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    return date;
  }, []);

  // Build cells with separate message/voice estimates per day based on period averages
  const cells = useMemo(() => {
    const msgAvg7d = msgs7d / 7;
    const msgAvg8to30d = Math.max(0, msgs30d - msgs7d) / 23;
    const msgAvg31to182d = Math.max(0, totalMessages - msgs30d) / 152;
    const voiceAvg7d = voice7d / 7;
    const voiceAvg8to30d = Math.max(0, voice30d - voice7d) / 23;
    const voiceAvg31to182d = Math.max(0, totalVoice - voice30d) / 152;

    return Array.from({ length: 182 }, (_, index) => {
      const daysAgo = 181 - index;
      const date = new Date(today);
      date.setDate(today.getDate() - daysAgo);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const msgVal = daysAgo < 7 ? msgAvg7d : daysAgo < 30 ? msgAvg8to30d : msgAvg31to182d;
      const voiceVal = daysAgo < 7 ? voiceAvg7d : daysAgo < 30 ? voiceAvg8to30d : voiceAvg31to182d;
      return { key, date, messages: msgVal, voice: voiceVal, value: msgVal + voiceVal };
    });
  }, [msgs7d, msgs30d, totalMessages, voice7d, voice30d, totalVoice, today]);

  const max = Math.max(1, ...cells.map((cell) => cell.value));
  const hasData = totalActivity > 0;

  // Compute inline color per cell: purple = messages, cyan = voice, blend = mixed
  const getCellStyle = (cell: { messages: number; voice: number; value: number }) => {
    if (cell.value <= 0) return { backgroundColor: '#1e1b2e' };
    const intensity = Math.min(1, cell.value / max);
    const alpha = 0.18 + intensity * 0.82; // 0.18 → 1.0
    const voiceRatio = cell.voice / cell.value; // 0 = all messages, 1 = all voice
    // Purple (#4b46c8) → Cyan (#7de3ff) blend based on voice ratio
    const r = Math.round(75 + (125 - 75) * voiceRatio);
    const g = Math.round(70 + (227 - 70) * voiceRatio);
    const b = Math.round(200 + (255 - 200) * voiceRatio);
    return { backgroundColor: `rgba(${r},${g},${b},${alpha})` };
  };
  // Static colors for legend only
  const legendColors = ['bg-[#1e1b2e]', 'bg-[#4b46c8]/30', 'bg-[#4b46c8]/60', 'bg-[#5e8ae8]', 'bg-[#7de3ff]'];
  const monthLabels = useMemo(() => {
    const monthNames = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
    const labels: { label: string; col: number }[] = [];
    let lastMonth = -1;
    for (let index = 0; index < 182; index++) {
      const date = new Date(today);
      date.setDate(today.getDate() - (181 - index));
      if (date.getMonth() !== lastMonth) {
        labels.push({ label: monthNames[date.getMonth()], col: Math.floor(index / 7) + 1 });
        lastMonth = date.getMonth();
      }
    }
    return labels;
  }, [today]);

  // Determine which time period a cell belongs to
  const getPeriodLabel = (daysAgo: number) => {
    if (daysAgo < 7) return 'Letzte 7 Tage';
    if (daysAgo < 30) return 'Letzte 30 Tage';
    return 'Älter als 30 Tage';
  };

  return (
      <div className="min-w-0">
        <div className="overflow-x-auto overflow-y-visible pb-2 lg:overflow-visible">
          <div className="w-fit min-w-0">
            <div className="mb-2 ml-8 grid h-4 grid-cols-[repeat(26,15px)] gap-x-[5px] text-[0.66rem] font-medium text-[#858092]">
              {monthLabels.map((month) => (
                  <span key={`${month.label}-${month.col}`} style={{ gridColumnStart: month.col }} className="whitespace-nowrap">
                {month.label}
              </span>
              ))}
            </div>
            <div className="flex gap-2">
              <div className="flex w-6 shrink-0 flex-col justify-between py-0.5 text-[0.62rem] text-[#858092]">
                <span>Mo</span><span>Mi</span><span>Fr</span>
              </div>
              <div className="grid grid-flow-col grid-rows-7 gap-[5px]">
                {cells.map((cell) => {
                  const level = cell.value <= 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((cell.value / max) * 4)));
                  const daysAgo = Math.round((today.getTime() - cell.date.getTime()) / 86400000);
                  const dateLabel = cell.date.toLocaleDateString('de-DE', {
                    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
                  });
                  const levelLabels = ['Keine Aktivität', 'Wenig aktiv', 'Mäßig aktiv', 'Aktiv', 'Sehr aktiv'];
                  const voicePct = cell.value > 0 ? Math.round((cell.voice / cell.value) * 100) : 0;
                  const msgPct = 100 - voicePct;
                  const dominance = voicePct > 60 ? 'Voice-dominiert' : msgPct > 60 ? 'Chat-dominiert' : 'Gemischt';
                  return (
                      <div key={cell.key} className="group/cell relative">
                        <div
                            aria-label={`${dateLabel}: ~${Math.round(cell.messages)} Nachrichten, ~${Math.round(cell.voice)} Min. Voice`}
                            tabIndex={0}
                            style={getCellStyle(cell)}
                            className="relative h-[15px] w-[15px] cursor-help rounded-[4px] outline-none transition-[transform,box-shadow,filter] duration-150 hover:z-20 hover:scale-[1.18] hover:brightness-125 focus-visible:z-20 focus-visible:scale-[1.18] focus-visible:ring-2 focus-visible:ring-[#7de3ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141728]"
                        />
                        <div
                            role="tooltip"
                            className="pointer-events-none absolute left-1/2 top-[calc(100%+9px)] z-50 hidden w-max max-w-[280px] -translate-x-1/2 rounded-xl border border-white/[0.12] bg-[#101426]/[0.98] px-3.5 py-2.5 text-[0.72rem] leading-snug text-[#dbe3ff] shadow-[0_14px_38px_rgba(0,0,0,0.5)] ring-1 ring-black/20 backdrop-blur-xl group-hover/cell:block group-focus-within/cell:block"
                        >
                          <span className="mb-1.5 block font-semibold text-white">{dateLabel}</span>
                          {hasData ? (
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-1.5">
                                  <span style={getCellStyle(cell)} className="inline-block h-2.5 w-2.5 rounded-[3px]" />
                                  <span className="font-medium text-[#c8cdf5]">{levelLabels[level]}</span>
                                  <span className="text-[0.63rem] text-[#6b7194]">· {dominance}</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-[#a6adca]">
                                  <span className="inline-block h-2 w-2 rounded-[2px] bg-[#4b46c8]" />
                                  <span>~{Math.round(cell.messages)} Nachrichten</span>
                                  <span className="text-[0.6rem] text-[#6b7194]">({msgPct}%)</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-[#a6adca]">
                                  <span className="inline-block h-2 w-2 rounded-[2px] bg-[#7de3ff]" />
                                  <span>~{Math.round(cell.voice)} Min. Voice</span>
                                  <span className="text-[0.6rem] text-[#6b7194]">({voicePct}%)</span>
                                </div>
                                {/* Mini ratio bar */}
                                <div className="flex h-1.5 w-full overflow-hidden rounded-full mt-0.5">
                                  <div className="bg-[#4b46c8] transition-[width]" style={{ width: `${msgPct}%` }} />
                                  <div className="bg-[#7de3ff] transition-[width]" style={{ width: `${voicePct}%` }} />
                                </div>
                                <span className="mt-0.5 block text-[0.62rem] text-[#6b7194]">{getPeriodLabel(daysAgo)} · Ø/Tag · alle Server</span>
                              </div>
                          ) : (
                              <span className="block text-[#6b7194]">Keine Aktivitätsdaten</span>
                          )}
                          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-l border-t border-white/[0.12] bg-[#101426]" />
                        </div>
                      </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[0.7rem] font-semibold text-[#dbe3ff]">
          {hasData
              ? `${formatNumber(totalMessages)} Nachrichten · ${formatMinutes(totalVoice)} Voice – über alle Server`
              : 'Noch keine Aktivitätsdaten vorhanden'}
        </span>
          <div className="flex items-center gap-3 text-[0.63rem] text-[#858092]">
            <div className="flex items-center gap-1.5">
              <span>Weniger</span>
              {legendColors.map((color) => <span key={color} className={cn('h-2.5 w-2.5 rounded-[3px]', color)} />)}
              <span>Mehr</span>
            </div>
            <span className="text-[#6b7194]">·</span>
            <div className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-[3px] bg-[#4b46c8]" />
              <span>Chat</span>
              <span className="inline-block h-2.5 w-2.5 rounded-[3px] bg-[#7de3ff]" />
              <span>Voice</span>
            </div>
          </div>
        </div>
        {hasData && (
            <p className="mt-1.5 text-[0.62rem] text-[#626985]">
              Tageswerte geschätzt aus 7-/30-Tage- und Gesamtstatistiken aller Server, auf denen Astra aktiv ist.
            </p>
        )}
      </div>
  );
};

// ─── Stats Tab ───
const StatsTab: React.FC<{
  stats: UserStats | null;
  loading: boolean;
  error: string | null;
  createdAt: Date | null;
  accountAge: string | null;
  username: string;
  guildStats: UserStats | null;
  guildStatsLoading: boolean;
  guildStatsError: string | null;
  guildPeriod: 'all' | '30' | '7';
  onGuildPeriodChange: (p: 'all' | '30' | '7') => void;
}> = ({ stats, loading, error, createdAt, accountAge, username, guildStats, guildStatsLoading, guildStatsError, guildPeriod, onGuildPeriodChange }) => {
  const [clockNow, setClockNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setClockNow(Date.now()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  if (loading) return <SectionCard><LoadingState text="Statistiken werden geladen…" /></SectionCard>;
  if (error) return <SectionCard><ErrorState text={error} /></SectionCard>;
  if (!stats) return <SectionCard><ErrorState text="Keine Statistiken verfügbar." /></SectionCard>;

  const msgs = stats.activity?.global?.messages;
  const voice = stats.activity?.global?.voice_minutes;
  const servers = guildStats?.servers;
  const guilds = guildStats?.guilds;
  const perGuild = guildStats?.activity?.per_guild;

  return (
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-2 lg:gap-4">
        <SectionCard className="min-w-0">
          <SectionHeader icon={<Fingerprint className="w-5 h-5" />} title="Accountdetails" subtitle="Discord-Kontoinformationen" />
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
            <StatMini icon={<AtSign className="w-4 h-4" />} label="Username" value={username || '–'} color="purple" />
            <StatMini icon={<Calendar className="w-4 h-4" />} label="Erstellt am" value={createdAt ? createdAt.toLocaleDateString('de-DE', { day: '2-digit', month: 'short', year: 'numeric' }) : (stats.account?.created_at ? formatDate(stats.account.created_at) : '–')} color="green" />
            <StatMini icon={<Clock className="w-4 h-4" />} label="Account-Alter" value={accountAge || (stats.account?.age_days != null ? `${stats.account.age_days} Tage` : '–')} color="amber" />
          </div>
        </SectionCard>

        {stats.economy && (
            <SectionCard className="min-w-0">
              <SectionHeader icon={<Wallet className="w-5 h-5" />} title="Economy" subtitle="Kontostand und Beruf" />
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {stats.economy.wallet != null && <StatMini icon={<Wallet className="w-4 h-4" />} label="Wallet" value={formatNumber(stats.economy.wallet)} color="amber" />}
                {stats.economy.bank != null && <StatMini icon={<Crown className="w-4 h-4" />} label="Bank" value={formatNumber(stats.economy.bank)} color="purple" />}
                {stats.economy.net_worth != null && <StatMini icon={<Trophy className="w-4 h-4" />} label="Net Worth" value={formatNumber(stats.economy.net_worth)} color="cyan" />}
                {stats.economy.job && <StatMini icon={<Briefcase className="w-4 h-4" />} label="Job" value={stats.economy.job} color="green" />}
              </div>
            </SectionCard>
        )}

        {stats.voting && (
            <SectionCard className="min-w-0 lg:col-span-2">
              <SectionHeader icon={<Vote className="w-5 h-5" />} title="Voting" subtitle="Top.gg Vote-Aktivität" />
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                <StatMini icon={<Vote className="w-4 h-4" />} label="Votes diesen Monat" value={String(stats.voting.month_count)} color="purple" />
                <StatMini icon={<Zap className="w-4 h-4" />} label="Aktuelle Streak" value={`${stats.voting.streak} Tage`} color="rose" />
                <StatMini icon={<Star className="w-4 h-4" />} label="Beste Streak" value={`${stats.voting.best_streak} Tage`} color="amber" />
                <StatMini icon={<Clock className="w-4 h-4" />} label="Nächster Vote" value={timeUntil(stats.voting.next_vote_ts, clockNow)} color="cyan" />
              </div>
            </SectionCard>
        )}

        {/* Messages Detail */}
        <SectionCard className="min-w-0">
          <SectionHeader icon={<MessageSquare className="w-5 h-5" />} title="Nachrichtenaktivität" subtitle="Detaillierte Nachrichtenstatistiken" />
          {msgs ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <StatMini icon={<MessageSquare className="w-4 h-4" />} label="Gesamt" value={formatNumber(msgs.total)} color="cyan" />
                  <StatMini icon={<MessageSquare className="w-4 h-4" />} label="Letzte 30 Tage" value={formatNumber(msgs.last_30d)} color="purple" />
                  <StatMini icon={<MessageSquare className="w-4 h-4" />} label="Letzte 7 Tage" value={formatNumber(msgs.last_7d)} color="blue" />
                </div>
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
        <SectionCard className="min-w-0">
          <SectionHeader icon={<Mic className="w-5 h-5" />} title="Voice-Aktivität" subtitle="Detaillierte Voice-Statistiken" />
          {voice ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
            <SectionCard className="min-w-0 lg:col-span-2">
              <SectionHeader icon={<BarChart3 className="w-5 h-5" />} title="Gesamtstatistiken" subtitle="Über alle Server hinweg" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <StatMini icon={<AlertTriangle className="w-4 h-4" />} label="Verwarnungen" value={String(stats.totals.warns)} color="rose" />
                <StatMini icon={<Gift className="w-4 h-4" />} label="Giveaway-Teilnahmen" value={String(stats.totals.giveaway_entries)} color="purple" />
              </div>
            </SectionCard>
        )}

        {/* ═══ Server Activity (integrated) ═══ */}
        <SectionCard className="min-w-0 lg:col-span-2">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#4b46c8]/10 text-[#9d97ff]"><Server className="w-5 h-5" /></div>
              <div>
                <h2 className="text-[1.1rem] font-bold text-white">Serveraktivität</h2>
                <p className="text-[0.8rem] text-[#6b7194]">Aktivität auf einzelnen Servern</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {(['7', '30', 'all'] as const).map((p) => (
                  <button
                      key={p}
                      onClick={() => onGuildPeriodChange(p)}
                      className={cn(
                          'rounded-lg px-2.5 py-1 text-[0.72rem] font-semibold transition-colors duration-200',
                          guildPeriod === p
                              ? 'bg-[#4b46c8]/15 border border-[#4b46c8]/30 text-white'
                              : 'border border-transparent text-[#6b7194] hover:text-[#a6adca] hover:bg-white/[0.03]',
                      )}
                  >
                    {p === 'all' ? 'Gesamt' : p === '30' ? '30T' : '7T'}
                  </button>
              ))}
            </div>
          </div>

          {guildStatsLoading ? (
              <LoadingState text="Serverdaten werden geladen…" />
          ) : guildStatsError ? (
              <ErrorState text={guildStatsError} />
          ) : servers && servers.items.length > 0 ? (
              <div className="space-y-2">
                {servers.items.map((srv) => {
                  const guildData = guilds?.find((g) => g.guild_id === srv.guild_id);
                  const activityData = perGuild?.find((g) => g.guild_id === srv.guild_id);
                  const hasLevelData = guildData?.level != null;
                  return (
                      <div key={srv.guild_id} className="flex items-center gap-3 rounded-xl border border-[#2d3246]/60 bg-[#141728]/40 p-3 sm:p-4 hover:border-[#3d4260] transition-[border-color] duration-200">
                        <div className="w-10 h-10 rounded-xl bg-[#1e2240] border border-[#2d3246] flex items-center justify-center shrink-0 overflow-hidden">
                          {srv.icon_url ? (
                              <img src={srv.icon_url} alt="" className="w-full h-full object-cover rounded-xl" />
                          ) : (
                              <Server className="w-4 h-4 text-[#6b7194]" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[0.88rem] font-semibold text-[#dbe3ff] truncate">{srv.name}</p>
                          <div className="flex items-center gap-3 mt-0.5 text-[0.72rem] text-[#6b7194]">
                            {hasLevelData && <span>Level {guildData!.level}</span>}
                            {guildData?.rank != null && <span>Rang #{guildData.rank}</span>}
                            {hasLevelData && guildData?.xp != null && <span>{formatNumber(guildData.xp)} XP</span>}
                            {!hasLevelData && !activityData && <span className="text-[#525a7a] italic">Levelsystem nicht aktiv</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-[0.75rem] shrink-0">
                          {activityData && (
                              <>
                                <div className="text-right">
                                  <p className="text-[#7de3ff] font-semibold">
                                    {formatNumber(typeof activityData.messages === 'number'
                                        ? activityData.messages
                                        : (guildPeriod === '7'
                                            ? activityData.messages?.last_7d ?? 0
                                            : guildPeriod === '30'
                                                ? activityData.messages?.last_30d ?? 0
                                                : activityData.messages?.total ?? 0))}
                                  </p>
                                  <p className="text-[#525a7a]">Nachrichten</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-[#9d97ff] font-semibold">
                                    {formatMinutes(typeof activityData.voice_minutes === 'number'
                                        ? activityData.voice_minutes
                                        : (guildPeriod === '7'
                                            ? activityData.voice_minutes?.last_7d ?? 0
                                            : guildPeriod === '30'
                                                ? activityData.voice_minutes?.last_30d ?? 0
                                                : activityData.voice_minutes?.total ?? 0))}
                                  </p>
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
          ) : (
              <div className="flex flex-col items-center justify-center py-8 text-[#6b7194]">
                <Server className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-[0.85rem]">Keine Serverdaten verfügbar.</p>
              </div>
          )}
        </SectionCard>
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
          <div className={cn('h-full rounded-full transition-[width] duration-500', color)} style={{ width: `${pct}%` }} />
        </div>
        <span className="text-[0.72rem] text-[#8a90ad] w-12 text-right">{pct.toFixed(1)}%</span>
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
                className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-[0.85rem] font-semibold text-rose-300 hover:bg-rose-500/15 hover:border-rose-500/40 transition-colors duration-200"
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
