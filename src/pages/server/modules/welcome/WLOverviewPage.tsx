import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { welcomeApi } from '@/services/welcome-api';
import { cn } from '@/lib/utils';
import { DoorOpen, DoorClosed, Settings, MessageSquare, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { ModuleStatusBadge } from '@/components/module-ui/ModuleStatusBadge';

type WLConfig = { channel_id?: string | null; message?: string | null; mode?: string | null };

const WLOverviewPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [welcome, setWelcome] = useState<WLConfig | null>(null);
  const [leave, setLeave] = useState<WLConfig | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!guildId) return;
      setLoading(true);
      setError(null);
      try {
        const [w, l] = await Promise.all([
          welcomeApi.getWelcome(guildId),
          welcomeApi.getLeave(guildId),
        ]);
        if (!active) return;
        setWelcome(w || {});
        setLeave(l || {});
      } catch (e: any) {
        if (active) setError(e?.message || 'Fehler beim Laden der Übersicht.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [guildId]);

  const wEnabled = !!welcome?.channel_id;
  const lEnabled = !!leave?.channel_id;

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Welcome & Leave"
        description="Begrüßungs- und Abschiedsnachrichten im Überblick – Status und schneller Einstieg."
        backTo={`/servers/${guildId}/modules`}
        backLabel="Modulübersicht"
      />

      {/* Klarer Zustandsindikator */}
      <div className="-mt-2 flex flex-wrap gap-2">
        <ModuleStatusBadge state={wEnabled ? 'enabled' : 'unconfigured'} labels={{ enabled: 'Welcome: Aktiv', unconfigured: 'Welcome: Nicht eingerichtet' }} />
        <ModuleStatusBadge state={lEnabled ? 'enabled' : 'unconfigured'} labels={{ enabled: 'Leave: Aktiv', unconfigured: 'Leave: Nicht eingerichtet' }} />
      </div>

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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard label="Welcome" value={wEnabled ? 'Aktiv' : 'Nicht eingerichtet'} icon={<DoorOpen className="h-5 w-5" />} trend={wEnabled ? 'active' : 'warning'} />
            <StatCard label="Leave" value={lEnabled ? 'Aktiv' : 'Nicht eingerichtet'} icon={<DoorClosed className="h-5 w-5" />} trend={lEnabled ? 'active' : 'warning'} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]">
            <div className="space-y-4 min-w-0">
              <SettingsCard header={<div className="flex items-center gap-2"><MessageSquare className="h-5 w-5 text-astra-accent" /><span className="font-medium text-[#dbe3ff]">Status & Hinweise</span></div>}>
                <div className="space-y-3">
                  <StatusRow ok={wEnabled} title="Welcome aktiv" okText="Begrüßungsnachricht ist konfiguriert." warnText="Kein Welcome‑Kanal gesetzt." to={`/servers/${guildId}/modules/welcome/manage`} linkText="Einstellungen öffnen" />
                  <StatusRow ok={lEnabled} title="Leave aktiv" okText="Abschiedsnachricht ist konfiguriert." warnText="Kein Leave‑Kanal gesetzt." to={`/servers/${guildId}/modules/welcome/manage`} linkText="Einstellungen öffnen" />
                </div>
              </SettingsCard>
            </div>
            <div className="space-y-3">
              <NavTile to={`/servers/${guildId}/modules/welcome/manage`} title="Einstellungen" description="Kanäle und Nachrichten konfigurieren." icon={<Settings className="h-5 w-5" />} />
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

export default WLOverviewPage;
