import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { notifierApi, type Subscription } from '@/services/notifier-api';
import { cn } from '@/lib/utils';
import { Bell, Settings, Youtube, Twitch, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';

const NotifierOverviewPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subs, setSubs] = useState<Subscription[]>([]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!guildId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await notifierApi.list(guildId);
        if (!mounted) return;
        setSubs(res.subscriptions || []);
      } catch (err: any) {
        if (mounted) setError(err?.message || 'Fehler beim Laden der Abonnements.');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [guildId]);

  const yCount = subs.filter(s => s.platform === 'youtube').length;
  const tCount = subs.filter(s => s.platform === 'twitch').length;
  const total = subs.length;

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="YouTube & Twitch Notifier"
        description="Benachrichtigungen für neue Videos/Streams – Überblick über alle Abos."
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
            <StatCard label="YouTube" value={yCount} icon={<Youtube className="h-5 w-5" />} trend={yCount > 0 ? 'active' : 'neutral'} />
            <StatCard label="Twitch" value={tCount} icon={<Twitch className="h-5 w-5" />} trend={tCount > 0 ? 'active' : 'neutral'} />
            <StatCard label="Gesamt" value={total} icon={<Bell className="h-5 w-5" />} trend={total > 0 ? 'active' : 'neutral'} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]">
            <div className="space-y-4 min-w-0">
              <SettingsCard header={<div className="flex items-center gap-2"><Bell className="h-5 w-5 text-astra-accent" /><span className="font-medium text-[#dbe3ff]">Letzte Abos</span></div>}>
                {total === 0 ? (
                  <div className="rounded-md border border-dashed border-[#2a2f45] bg-[#0f111d] p-4 text-[0.85rem] text-[#8b8fad]">Noch keine Abos vorhanden. Füge ein neues Abo hinzu.</div>
                ) : (
                  <ul className="divide-y divide-[#22263a]">
                    {subs.slice(0, 6).map((s, i) => (
                      <li key={`${s.platform}-${s.channel_id}-${s.content_id}-${i}`} className="py-3 flex items-start gap-3">
                        <div className="mt-1 h-2 w-2 rounded-full bg-astra-purple/70" />
                        <div className="min-w-0">
                          <p className="text-[0.9rem] text-white font-medium truncate">{s.platform.toUpperCase()} · {s.content_name || s.content_id}</p>
                          <p className="text-[0.82rem] text-[#8b8fad]">Kanal: {s.discord_channel_name || s.channel_id}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </SettingsCard>

              <SettingsCard header={<div className="flex items-center gap-2"><Youtube className="h-5 w-5 text-astra-accent" /><span className="font-medium text-[#dbe3ff]">Status & Hinweise</span></div>}>
                <div className="space-y-3">
                  <StatusRow ok={total > 0} title="Abos vorhanden" okText="Notifier ist eingerichtet." warnText="Noch keine Abos konfiguriert." to={`/servers/${guildId}/modules/notifier/overview`} linkText="Verwalten" />
                </div>
              </SettingsCard>
            </div>
            <div className="space-y-3">
              <NavTile to={`/servers/${guildId}/modules/notifier/overview`} title="Einstellungen" description="Abo hinzufügen/entfernen, Plattformen aktivieren." icon={<Settings className="h-5 w-5" />} />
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

export default NotifierOverviewPage;
