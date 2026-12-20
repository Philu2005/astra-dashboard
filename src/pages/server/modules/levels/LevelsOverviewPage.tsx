import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { levelsApi } from '@/services/levels-api';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  MessageSquareText,
  Settings,
  Sparkles,
  Trophy,
  UserPlus,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

/* ── Sub-Components ───────────────────────────────────────────── */

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend: 'active' | 'warning' | 'neutral';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, trend }) => (
  <div className="relative overflow-hidden rounded-2xl border border-[#2d3246] bg-[#141728] p-5 shadow-sm transition-all hover:border-[#3a4060]">
    <div className="flex items-start justify-between">
      <div
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-xl border',
          trend === 'active'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : trend === 'warning'
              ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
              : 'bg-[#1a1f33] border-[#2a2f45] text-[#8b8fad]',
        )}
      >
        {icon}
      </div>
    </div>
    <div className="mt-4">
      <p className="text-lg font-semibold leading-tight text-white">{value}</p>
      <p className="mt-1 text-[0.75rem] font-medium uppercase tracking-wider text-[#8b8fad]">{label}</p>
    </div>
    <div
      className={cn(
        'absolute -bottom-2 -right-2 h-12 w-12 rounded-full blur-2xl opacity-20',
        trend === 'active' ? 'bg-emerald-500' : trend === 'warning' ? 'bg-amber-500' : 'bg-astra-purple',
      )}
    />
  </div>
);

interface NavTileProps {
  to: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const NavTile: React.FC<NavTileProps> = ({ to, title, description, icon }) => (
  <Link
    to={to}
    className="group flex items-start gap-4 rounded-2xl border border-[#2a2d4a] bg-[#13152a]/60 p-5 transition-all hover:border-astra-purple/40 hover:bg-astra-purple/5"
  >
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#2a2f45] bg-[#1a1f33] text-[#8b8fad] transition-colors group-hover:border-astra-purple/30 group-hover:bg-astra-purple/20 group-hover:text-astra-purple">
      {icon}
    </div>
    <div>
      <h4 className="text-[1.05rem] font-bold text-[#dbe3ff] transition-colors group-hover:text-white">{title}</h4>
      <p className="mt-1 text-[0.85rem] leading-relaxed text-[#8b8fad] transition-colors group-hover:text-[#a0a8cc]">
        {description}
      </p>
    </div>
  </Link>
);

/* ── Page ─────────────────────────────────────────────────────── */

const LevelsOverviewPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [config, setConfig] = useState<{
    xp_boost: boolean;
    xp_multiplier: number;
    channel_type: string;
    level_message: string | null;
  }>({
    xp_boost: false,
    xp_multiplier: 1.0,
    channel_type: 'Last Channel',
    level_message: null,
  });

  useEffect(() => {
    let active = true;
    async function load() {
      if (!guildId) return;
      setLoading(true);
      setError(null);
      try {
        const [statusRes, configRes] = await Promise.allSettled([
          levelsApi.getStatus(guildId, user?.id ?? ''),
          levelsApi.getConfig(guildId, user?.id ?? ''),
        ]);

        if (!active) return;

        if (statusRes.status === 'fulfilled') {
          setEnabled(statusRes.value.enabled ?? false);
        }
        if (configRes.status === 'fulfilled' && configRes.value.config) {
          setConfig(configRes.value.config);
        }
      } catch (e: any) {
        if (active) setError(e?.message || 'Fehler beim Laden der Übersicht.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [guildId]);

  const channelLabel =
    config.channel_type === 'DM'
      ? 'Direktnachricht'
      : config.channel_type === 'Last Channel'
        ? 'Letzter Kanal'
        : config.channel_type || 'Letzter Kanal';

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Levelsystem"
        description="Belohne Aktivität, motiviere deine Community und verwalte den Fortschritt deiner Mitglieder."
        backTo={`/servers/${guildId}/modules`}
        backLabel="Modulübersicht"
      />

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-[#2a2f45] bg-[#131625]">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-astra-purple border-t-transparent" />
            <span className="text-[0.82rem] text-[#8b8fad]">Übersicht wird geladen...</span>
          </div>
        </div>
      ) : error ? (
        <SettingsCard>
          <div className="rounded-md border border-red-500/40 bg-red-500/10 p-4 text-[0.85rem] text-red-200">
            {error}
          </div>
        </SettingsCard>
      ) : (
        <div className="space-y-4">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="System"
              value={enabled ? 'Aktiv' : 'Inaktiv'}
              icon={<CheckCircle2 className="h-5 w-5" />}
              trend={enabled ? 'active' : 'warning'}
            />
            <StatCard
              label="XP-Boost"
              value={config.xp_boost ? 'Aktiv' : 'Inaktiv'}
              icon={<Zap className="h-5 w-5" />}
              trend={config.xp_boost ? 'active' : 'neutral'}
            />
            <StatCard
              label="Multiplikator"
              value={`${config.xp_multiplier}x`}
              icon={<Sparkles className="h-5 w-5" />}
              trend={config.xp_multiplier > 1 ? 'active' : 'neutral'}
            />
            <StatCard
              label="Kanal"
              value={channelLabel}
              icon={<MessageSquareText className="h-5 w-5" />}
              trend="neutral"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
            {/* Main Content */}
            <div className="min-w-0 space-y-4">
              {/* Status Section */}
              <SettingsCard
                header={
                  <div className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-astra-accent" />
                    <span className="font-medium text-[#dbe3ff]">Aktueller Status</span>
                  </div>
                }
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl border border-[#2a2d4a] bg-[#0f111d] p-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'h-3 w-3 shrink-0 rounded-full',
                          enabled
                            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
                            : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]',
                        )}
                      />
                      <div>
                        <p className="text-[0.85rem] font-medium text-white">Levelsystem</p>
                        <p className="text-[0.85rem] text-[#8b8fad]">
                          {enabled
                            ? 'Das Levelsystem ist aktiv und vergibt XP.'
                            : 'Das Levelsystem ist deaktiviert.'}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/servers/${guildId}/modules/levels/settings`}
                      className="flex items-center gap-1 text-[0.85rem] font-medium text-astra-purple hover:text-astra-purple/80"
                    >
                      Konfigurieren <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#2a2d4a] bg-[#0f111d] p-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'h-3 w-3 shrink-0 rounded-full',
                          config.level_message
                            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
                            : 'bg-[#3a3d5a] shadow-transparent',
                        )}
                      />
                      <div>
                        <p className="text-[0.85rem] font-medium text-white">Level-Nachricht</p>
                        <p className="text-[0.85rem] text-[#8b8fad]">
                          {config.level_message
                            ? 'Benutzerdefinierte Nachricht konfiguriert.'
                            : 'Keine benutzerdefinierte Nachricht gesetzt.'}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/servers/${guildId}/modules/levels/settings`}
                      className="flex items-center gap-1 text-[0.85rem] font-medium text-astra-purple hover:text-astra-purple/80"
                    >
                      Bearbeiten <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </SettingsCard>

              {/* Navigation Grid */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <NavTile
                  to={`/servers/${guildId}/modules/levels/settings`}
                  title="Einstellungen"
                  description="XP-Boost, Multiplikator, Kanaltyp und Level-Nachricht konfigurieren."
                  icon={<Settings className="h-6 w-6" />}
                />
                <NavTile
                  to={`/servers/${guildId}/modules/levels/roles`}
                  title="Level-Rollen"
                  description="Rollen für bestimmte Level-Stufen zuweisen und verwalten."
                  icon={<UserPlus className="h-6 w-6" />}
                />
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <SettingsCard
                header={
                  <span className="text-[0.85rem] font-bold uppercase tracking-widest text-[#8b8fad]">
                    System-Info
                  </span>
                }
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-astra-purple/20 bg-astra-purple/10 text-astra-purple">
                      <Trophy className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[0.75rem] font-bold uppercase tracking-wider text-[#8b8fad]">
                        Levelsystem
                      </p>
                      <p className="text-[0.82rem] text-[#dbe3ff]">
                        {enabled ? 'Aktiv & bereit' : 'Deaktiviert'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan">
                      <Zap className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[0.75rem] font-bold uppercase tracking-wider text-[#8b8fad]">
                        XP-Multiplikator
                      </p>
                      <p className="text-[0.82rem] text-[#dbe3ff]">
                        {config.xp_boost ? `${config.xp_multiplier}x Boost aktiv` : 'Standard (1x)'}
                      </p>
                    </div>
                  </div>
                </div>
              </SettingsCard>

              <div className="rounded-2xl border border-astra-purple/20 bg-astra-purple/5 p-5">
                <div className="mb-3 flex items-center gap-2 text-astra-purple">
                  <Sparkles className="h-5 w-5" />
                  <h4 className="text-[0.85rem] font-bold">Tipp</h4>
                </div>
                <p className="text-[0.85rem] leading-relaxed text-[#8fa1c6]">
                  Aktiviere den XP-Boost und vergib Level-Rollen, um die Aktivität in deiner Community zu steigern und Mitglieder langfristig zu motivieren.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LevelsOverviewPage;
