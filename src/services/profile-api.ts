import { apiClient } from '@/lib/api-client';

// ─── Types ───

export interface DiscordProfile {
  id: string;
  username: string | null;
  global_name: string | null;
  avatar_url: string;
  banner_url: string | null;
  accent_color: number | null;
  public_flags: number;
  avatar_decoration_data: {
    asset: string;
    sku_id: string;
    expires_at: number | null;
  } | null;
  primary_guild: {
    id: string;
    identity_guild_id: string;
    badge: string | null;
    tag: string;
    identity_enabled: boolean;
  } | null;
  collectibles: {
    nameplate: {
      asset: string;
      sku_id: string;
      label: string;
    } | null;
  } | null;
  clan: {
    identity_guild_id: string;
    tag: string;
    badge: string | null;
    identity_enabled: boolean;
  } | null;
}

export interface UserStatsActivity {
  total: number;
  last_30d: number;
  last_7d: number;
}

export interface UserStatsEconomy {
  wallet?: number;
  bank?: number;
  job?: string | null;
  net_worth?: number;
}

export interface UserStatsVoting {
  month_count: number;
  last_reset: string | null;
  last_vote_ts: string | null;
  next_vote_ts: string | null;
  streak: number;
  best_streak: number;
}

export interface UserStatsHighlights {
  net_worth?: number;
  active_job?: string | null;
  best_streak?: number;
}

export interface GuildStats {
  guild_id: string;
  level?: number;
  xp?: number;
  rank?: number | null;
  warns_count?: number;
  giveaway_entries?: number;
}

export interface PerGuildActivity {
  guild_id: string;
  messages: UserStatsActivity | number;
  voice_minutes: UserStatsActivity | number;
}

export interface ServerInfo {
  guild_id: string;
  name: string;
  icon_url: string | null;
}

export interface UserStats {
  success: boolean;
  user_id: string;
  profile: {
    user_id: string;
    username: string;
    display_name: string;
    avatar_url: string;
  };
  account: {
    created_at: string;
    created_ts: number;
    age_days: number;
  };
  activity: {
    global: {
      messages: UserStatsActivity;
      voice_minutes: UserStatsActivity;
    };
    per_guild?: PerGuildActivity[];
  };
  economy?: UserStatsEconomy | null;
  voting?: UserStatsVoting | null;
  highlights?: UserStatsHighlights | null;
  totals?: {
    warns: number;
    giveaway_entries: number;
  };
  guilds?: GuildStats[];
  servers?: {
    count: number;
    items: ServerInfo[];
  };
  version?: string;
}

export interface PrivacyOptout {
  success: boolean;
  user_id: string;
  opt_out_leaderboards: boolean;
}

export interface PurgeResult {
  success: boolean;
  deleted?: Record<string, number>;
}

// ─── Discord Badge Flags ───

export const DISCORD_BADGES: Record<number, { name: string; icon: string }> = {
  1: { name: 'Discord Staff', icon: '👨‍💼' },
  2: { name: 'Partnered Server Owner', icon: '🤝' },
  4: { name: 'HypeSquad Events', icon: '🎉' },
  8: { name: 'Bug Hunter Level 1', icon: '🐛' },
  64: { name: 'HypeSquad Bravery', icon: '🟣' },
  128: { name: 'HypeSquad Brilliance', icon: '🟠' },
  256: { name: 'HypeSquad Balance', icon: '🟢' },
  512: { name: 'Early Supporter', icon: '💎' },
  16384: { name: 'Bug Hunter Level 2', icon: '🐛' },
  131072: { name: 'Verified Bot Developer', icon: '🤖' },
  262144: { name: 'Discord Certified Moderator', icon: '🛡️' },
  4194304: { name: 'Active Developer', icon: '⚡' },
};

export function parseBadges(flags: number): { name: string; icon: string }[] {
  const badges: { name: string; icon: string }[] = [];
  for (const [bit, badge] of Object.entries(DISCORD_BADGES)) {
    if (flags & Number(bit)) {
      badges.push(badge);
    }
  }
  return badges;
}

// ─── API Functions ───

export async function fetchDiscordProfile(): Promise<DiscordProfile> {
  const response = await apiClient.get('/profile/discord');
  if (!response.ok) {
    throw new Error(`Discord-Profil konnte nicht geladen werden (${response.status})`);
  }
  return response.json();
}

export async function fetchUserStats(options?: {
  includeGuilds?: boolean;
  includeServers?: boolean;
  perGuildDays?: 'all' | '30' | '7';
  topN?: number;
}): Promise<UserStats> {
  const params = new URLSearchParams();
  if (options?.includeGuilds) params.set('include_guilds', 'true');
  if (options?.includeServers) params.set('include_servers', 'true');
  if (options?.perGuildDays) params.set('per_guild_days', options.perGuildDays);
  if (options?.topN) params.set('top_n', String(options.topN));

  const qs = params.toString();
  const response = await apiClient.get(`/profile/stats${qs ? `?${qs}` : ''}`);
  if (!response.ok) {
    throw new Error(`Statistiken konnten nicht geladen werden (${response.status})`);
  }
  return response.json();
}

export async function fetchPrivacyOptout(): Promise<PrivacyOptout> {
  const response = await apiClient.get('/profile/privacy/optout');
  if (!response.ok) {
    throw new Error(`Privacy-Status konnte nicht geladen werden (${response.status})`);
  }
  return response.json();
}

export async function setPrivacyOptout(optOut: boolean, reason?: string): Promise<PrivacyOptout> {
  const response = await apiClient.post('/profile/privacy/optout', { opt_out: optOut, reason });
  if (!response.ok) {
    throw new Error(`Opt-out konnte nicht geändert werden (${response.status})`);
  }
  return response.json();
}

export async function purgeUserData(): Promise<PurgeResult> {
  const response = await apiClient.post('/profile/privacy/purge', { confirm: true });
  if (!response.ok) {
    throw new Error(`Daten konnten nicht gelöscht werden (${response.status})`);
  }
  return response.json();
}
