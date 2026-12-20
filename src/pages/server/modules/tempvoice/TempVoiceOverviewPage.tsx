import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { tempVoiceApi } from '@/services/tempvoice-api';
import { cn } from '@/lib/utils';
import { 
  Mic, LayoutDashboard, Settings, Info, Users, Eye, EyeOff, ArrowRight 
} from 'lucide-react';

// Angleiche den Typ an die Service-Definition, um Zuweisungsfehler zu vermeiden
import type { TempVoiceConfig as ApiTempVoiceConfig } from '@/services/tempvoice-api';
type TempVoiceConfig = ApiTempVoiceConfig;

const TempVoiceOverviewPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<TempVoiceConfig | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!guildId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await tempVoiceApi.getConfig(guildId);
        if (!active) return;
        // Wichtig: kein leeres Objekt als Fallback setzen – das führt zu falschen "Konfiguration vorhanden"/Sichtbarkeits-States
        setConfig(res ?? null);
      } catch (e: any) {
        if (active) setError(e?.message || 'Fehler beim Laden der TempVoice-Übersicht.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [guildId]);

  // Sichtbarkeits-/Status-Mapping: Service nutzt 'jeder' | 'rolle' | 'privat' und ein enabled-Flag
  const enabled = !!config?.enabled;
  const rawVis = enabled ? config?.visibility : undefined;
  const isPrivate = rawVis === 'privat' || rawVis === 'rolle';

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Temporäre Sprachkanäle"
        description="Übersicht und Schnellzugriff für die Konfiguration deiner temporären Sprachkanäle."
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
          <div className="rounded-md border border-red-500/40 bg-red-500/10 p-4 text-[0.85rem] text-red-200">
            {error}
          </div>
        </SettingsCard>
      ) : (
        <div className="space-y-4">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard 
              label="Status" 
              value={enabled ? 'Aktiv' : 'Inaktiv'} 
              icon={<Mic className="h-5 w-5"/>}
              trend={enabled ? 'active' : 'neutral'}
            />
            <StatCard 
              label="Sichtbarkeit" 
              value={enabled ? (isPrivate ? 'Privat' : 'Öffentlich') : '–'} 
              icon={isPrivate ? <EyeOff className="h-5 w-5"/> : <Eye className="h-5 w-5"/>}
              trend={enabled ? (isPrivate ? 'neutral' : 'active') : 'neutral'}
            />
            <StatCard 
              label="Erstellung"
              value={enabled ? (rawVis === 'rolle' ? 'Rolle erforderlich' : rawVis === 'privat' ? 'Privat' : 'Öffentlich') : 'Nicht aktiv'}
              icon={<Users className="h-5 w-5"/>}
              trend={enabled ? (rawVis === 'rolle' ? 'active' : 'neutral') : 'neutral'}
            />
            <StatCard 
              label="Konfiguration" 
              value={config ? 'Vorhanden' : 'Fehlt'} 
              icon={<Info className="h-5 w-5"/>}
              trend={config ? 'active' : 'warning'}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]">
            {/* Main Area */}
            <div className="space-y-4 min-w-0">
              <SettingsCard
                header={
                  <div className="flex items-center gap-2">
                    <Mic className="h-5 w-5 text-astra-accent" />
                    <span className="font-medium text-[#dbe3ff]">Status & Hinweise</span>
                  </div>
                }
              >
                <div className="space-y-3">
                  <StatusItem 
                    title="Modulstatus"
                    description={enabled ? 'Temporary Voice ist aktiv.' : 'Temporary Voice ist derzeit nicht eingerichtet.'}
                    status={enabled ? 'ok' : 'neutral'}
                    link={`/servers/${guildId}/modules/tempvoice/manage`}
                    linkText={enabled ? 'Einstellungen' : 'Aktivieren'}
                  />
                  <StatusItem 
                    title="Sichtbarkeit"
                    description={enabled ? (isPrivate ? 'Nur Mitglieder mit entsprechender Rolle dürfen beitreten.' : 'Alle Mitglieder können temporäre Kanäle nutzen.') : '–'}
                    status={enabled ? (isPrivate ? 'neutral' : 'ok') : 'neutral'}
                    link={`/servers/${guildId}/modules/tempvoice/manage`}
                    linkText="Details"
                  />
                  <StatusItem 
                    title="Erstellung"
                    description={enabled ? (rawVis === 'rolle' ? 'Eine Rolle ist zum Erstellen nötig.' : rawVis === 'privat' ? 'Nur privat nutzbar.' : 'Keine spezielle Rolle erforderlich.') : '–'}
                    status={enabled ? (rawVis === 'rolle' ? 'ok' : 'neutral') : 'neutral'}
                    link={`/servers/${guildId}/modules/tempvoice/manage`}
                    linkText="Ansehen"
                  />
                </div>
              </SettingsCard>

              <div className="rounded-2xl border border-astra-purple/20 bg-astra-purple/5 p-5">
                <div className="flex items-center gap-2 mb-2 text-astra-purple">
                  <LayoutDashboard className="h-5 w-5" />
                  <h4 className="font-bold text-[0.85rem]">Tipp</h4>
                </div>
                <p className="text-[0.85rem] leading-relaxed text-[#8fa1c6]">
                  Nutze private Kanäle mit Rollenbindung für Team‑Channels, öffentliche für Community‑Räume.
                </p>
              </div>
            </div>

            {/* Side Nav Tiles */}
            <div className="space-y-3">
              <NavTile
                to={`/servers/${guildId}/modules/tempvoice/manage`}
                title="Einstellungen"
                description="Sichtbarkeit und Rollenanforderungen konfigurieren."
                icon={<Settings className="h-5 w-5" />}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── UI Teilkomponenten (lokal, wie bei AutomodOverview) ───────────────── */

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend: 'active' | 'warning' | 'neutral';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, trend }) => (
  <div className="relative overflow-hidden rounded-2xl border border-[#2d3246] bg-[#141728] p-5 shadow-sm transition-all hover:border-[#3a4060]">
    <div className="flex items-start justify-between">
      <div className={cn(
        'flex h-8 w-8 items-center justify-center rounded-xl border',
        trend === 'active' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
        trend === 'warning' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
        'bg-[#1a1f33] border-[#2a2f45] text-[#8b8fad]'
      )}>
        {icon}
      </div>
    </div>
    <div className="mt-4">
      <p className="text-lg font-semibold text-white leading-tight">{value}</p>
      <p className="text-[0.75rem] font-medium uppercase tracking-wider text-[#8b8fad] mt-1">{label}</p>
    </div>
    <div className={cn(
      'absolute -bottom-2 -right-2 h-12 w-12 rounded-full blur-2xl opacity-20',
      trend === 'active' ? 'bg-emerald-500' : trend === 'warning' ? 'bg-amber-500' : 'bg-astra-purple'
    )} />
  </div>
);

interface StatusItemProps {
  title: string;
  description: string;
  status: 'ok' | 'warn' | 'neutral';
  link: string;
  linkText: string;
}

const StatusItem: React.FC<StatusItemProps> = ({ title, description, status, link, linkText }) => (
  <div className="flex items-center justify-between rounded-xl border border-[#2a2d4a] bg-[#0f111d] p-4">
    <div className="flex items-center gap-3">
      <div className={cn(
        'h-3 w-3 rounded-full shadow-[0_0_8px] shrink-0',
        status === 'ok' ? 'bg-emerald-400 shadow-emerald-400/50' : 
        status === 'warn' ? 'bg-amber-400 shadow-amber-400/50' :
        'bg-[#3a3d5a] shadow-transparent'
      )} />
      <div>
        <p className="text-[0.85rem] font-medium text-white">{title}</p>
        <p className="text-[0.85rem] text-[#8b8fad]">{description}</p>
      </div>
    </div>
    <Link to={link} className="flex items-center gap-1 text-[0.85rem] text-astra-purple hover:text-astra-purple/80 font-medium whitespace-nowrap ml-4">
      {linkText} <ArrowRight className="h-4 w-4" />
    </Link>
  </div>
);

interface NavTileProps {
  to: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const NavTile: React.FC<NavTileProps> = ({ to, title, description, icon }) => (
  <Link to={to} className="group flex items-start gap-4 rounded-2xl border border-[#2a2d4a] bg-[#13152a]/60 p-5 transition-all hover:border-astra-purple/40 hover:bg-astra-purple/5">
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#1a1f33] text-[#8b8fad] border border-[#2a2f45] transition-colors group-hover:bg-astra-purple/20 group-hover:text-astra-purple group-hover:border-astra-purple/30">
      {icon}
    </div>
    <div>
      <h4 className="text-[1.05rem] font-bold text-[#dbe3ff] group-hover:text-white transition-colors">{title}</h4>
      <p className="mt-1 text-[0.85rem] leading-relaxed text-[#8b8fad] group-hover:text-[#a0a8cc] transition-colors">
        {description}
      </p>
    </div>
  </Link>
);

export default TempVoiceOverviewPage;
