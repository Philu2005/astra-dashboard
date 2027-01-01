import React from 'react';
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
} from 'lucide-react';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  const discordProfileUrl = `https://discord.com/users/${user.id}`;

  // Erstellungsdatum aus der Discord Snowflake-ID berechnen
  const createdAt = (() => {
    try {
      const snowflake = BigInt(user.id);
      const timestamp = Number(snowflake >> 22n) + 1420070400000;
      return new Date(timestamp);
    } catch {
      return null;
    }
  })();

  const formatDate = (date: Date) =>
    date.toLocaleDateString('de-DE', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

  return (
    <div className="min-h-[calc(100vh-78px)] p-4 sm:p-6 lg:p-8 xl:p-10">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header Card mit Banner + Avatar */}
        <div className="rounded-[1.2rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] overflow-hidden shadow-astra">
          {/* Banner */}
          <div className="h-[140px] sm:h-[180px] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#4b46c8]/60 via-[#6c63ff]/30 to-[#7de3ff]/20" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(108,99,255,0.4)_0%,transparent_60%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(125,227,255,0.25)_0%,transparent_50%)]" />
            {/* Dekorative Elemente */}
            <div className="absolute top-4 right-6 opacity-20">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <div className="absolute bottom-6 left-8 opacity-10">
              <Globe className="w-12 h-12 text-white" />
            </div>
          </div>

          {/* Avatar + Name */}
          <div className="relative px-5 sm:px-8 pb-6 sm:pb-8">
            <div className="relative -mt-[48px] sm:-mt-[56px] mb-4">
              <div className="relative h-[96px] w-[96px] sm:h-[112px] sm:w-[112px]">
                <div className="h-full w-full overflow-hidden rounded-full border-[5px] border-[#141728] bg-[#1a1d35] shadow-[0_8px_32px_-8px_rgba(0,0,0,0.8)]">
                  <img
                    src={user.avatar_url || 'https://cdn.discordapp.com/embed/avatars/0.png'}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                    draggable={false}
                  />
                </div>
                <span
                  aria-label="Online"
                  className="absolute bottom-[5px] right-[5px] z-10 h-6 w-6 sm:h-7 sm:w-7 rounded-full border-[4px] border-[#141728] bg-[#23a55a] shadow-[0_0_10px_rgba(35,165,90,0.6)]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <h1 className="text-[1.4rem] sm:text-[1.65rem] font-bold text-white leading-tight">
                {user.display_name || user.username}
              </h1>
              {user.username && (
                <p className="text-[0.95rem] text-[#8a90ad] font-medium">
                  @{user.username}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Info-Karten */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Benutzername */}
          <InfoCard
            icon={<AtSign className="w-[18px] h-[18px]" />}
            label="Benutzername"
            value={user.username || '–'}
          />

          {/* Anzeigename */}
          <InfoCard
            icon={<User className="w-[18px] h-[18px]" />}
            label="Anzeigename"
            value={user.display_name || '–'}
          />

          {/* Discord ID */}
          <InfoCard
            icon={<Hash className="w-[18px] h-[18px]" />}
            label="Discord ID"
            value={user.id}
            mono
          />

          {/* Erstellt am */}
          <InfoCard
            icon={<Calendar className="w-[18px] h-[18px]" />}
            label="Account erstellt"
            value={createdAt ? formatDate(createdAt) : '–'}
          />
        </div>

        {/* Aktionen */}
        <div className="rounded-[1.2rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-5 sm:p-6 shadow-astra">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-[#4b46c8]/15 text-[#9d97ff]">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-[1.05rem] font-semibold text-white">Verknüpfungen</h2>
              <p className="text-[0.82rem] text-[#6b7194]">Dein Discord-Profil und weitere Links</p>
            </div>
          </div>

          <a
            href={discordProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-[0.85rem] font-semibold tracking-wide transition-all duration-300 border-[#5865F2]/50 bg-[#5865F2]/10 text-[#8a9cff] hover:bg-[#5865F2]/20 hover:text-white hover:border-[#5865F2]/70 hover:translate-y-[-1px] active:translate-y-0"
          >
            <ExternalLink className="w-4 h-4" />
            Discord-Profil öffnen
          </a>
        </div>
      </div>
    </div>
  );
};

/* ─── Hilfskomponente: Info-Karte ─── */
interface InfoCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}

const InfoCard: React.FC<InfoCardProps> = ({ icon, label, value, mono }) => (
  <div className="rounded-[1.1rem] border border-[#2d3246] bg-[linear-gradient(180deg,#141728_0%,#111422_100%)] p-4 sm:p-5 shadow-astra transition-all duration-300 hover:border-[#3d4460]">
    <div className="flex items-center gap-2.5 mb-2">
      <span className="text-[#6b7194]">{icon}</span>
      <span className="text-[0.78rem] font-semibold text-[#6b7194] uppercase tracking-wider">{label}</span>
    </div>
    <p className={`text-[1.05rem] font-semibold text-[#dbe3ff] leading-snug truncate ${mono ? 'font-mono text-[0.95rem]' : ''}`}>
      {value}
    </p>
  </div>
);

export default ProfilePage;
