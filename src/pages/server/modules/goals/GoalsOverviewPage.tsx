import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { goalsApi } from '@/services/goals-api';
import { cn } from '@/lib/utils';
import { Target, Settings, Users, Trophy, Activity, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
import type { CommunityGoal } from '@/services/goals-api';

// Use API type to avoid mismatch errors
type Goal = CommunityGoal;

const GoalsOverviewPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [status, setStatus] = useState<{ success: boolean; active?: number; finished?: number } | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!guildId) return;
      setLoading(true);
      setError(null);
      try {
        const [list, st] = await Promise.all([
          goalsApi.getGoals(guildId, true),
          goalsApi.getStatus(guildId).catch(() => null),
        ]);
        if (!active) return;
        setGoals(list?.goals || []);
        setStatus(st || null);
      } catch (e: any) {
        if (active) setError(e?.message || 'Fehler beim Laden der Goals-Übersicht.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [guildId]);

  const total = goals.length;
  const activeCount = goals.filter(g => g.active).length;
  const finished = (status?.finished ?? 0);

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Community Goals"
        description="Gemeinsam Ziele erreichen: Überblick über aktive und abgeschlossene Community‑Ziele."
        backTo={`/servers/${guildId}/modules`}
        backLabel="Modulübersicht"
      />

      {loading ? (
        <div className="flex h-56 items-center justify-center rounded-2xl border border-[#2a2f45] bg-[#131625]">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-astra-purple border-t-transparent" />
            <span className="text-[#8b8fad] text-[0.82rem]">Übersicht wird geladen...</span>
          </div>
        </div>
      ) : error ? (
        <SettingsCard>
          <div className="rounded-md border border-red-500/40 bg-red-500/10 p-4 text-[0.85rem] text-red-200">{error}</div>
        </SettingsCard>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Gesamt" value={total} icon={<Target className="h-5 w-5" />} trend={total > 0 ? 'active' : 'neutral'} />
            <StatCard label="Aktiv" value={activeCount} icon={<Activity className="h-5 w-5" />} trend={activeCount > 0 ? 'active' : 'neutral'} />
            <StatCard label="Abgeschlossen" value={finished} icon={<Trophy className="h-5 w-5" />} trend={finished > 0 ? 'active' : 'neutral'} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]">
            <div className="space-y-4 min-w-0">
              <SettingsCard header={<div className="flex items-center gap-2"><Target className="h-5 w-5 text-astra-accent" /><span className="font-medium text-[#dbe3ff]">Aktive Ziele</span></div>}>
                {activeCount === 0 ? (
                  <div className="rounded-md border border-dashed border-[#2a2f45] bg-[#0f111d] p-4 text-[0.85rem] text-[#8b8fad]">Keine aktiven Ziele. Lege ein neues Community‑Ziel an.</div>
                ) : (
                  <ul className="divide-y divide-[#22263a]">
                    {goals.filter(g => g.active).slice(0, 5).map((g) => (
                      <li key={g.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                          <p className="text-[0.9rem] text-white font-medium truncate">Ziel #{g.id}</p>
                        </div>
                        <span className="text-[0.8rem] text-[#8b8fad]">{g.ends_at ? new Date(g.ends_at).toLocaleDateString() : 'ohne Ende'}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </SettingsCard>

              <SettingsCard header={<div className="flex items-center gap-2"><Users className="h-5 w-5 text-astra-accent" /><span className="font-medium text-[#dbe3ff]">Status & Hinweise</span></div>}>
                <div className="space-y-3">
                  <StatusRow ok={activeCount > 0} title="Aktive Ziele" okText="Mindestens ein Ziel ist aktiv." warnText="Keine aktiven Ziele." to={`/servers/${guildId}/modules/goals/overview`} linkText="Einstellungen öffnen" />
                </div>
              </SettingsCard>
            </div>
            <div className="space-y-3">
              <NavTile to={`/servers/${guildId}/modules/goals/overview`} title="Einstellungen" description="Ziele anlegen, aktivieren oder beenden." icon={<Settings className="h-5 w-5" />} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface StatCardProps { label: string; value: string | number; icon: React.ReactNode; trend: 'active' | 'warning' | 'neutral'; }
const StatCard: React.FC<StatCardProps> = ({ label, value, icon, trend }) => (
  <div className="relative overflow-hidden rounded-2xl border border-[#2d3246] bg-[#141728] p-5 shadow-sm transition-all hover:border-[#3a4060]">
    <div className="flex items-start justify-between">
      <div className={cn('flex h-8 w-8 items-center justify-center rounded-xl border', trend === 'active' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : trend === 'warning' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-[#1a1f33] border-[#2a2f45] text-[#8b8fad]')}>{icon}</div>
    </div>
    <div className="mt-4"><p className="text-lg font-semibold text-white leading-tight">{value}</p><p className="text-[0.75rem] font-medium uppercase tracking-wider text-[#8b8fad] mt-1">{label}</p></div>
    <div className={cn('absolute -bottom-2 -right-2 h-12 w-12 rounded-full blur-2xl opacity-20', trend === 'active' ? 'bg-emerald-500' : trend === 'warning' ? 'bg-amber-500' : 'bg-astra-purple')} />
  </div>
);

type StatusRowProps = { ok: boolean; title: string; okText: string; warnText: string; to: string; linkText: string };
const StatusRow: React.FC<StatusRowProps> = ({ ok, title, okText, warnText, to, linkText }) => (
  <div className="flex items-center justify-between rounded-xl border border-[#2a2d4a] bg-[#0f111d] p-4">
    <div className="flex items-center gap-3">
      {ok ? (
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"><CheckCircle2 className="h-4 w-4" /></div>
      ) : (
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20"><AlertTriangle className="h-4 w-4" /></div>
      )}
      <div>
        <p className="text-[0.85rem] font-medium text-white">{title}</p>
        <p className="text-[0.85rem] text-[#8b8fad]">{ok ? okText : warnText}</p>
      </div>
    </div>
    <Link to={to} className="flex items-center gap-1 text-[0.85rem] text-astra-purple hover:text-astra-purple/80 font-medium whitespace-nowrap ml-4">{linkText} <ArrowRight className="h-4 w-4" /></Link>
  </div>
);

interface NavTileProps { to: string; title: string; description: string; icon: React.ReactNode }
const NavTile: React.FC<NavTileProps> = ({ to, title, description, icon }) => (
  <Link to={to} className="group flex items-start gap-4 rounded-2xl border border-[#2a2d4a] bg-[#13152a]/60 p-5 transition-all hover:border-astra-purple/40 hover:bg-astra-purple/5">
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#1a1f33] text-[#8b8fad] border border-[#2a2f45] transition-colors group-hover:bg-astra-purple/20 group-hover:text-astra-purple group-hover:border-astra-purple/30">{icon}</div>
    <div>
      <h4 className="text-[1.05rem] font-bold text-[#dbe3ff] group-hover:text-white transition-colors">{title}</h4>
      <p className="mt-1 text-[0.85rem] leading-relaxed text-[#8b8fad] group-hover:text-[#a0a8cc] transition-colors">{description}</p>
    </div>
  </Link>
);

export default GoalsOverviewPage;
