import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { notifierApi, type Subscription } from '@/services/notifier-api';
import { StyledSwitch } from '@/components/ui/StyledSwitch';
import { cn } from '@/lib/utils';
import { Bell, Settings, Video, Tv, ArrowRight } from 'lucide-react';
import { SettingsSaveBar } from '@/components/settings/SettingsSaveBar';
import { serversApi, type GuildChannel } from '@/services/servers-api';

const NotifierOverviewPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  // Default to disabled until we positively know it's enabled
  const [ytEnabled, setYtEnabled] = useState<boolean>(false);
  const [twEnabled, setTwEnabled] = useState<boolean>(false);
  const [serverYt, setServerYt] = useState<boolean>(false);
  const [serverTw, setServerTw] = useState<boolean>(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const channelMap = new Map(channels.map(c => [c.id, c.name]));


  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!guildId) return;
      setLoading(true);
      setError(null);
      try {
        const [res, yt, tw, channelData] = await Promise.all([
          notifierApi.list(guildId),
          notifierApi.getPlatformEnabled(guildId, 'youtube').catch(() => ({ enabled: false })),
          notifierApi.getPlatformEnabled(guildId, 'twitch').catch(() => ({ enabled: false })),
          serversApi.getChannels(guildId),
        ]);

        if (!mounted) return;

        setChannels(channelData.channels || []);
        if (!mounted) return;
        let list = res.subscriptions || [];
        // Helper: detect when a value is likely just a raw platform id and not a human name
        const isLikelyId = (platform: 'youtube' | 'twitch', value?: string) => {
          if (!value) return true;
          const v = String(value).trim();
          if (platform === 'youtube') {
            // YouTube channel ids usually start with UC and are long
            return /^UC[0-9A-Za-z_-]{16,}$/.test(v);
          }
          if (platform === 'twitch') {
            // Twitch user ids can be numeric or UUID-like; names are typically short lowercase words
            // If contains only hex/numeric and longer than 12 chars, treat as id
            return /^[0-9a-f]{13,}$/i.test(v);
          }
          return false;
        };

        // Resolve human‑readable names for display when missing or likely an id
        const toResolve = list
          .filter(s => !s.content_name || isLikelyId(s.platform, s.content_name))
          .slice(0, 25);
        if (toResolve.length > 0) {
          await Promise.all(
            toResolve.map(async s => {
              try {
                const r = await notifierApi.resolveContentName(guildId, s.platform, s.content_id);
                const name = (r?.name ?? '').trim();
                if (name) s.content_name = name;
              } catch {
                // ignore resolution errors
              }
            }),
          );
          list = list.map(x => ({ ...x }));
        }
        const yC = list.filter(s => s.platform === 'youtube').length;
        const tC = list.filter(s => s.platform === 'twitch').length;
        setSubs(list);
        // Platforms cannot be enabled if there are no subscriptions for that platform
        setYtEnabled(Boolean(yt.enabled) && yC > 0);
        setTwEnabled(Boolean(tw.enabled) && tC > 0);
        setServerYt(Boolean(yt.enabled));
        setServerTw(Boolean(tw.enabled));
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

  const togglePlatform = (platform: 'youtube' | 'twitch') => {
    if (!guildId) return;
    if ((platform === 'youtube' && yCount === 0) || (platform === 'twitch' && tCount === 0)) return;
    if (platform === 'youtube') setYtEnabled(v => !v);
    else setTwEnabled(v => !v);
    setDirty(true);
  };

  const handleSave = async () => {
    if (!guildId) return;
    setSaving(true);
    try {
      // Only persist if changed; also prevent enabling when count is zero
      const finalY = yCount > 0 ? ytEnabled : false;
      const finalT = tCount > 0 ? twEnabled : false;
      if (finalY !== serverYt) {
        await notifierApi.setPlatformEnabled(guildId, 'youtube', finalY);
        setServerYt(finalY);
      }
      if (finalT !== serverTw) {
        await notifierApi.setPlatformEnabled(guildId, 'twitch', finalT);
        setServerTw(finalT);
      }
      setDirty(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // Revert to server snapshot (coerce by counts for visual consistency)
    setYtEnabled(serverYt && yCount > 0);
    setTwEnabled(serverTw && tCount > 0);
    setDirty(false);
  };

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="YouTube & Twitch Notifier"
        description="Benachrichtigungen für neue Videos/Streams – Überblick über alle Abos."
        backTo={`/servers/${guildId}/modules`}
        backLabel="Modulübersicht"
      />

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-[#2a2f45] bg-[#131625]">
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
            <StatCard label="YouTube" value={yCount} icon={<Video className="h-5 w-5" />} trend={yCount > 0 ? 'active' : 'neutral'} />
            <StatCard label="Twitch" value={tCount} icon={<Tv className="h-5 w-5" />} trend={tCount > 0 ? 'active' : 'neutral'} />
            <StatCard label="Gesamt" value={total} icon={<Bell className="h-5 w-5" />} trend={total > 0 ? 'active' : 'neutral'} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
            <div className="space-y-4 min-w-0">
              <SettingsCard header={<div className="flex items-center gap-2"><Settings className="h-5 w-5 text-astra-accent" /><span className="font-medium text-[#dbe3ff]">Plattformen</span></div>}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between rounded-xl border border-[#2a2d4a] bg-[#0f111d] p-4">
                    <div className="flex items-center gap-2.5">
                      <Video className="h-4 w-4 text-red-400" />
                      <span className="text-[0.9rem] text-white font-medium">YouTube</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {yCount === 0 && (
                        <span className="text-[0.78rem] text-[#8b8fad] hidden sm:inline">Erst ein Abo hinzufügen</span>
                      )}
                      <StyledSwitch
                        checked={ytEnabled && yCount > 0}
                        onChange={() => togglePlatform('youtube')}
                        disabled={yCount === 0}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#2a2d4a] bg-[#0f111d] p-4">
                    <div className="flex items-center gap-2.5">
                      <Tv className="h-4 w-4 text-purple-400" />
                      <span className="text-[0.9rem] text-white font-medium">Twitch</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {tCount === 0 && (
                        <span className="text-[0.78rem] text-[#8b8fad] hidden sm:inline">Erst ein Abo hinzufügen</span>
                      )}
                      <StyledSwitch
                        checked={twEnabled && tCount > 0}
                        onChange={() => togglePlatform('twitch')}
                        disabled={tCount === 0}
                      />
                    </div>
                  </div>
                </div>
              </SettingsCard>
              <SettingsCard header={<div className="flex items-center gap-2"><Bell className="h-5 w-5 text-astra-accent" /><span className="font-medium text-[#dbe3ff]">Letzte Abos</span></div>}>
                {total === 0 ? (
                  <div className="rounded-md border border-dashed border-[#2a2f45] bg-[#0f111d] p-4 text-[0.85rem] text-[#8b8fad]">Noch keine Abos vorhanden. Füge ein neues Abo hinzu.</div>
                ) : (
                  <ul className="divide-y divide-[#22263a]">
                    {subs.slice(0, 6).map((s, i) => (
                      <li key={`${s.platform}-${s.channel_id}-${s.content_id}-${i}`} className="py-3 flex items-start gap-3">
                        <div className="min-w-0">
                          <p className="text-[0.9rem] text-white font-medium truncate">{s.platform.toUpperCase()} · {s.content_name || s.content_id}</p>
                          <p className="text-[0.82rem] text-[#8b8fad]">
                            Kanal: {channelMap.get(s.channel_id) || s.discord_channel_name || s.channel_id}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </SettingsCard>

              <SettingsCard header={<div className="flex items-center gap-2"><Video className="h-5 w-5 text-astra-accent" /><span className="font-medium text-[#dbe3ff]">Status & Hinweise</span></div>}>
                <div className="space-y-3">
                  <StatusRow ok={total > 0} title="Abos vorhanden" okText="Notifier ist eingerichtet." warnText="Noch keine Abos konfiguriert." to={`/servers/${guildId}/modules/notifier/manage`} linkText="Einstellungen öffnen" />
                </div>
              </SettingsCard>
            </div>
            <div className="space-y-3">
              <NavTile to={`/servers/${guildId}/modules/notifier/manage`} title="Einstellungen" description="Abo hinzufügen/entfernen, Plattformen aktivieren." icon={<Settings className="h-5 w-5" />} />
            </div>
          </div>
          {/* Floating Save Bar for overview toggles */}
          <SettingsSaveBar dirty={dirty} saving={saving} onSave={handleSave} onCancel={handleCancel} />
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
      <div
        className={cn(
          'h-3 w-3 rounded-full shrink-0',
          ok
            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
            : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]',
        )}
      />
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
