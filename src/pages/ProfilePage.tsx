import React, { useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  User,
  AtSign,
  Hash,
  Calendar,
  Shield,
  ExternalLink,
  Sparkles,
  Globe,
  Clock,
  Award,
  Fingerprint,
  Activity,
  Zap,
  Star,
  TrendingUp,
} from 'lucide-react';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  const discordProfileUrl = `https://discord.com/users/${user.id}`;

  // Erstellungsdatum aus der Discord Snowflake-ID berechnen
  const createdAt = useMemo(() => {
    try {
      const snowflake = BigInt(user.id);
      const timestamp = Number(snowflake >> 22n) + 1420070400000;
      return new Date(timestamp);
    } catch {
      return null;
    }
  }, [user.id]);

  const formatDate = (date: Date) =>
    date.toLocaleDateString('de-DE', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

  // Account-Alter berechnen
  const accountAge = useMemo(() => {
    if (!createdAt) return null;
    const now = new Date();
    const diffMs = now.getTime() - createdAt.getTime();
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const years = Math.floor(days / 365);
    const months = Math.floor((days % 365) / 30);
    if (years > 0) return `${years} Jahr${years > 1 ? 'e' : ''}${months > 0 ? `, ${months} Monat${months > 1 ? 'e' : ''}` : ''}`;
    if (months > 0) return `${months} Monat${months > 1 ? 'e' : ''}`;
    return `${days} Tag${days !== 1 ? 'e' : ''}`;
  }, [createdAt]);

  // Snowflake-basierte Statistiken
  const snowflakeStats = useMemo(() => {
    try {
      const snowflake = BigInt(user.id);
      const internalWorkerId = Number((snowflake & 0x3E0000n) >> 17n);
      const internalProcessId = Number((snowflake & 0x1F000n) >> 12n);
      const increment = Number(snowflake & 0xFFFn);
      return { internalWorkerId, internalProcessId, increment };
    } catch {
      return null;
    }
  }, [user.id]);

  return (
    <div className="min-h-[calc(100vh-78px)] p-4 sm:p-6 lg:p-8 xl:p-10">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* ═══ Hero Card mit großem Banner + Avatar ═══ */}
        <div className="rounded-[1.4rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] overflow-hidden shadow-astra">
          {/* Banner – deutlich größer */}
          <div className="h-[180px] sm:h-[240px] lg:h-[280px] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#4b46c8]/70 via-[#6c63ff]/35 to-[#7de3ff]/25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_50%,rgba(108,99,255,0.5)_0%,transparent_55%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_25%,rgba(125,227,255,0.3)_0%,transparent_45%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_80%,rgba(75,70,200,0.25)_0%,transparent_40%)]" />
            {/* Dekorative Elemente */}
            <div className="absolute top-6 right-8 opacity-15 animate-pulse">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <div className="absolute top-12 right-24 opacity-10">
              <Star className="w-6 h-6 text-[#7de3ff]" />
            </div>
            <div className="absolute bottom-8 left-10 opacity-10">
              <Globe className="w-16 h-16 text-white" />
            </div>
            <div className="absolute bottom-6 right-16 opacity-8">
              <Zap className="w-8 h-8 text-[#9d97ff]" />
            </div>
            {/* Mesh-Overlay */}
            <div className="absolute inset-0 opacity-[0.03] bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0id2hpdGUiLz48L3N2Zz4=')]" />
          </div>

          {/* Avatar + Name + Quick Stats */}
          <div className="relative px-6 sm:px-10 pb-8 sm:pb-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-5 sm:gap-8">
              {/* Avatar */}
              <div className="relative -mt-[60px] sm:-mt-[72px] shrink-0">
                <div className="relative h-[120px] w-[120px] sm:h-[144px] sm:w-[144px]">
                  <div className="h-full w-full overflow-hidden rounded-full border-[6px] border-[#141728] bg-[#1a1d35] shadow-[0_12px_40px_-8px_rgba(0,0,0,0.9),0_0_0_2px_rgba(108,99,255,0.15)]">
                    <img
                      src={user.avatar_url || 'https://cdn.discordapp.com/embed/avatars/0.png'}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                      draggable={false}
                    />
                  </div>
                  <span
                    aria-label="Online"
                    className="absolute bottom-[6px] right-[6px] z-10 h-7 w-7 sm:h-8 sm:w-8 rounded-full border-[5px] border-[#141728] bg-[#23a55a] shadow-[0_0_14px_rgba(35,165,90,0.7)]"
                  />
                </div>
              </div>

              {/* Name + Badges */}
              <div className="flex-1 min-w-0 pb-1">
                <h1 className="text-[1.7rem] sm:text-[2.1rem] lg:text-[2.4rem] font-extrabold text-white leading-tight tracking-tight">
                  {user.display_name || user.username}
                </h1>
                {user.username && (
                  <p className="text-[1rem] sm:text-[1.1rem] text-[#8a90ad] font-medium mt-1">
                    @{user.username}
                  </p>
                )}
                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5865F2]/15 border border-[#5865F2]/30 px-3 py-1 text-[0.75rem] font-semibold text-[#8a9cff]">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
                      <path d="M20.317 4.37a19.8 19.8 0 0 0-4.885-1.515.074.074 0 0 0-.078.037c-.211.375-.444.864-.608 1.249a18.27 18.27 0 0 0-5.487 0 12.66 12.66 0 0 0-.617-1.249.078.078 0 0 0-.078-.037 19.74 19.74 0 0 0-4.885 1.515.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.06 13.06 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.095.252-.195.372-.295a.074.074 0 0 1 .078-.011c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .079.01c.12.1.246.2.373.296a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.076.076 0 0 0-.04.107c.36.698.772 1.363 1.225 1.993a.077.077 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .03-.055c.5-5.177-.838-9.674-3.549-13.66a.062.062 0 0 0-.031-.03ZM8.02 15.331c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.418 2.157-2.418 1.21 0 2.176 1.094 2.157 2.418 0 1.334-.956 2.419-2.157 2.419Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.418 2.157-2.418 1.21 0 2.176 1.094 2.157 2.418 0 1.334-.947 2.419-2.157 2.419Z" />
                    </svg>
                    Discord User
                  </span>
                  {accountAge && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#23a55a]/12 border border-[#23a55a]/25 px-3 py-1 text-[0.75rem] font-semibold text-[#5ddb8a]">
                      <Award className="w-3.5 h-3.5" />
                      {accountAge} dabei
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ═══ Statistik-Übersicht (große Karten) ═══ */}
        <div>
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 rounded-xl bg-[#7de3ff]/10 text-[#7de3ff]">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-[1.15rem] font-bold text-white">Account-Statistiken</h2>
              <p className="text-[0.82rem] text-[#6b7194]">Informationen zu deinem Discord-Account</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            <StatCard
              icon={<AtSign className="w-5 h-5" />}
              label="Benutzername"
              value={user.username || '–'}
              color="purple"
            />
            <StatCard
              icon={<User className="w-5 h-5" />}
              label="Anzeigename"
              value={user.display_name || '–'}
              color="cyan"
            />
            <StatCard
              icon={<Fingerprint className="w-5 h-5" />}
              label="Discord ID"
              value={user.id}
              mono
              color="blue"
            />
            <StatCard
              icon={<Calendar className="w-5 h-5" />}
              label="Account erstellt"
              value={createdAt ? formatDate(createdAt) : '–'}
              color="green"
            />
            <StatCard
              icon={<Clock className="w-5 h-5" />}
              label="Account-Alter"
              value={accountAge || '–'}
              color="amber"
            />
            <StatCard
              icon={<TrendingUp className="w-5 h-5" />}
              label="Erstellungsjahr"
              value={createdAt ? String(createdAt.getFullYear()) : '–'}
              color="rose"
            />
          </div>
        </div>

        {/* ═══ Technische Details (Snowflake) ═══ */}
        {snowflakeStats && (
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 rounded-xl bg-[#9d97ff]/10 text-[#9d97ff]">
                <Hash className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[1.15rem] font-bold text-white">Snowflake-Details</h2>
                <p className="text-[0.82rem] text-[#6b7194]">Technische Informationen aus deiner Discord-ID</p>
              </div>
            </div>

            <div className="rounded-[1.3rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] overflow-hidden shadow-astra">
              {/* Snowflake-Visualisierung */}
              <div className="p-5 sm:p-7 border-b border-[#2d3246]/60">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-[0.8rem] font-semibold text-[#6b7194] uppercase tracking-wider">Snowflake-ID</span>
                </div>
                <div className="font-mono text-[1.1rem] sm:text-[1.3rem] text-[#dbe3ff] bg-[#0d0f1a] rounded-xl px-5 py-3.5 border border-[#252a40] tracking-wider break-all select-all">
                  {user.id}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#2d3246]/60">
                <SnowflakeDetail
                  label="Timestamp"
                  value={createdAt ? createdAt.toISOString().replace('T', ' ').slice(0, 19) + ' UTC' : '–'}
                  description="Erstellungszeitpunkt"
                />
                <SnowflakeDetail
                  label="Worker ID"
                  value={String(snowflakeStats.internalWorkerId)}
                  description="Interner Discord-Worker"
                />
                <SnowflakeDetail
                  label="Process ID"
                  value={String(snowflakeStats.internalProcessId)}
                  description="Interner Discord-Prozess"
                />
              </div>
            </div>
          </div>
        )}

        {/* ═══ Schnellzugriff & Verknüpfungen ═══ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Discord-Profil */}
          <div className="rounded-[1.3rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-6 sm:p-7 shadow-astra group hover:border-[#5865F2]/40 transition-all duration-300">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 rounded-xl bg-[#5865F2]/15 text-[#8a9cff] group-hover:bg-[#5865F2]/25 transition-colors">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[1.08rem] font-semibold text-white">Discord-Profil</h2>
                <p className="text-[0.8rem] text-[#6b7194]">Öffne dein Profil auf Discord</p>
              </div>
            </div>
            <a
              href={discordProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl border px-5 py-3 text-[0.88rem] font-semibold tracking-wide transition-all duration-300 border-[#5865F2]/50 bg-[#5865F2]/10 text-[#8a9cff] hover:bg-[#5865F2]/25 hover:text-white hover:border-[#5865F2]/70 hover:translate-y-[-2px] hover:shadow-[0_8px_24px_-8px_rgba(88,101,242,0.4)] active:translate-y-0"
            >
              <ExternalLink className="w-4 h-4" />
              Discord-Profil öffnen
            </a>
          </div>

          {/* Avatar-Link */}
          <div className="rounded-[1.3rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-6 sm:p-7 shadow-astra group hover:border-[#7de3ff]/30 transition-all duration-300">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 rounded-xl bg-[#7de3ff]/10 text-[#7de3ff] group-hover:bg-[#7de3ff]/20 transition-colors">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-[1.08rem] font-semibold text-white">Avatar herunterladen</h2>
                <p className="text-[0.8rem] text-[#6b7194]">Dein Profilbild in voller Auflösung</p>
              </div>
            </div>
            <a
              href={user.avatar_url ? `${user.avatar_url}?size=4096` : 'https://cdn.discordapp.com/embed/avatars/0.png'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl border px-5 py-3 text-[0.88rem] font-semibold tracking-wide transition-all duration-300 border-[#7de3ff]/30 bg-[#7de3ff]/8 text-[#7de3ff] hover:bg-[#7de3ff]/15 hover:text-white hover:border-[#7de3ff]/50 hover:translate-y-[-2px] hover:shadow-[0_8px_24px_-8px_rgba(125,227,255,0.3)] active:translate-y-0"
            >
              <ExternalLink className="w-4 h-4" />
              Avatar öffnen (4096px)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Hilfskomponente: Statistik-Karte ─── */
const COLOR_MAP = {
  purple: { bg: 'bg-[#9d97ff]/10', text: 'text-[#9d97ff]', border: 'hover:border-[#9d97ff]/30' },
  cyan: { bg: 'bg-[#7de3ff]/10', text: 'text-[#7de3ff]', border: 'hover:border-[#7de3ff]/30' },
  blue: { bg: 'bg-[#5865F2]/10', text: 'text-[#8a9cff]', border: 'hover:border-[#5865F2]/30' },
  green: { bg: 'bg-[#23a55a]/10', text: 'text-[#5ddb8a]', border: 'hover:border-[#23a55a]/30' },
  amber: { bg: 'bg-[#f0b232]/10', text: 'text-[#f0b232]', border: 'hover:border-[#f0b232]/30' },
  rose: { bg: 'bg-[#f23f5e]/10', text: 'text-[#f87185]', border: 'hover:border-[#f23f5e]/30' },
} as const;

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
  color: keyof typeof COLOR_MAP;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, mono, color }) => {
  const c = COLOR_MAP[color];
  return (
    <div className={`rounded-[1.2rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-5 sm:p-6 shadow-astra transition-all duration-300 ${c.border} group`}>
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-xl ${c.bg} ${c.text} transition-colors`}>
          {icon}
        </div>
        <span className="text-[0.78rem] font-semibold text-[#6b7194] uppercase tracking-wider">{label}</span>
      </div>
      <p className={`text-[1.15rem] sm:text-[1.25rem] font-bold text-[#dbe3ff] leading-snug truncate ${mono ? 'font-mono text-[1rem] sm:text-[1.1rem]' : ''}`}>
        {value}
      </p>
    </div>
  );
};

/* ─── Hilfskomponente: Snowflake-Detail ─── */
interface SnowflakeDetailProps {
  label: string;
  value: string;
  description: string;
}

const SnowflakeDetail: React.FC<SnowflakeDetailProps> = ({ label, value, description }) => (
  <div className="p-5 sm:p-6">
    <span className="text-[0.72rem] font-semibold text-[#6b7194] uppercase tracking-wider">{label}</span>
    <p className="text-[1rem] font-bold text-[#dbe3ff] mt-1.5 font-mono">{value}</p>
    <p className="text-[0.78rem] text-[#525a7a] mt-1">{description}</p>
  </div>
);

export default ProfilePage;
