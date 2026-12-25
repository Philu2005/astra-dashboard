import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bell,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Settings2,
  Tv,
  Video,
} from 'lucide-react';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { notifierApi, type Subscription, type NotifierPlatform } from '@/services/notifier-api';
import { serversApi, type GuildChannel } from '@/services/servers-api';
import { cn } from '@/lib/utils';

type PlatformState = Record<NotifierPlatform, boolean>;

const SETTINGS_PATH = (guildId: string) => `/servers/${guildId}/modules/notifier/manage`;

const getDisplayName = (subscription: Subscription) => {
  const name = subscription.content_name?.trim();
  return name || subscription.content_id;
};

const resolveNames = async (guildId: string, subscriptions: Subscription[]) => {
  const candidates = subscriptions.filter((subscription) => {
    const name = subscription.content_name?.trim();
    // Always resolve YouTube IDs through the GET endpoint so the current
    // channel title is available even when the list response has no name.
    return subscription.platform === 'youtube' || !name;
  });

  await Promise.all(candidates.map(async (subscription) => {
    try {
      const result = await notifierApi.resolveContentName(guildId, subscription.platform, subscription.content_id);
      const resolved = result?.name?.trim();
      if (resolved) subscription.content_name = resolved;
    } catch {
      // A name lookup is optional; the content ID is a reliable fallback.
    }
  }));

  return subscriptions.map((subscription) => ({ ...subscription }));
};

const NotifierOverviewPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [platformEnabled, setPlatformEnabled] = useState<PlatformState>({ youtube: false, twitch: false });

  const loadData = useCallback(async () => {
    if (!guildId) return;
    setLoading(true);
    setError(null);
    try {
      const [subscriptionResponse, youtube, twitch, channelResponse] = await Promise.all([
        notifierApi.list(guildId),
        notifierApi.getPlatformEnabled(guildId, 'youtube'),
        notifierApi.getPlatformEnabled(guildId, 'twitch'),
        serversApi.getChannels(guildId),
      ]);

      const resolvedSubscriptions = await resolveNames(guildId, subscriptionResponse.subscriptions || []);
      setSubscriptions(resolvedSubscriptions);
      setChannels(channelResponse.channels || []);
      setPlatformEnabled({ youtube: Boolean(youtube.enabled), twitch: Boolean(twitch.enabled) });
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Die Notifier-Übersicht konnte nicht geladen werden.');
    } finally {
      setLoading(false);
    }
  }, [guildId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const channelMap = useMemo(() => new Map(channels.map((channel) => [channel.id, channel.name])), [channels]);
  const youtubeSubscriptions = subscriptions.filter((subscription) => subscription.platform === 'youtube');
  const twitchSubscriptions = subscriptions.filter((subscription) => subscription.platform === 'twitch');
  const activeSubscriptions = subscriptions.filter((subscription) => (
      subscription.enabled !== false && platformEnabled[subscription.platform]
  ));
  const pausedSubscriptions = subscriptions.length - activeSubscriptions.length;
  const platformCount = (platform: NotifierPlatform) => subscriptions.filter((subscription) => subscription.platform === platform).length;

  return (
      <div className="space-y-5 pb-10">
        <SettingsPageHeader
            heading="YouTube & Twitch Notifier"
            description="Behalte deine Benachrichtigungen im Blick und verwalte deine Kanal-Abonnements an einem Ort."
            backTo={`/servers/${guildId}/modules`}
            backLabel="Modulübersicht"
            actions={(
                <Link to={SETTINGS_PATH(guildId || '')} className="inline-flex items-center gap-2 rounded-xl bg-[#4b46c8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5a55d8]">
                  <Settings2 className="h-4 w-4" /> Einstellungen
                </Link>
            )}
        />

        {loading ? (
            <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-[#2a2f45] bg-[#131625]">
              <div className="flex flex-col items-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#4b46c8] border-t-transparent" />
                <span className="text-sm text-[#8b8fad]">Notifier-Daten werden geladen …</span>
              </div>
            </div>
        ) : error ? (
            <SettingsCard>
              <div className="flex flex-col items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-500/5 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                  <div>
                    <p className="font-medium text-white">Übersicht konnte nicht geladen werden</p>
                    <p className="mt-1 text-sm text-[#aeb4cc]">{error}</p>
                  </div>
                </div>
                <StyledButton variant="secondary" onClick={() => void loadData()}>Erneut versuchen</StyledButton>
              </div>
            </SettingsCard>
        ) : (
            <>
              <section className="relative overflow-hidden rounded-2xl border border-[#303452] bg-gradient-to-br from-[#191d36] via-[#15182b] to-[#111421] p-5 sm:p-6">
                <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#4b46c8]/20 blur-3xl" />
                <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="max-w-2xl">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#7de3ff]/20 bg-[#7de3ff]/5 px-3 py-1 text-xs font-medium text-[#7de3ff]">
                      <Activity className="h-3.5 w-3.5" /> NOTIFIER STATUS
                    </div>
                    <h2 className="text-xl font-semibold text-white sm:text-2xl">Deine Benachrichtigungen auf einen Blick</h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#aeb4cc]">
                      {subscriptions.length === 0
                          ? 'Richte dein erstes Abo ein, damit Astra neue Videos und Streams in deinen Discord-Server melden kann.'
                          : `${activeSubscriptions.length} von ${subscriptions.length} Abonnements können aktuell Benachrichtigungen senden.`}
                    </p>
                  </div>
                  <Link
                      to={SETTINGS_PATH(guildId || '')}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#4b46c8] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5a55d8]"
                  >
                    Abonnements verwalten <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </section>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard label="Abonnements gesamt" value={subscriptions.length} icon={<Bell className="h-5 w-5" />} detail="Alle eingerichteten Kanäle" />
                <MetricCard label="Aktiv" value={activeSubscriptions.length} icon={<CheckCircle2 className="h-5 w-5" />} detail="Können Benachrichtigungen senden" tone="success" />
                <MetricCard label="Pausiert" value={pausedSubscriptions} icon={<Clock3 className="h-5 w-5" />} detail="Global oder einzeln deaktiviert" tone={pausedSubscriptions > 0 ? 'warning' : 'default'} />
                <MetricCard label="Plattformen" value={`${Number(platformEnabled.youtube) + Number(platformEnabled.twitch)} / 2`} icon={<Activity className="h-5 w-5" />} detail="Global aktivierte Plattformen" />
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.85fr)]">
                <div className="space-y-4">
                  <SettingsCard header={<div className="flex items-center gap-2"><Activity className="h-5 w-5 text-[#7de3ff]" /><span className="font-semibold text-[#dbe3ff]">Plattformstatus</span></div>}>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <PlatformStatusCard
                          platform="youtube"
                          count={youtubeSubscriptions.length}
                          enabled={platformEnabled.youtube}
                          activeCount={youtubeSubscriptions.filter((subscription) => subscription.enabled !== false && platformEnabled.youtube).length}
                      />
                      <PlatformStatusCard
                          platform="twitch"
                          count={twitchSubscriptions.length}
                          enabled={platformEnabled.twitch}
                          activeCount={twitchSubscriptions.filter((subscription) => subscription.enabled !== false && platformEnabled.twitch).length}
                      />
                    </div>
                    <p className="mt-4 text-xs leading-relaxed text-[#777f9e]">
                      Der Plattformstatus ist der globale Schalter. Einzelne Abonnements können zusätzlich separat pausiert werden.
                    </p>
                  </SettingsCard>

                  <SettingsCard header={<div className="flex items-center gap-2"><Bell className="h-5 w-5 text-[#7de3ff]" /><span className="font-semibold text-[#dbe3ff]">Deine Abonnements</span><span className="ml-auto rounded-full bg-[#20243a] px-2.5 py-1 text-xs text-[#aeb4cc]">{subscriptions.length}</span></div>}>
                    {subscriptions.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#343951] bg-[#101321] px-5 py-8 text-center">
                          <Bell className="mx-auto h-8 w-8 text-[#626b8d]" />
                          <p className="mt-3 font-medium text-white">Noch keine Abonnements</p>
                          <p className="mt-1 text-sm text-[#8b8fad]">Füge einen YouTube- oder Twitch-Kanal hinzu, um loszulegen.</p>
                          <Link to={SETTINGS_PATH(guildId || '')} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#7de3ff] hover:text-white">
                            Erstes Abo hinzufügen <ArrowRight className="h-4 w-4" />
                          </Link>
                        </div>
                    ) : (
                        <div className="divide-y divide-[#242940]">
                          {subscriptions.slice(0, 8).map((subscription) => {
                            const individuallyEnabled = subscription.enabled !== false;
                            const active = individuallyEnabled && platformEnabled[subscription.platform];
                            const PlatformIcon = subscription.platform === 'youtube' ? Video : Tv;
                            const destination = channelMap.get(subscription.channel_id) || subscription.discord_channel_name || `#${subscription.channel_id}`;
                            return (
                                <div key={`${subscription.platform}-${subscription.channel_id}-${subscription.content_id}`} className="flex items-center gap-3 py-3.5 first:pt-1 last:pb-1">
                                  <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', subscription.platform === 'youtube' ? 'border-red-500/20 bg-red-500/10 text-red-400' : 'border-purple-500/20 bg-purple-500/10 text-purple-300')}>
                                    <PlatformIcon className="h-5 w-5" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-white">{getDisplayName(subscription)}</p>
                                    {subscription.content_name?.trim() && subscription.content_name.trim() !== subscription.content_id && (
                                        <p className="mt-0.5 truncate font-mono text-[11px] text-[#777f9e]" title={subscription.content_id}>
                                          {subscription.content_id}
                                        </p>
                                    )}
                                    <p className="mt-0.5 truncate text-xs text-[#858ca9]">{subscription.platform === 'youtube' ? 'YouTube' : 'Twitch'} · Ziel: {destination}</p>
                                  </div>
                                  <span className={cn('shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium', active ? 'bg-emerald-500/10 text-emerald-300' : 'bg-amber-500/10 text-amber-300')}>
                            {active ? 'Aktiv' : 'Pausiert'}
                          </span>
                                </div>
                            );
                          })}
                        </div>
                    )}
                    {subscriptions.length > 8 && (
                        <Link to={SETTINGS_PATH(guildId || '')} className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-[#2a2f45] py-2.5 text-sm font-medium text-[#aeb4cc] transition hover:border-[#4b46c8] hover:text-white">
                          Alle {subscriptions.length} Abonnements anzeigen <ArrowRight className="h-4 w-4" />
                        </Link>
                    )}
                  </SettingsCard>
                </div>

                <div className="space-y-4">
                  <SettingsCard header={<div className="flex items-center gap-2"><Settings2 className="h-5 w-5 text-[#7de3ff]" /><span className="font-semibold text-[#dbe3ff]">Konfiguration</span></div>}>
                    <div className="space-y-3">
                      <QuickAction title="Abonnements verwalten" description="Kanäle hinzufügen, pausieren oder entfernen." to={SETTINGS_PATH(guildId || '')} />
                      <QuickAction title="Benachrichtigungskanäle" description="Lege fest, in welchen Discord-Kanälen Meldungen erscheinen." to={SETTINGS_PATH(guildId || '')} />
                    </div>
                  </SettingsCard>
                  <SettingsCard header={<div className="flex items-center gap-2"><CircleAlert className="h-5 w-5 text-[#7de3ff]" /><span className="font-semibold text-[#dbe3ff]">Einrichtung</span></div>}>
                    <SetupCheck label="Mindestens ein Abo angelegt" ok={subscriptions.length > 0} />
                    <SetupCheck label="YouTube aktiviert" ok={platformEnabled.youtube && youtubeSubscriptions.some((subscription) => subscription.enabled !== false)} />
                    <SetupCheck label="Twitch aktiviert" ok={platformEnabled.twitch && twitchSubscriptions.some((subscription) => subscription.enabled !== false)} />
                    <p className="mt-3 text-xs leading-relaxed text-[#777f9e]">Ein grüner Status bedeutet, dass mindestens ein Abo dieser Plattform aktiv ist und die Plattform global eingeschaltet ist.</p>
                  </SettingsCard>
                </div>
              </div>
            </>
        )}
      </div>
  );
};

function MetricCard({ label, value, icon, detail, tone = 'default' }: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  detail: string;
  tone?: 'default' | 'success' | 'warning';
}) {
  return (
      <div className="rounded-2xl border border-[#2a2f45] bg-[#141728] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-wide text-[#858ca9]">{label}</p>
          <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl border', tone === 'success' ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300' : tone === 'warning' ? 'border-amber-500/20 bg-amber-500/10 text-amber-300' : 'border-[#343951] bg-[#1c2035] text-[#7de3ff]')}>
            {icon}
          </div>
        </div>
        <p className="mt-3 text-2xl font-semibold tabular-nums text-white">{value}</p>
        <p className="mt-1 text-xs text-[#777f9e]">{detail}</p>
      </div>
  );
}

function PlatformStatusCard({ platform, count, enabled, activeCount }: {
  platform: NotifierPlatform;
  count: number;
  enabled: boolean;
  activeCount: number;
}) {
  const isYouTube = platform === 'youtube';
  const Icon = isYouTube ? Video : Tv;
  const title = isYouTube ? 'YouTube' : 'Twitch';
  const active = enabled && activeCount > 0;
  return (
      <div className="rounded-xl border border-[#2a2f45] bg-[#101321] p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Icon className={cn('h-5 w-5', isYouTube ? 'text-red-400' : 'text-purple-300')} />
            <span className="font-medium text-white">{title}</span>
          </div>
          <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-medium', enabled ? 'bg-emerald-500/10 text-emerald-300' : 'bg-[#252a40] text-[#9ba2bd]')}>
          {enabled ? 'Global aktiv' : 'Global pausiert'}
        </span>
        </div>
        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="text-2xl font-semibold tabular-nums text-white">{count}</p>
            <p className="text-xs text-[#858ca9]">Abonnements</p>
          </div>
          <p className="text-xs text-[#858ca9]">{activeCount} aktuell aktiv</p>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#252a40]">
          <div className={cn('h-full rounded-full transition-all', active ? 'bg-emerald-400' : 'bg-[#59617e]')} style={{ width: count > 0 ? `${(activeCount / count) * 100}%` : '0%' }} />
        </div>
      </div>
  );
}

function QuickAction({ title, description, to }: { title: string; description: string; to: string }) {
  return (
      <Link to={to} className="group flex items-center gap-3 rounded-xl border border-[#2a2f45] bg-[#101321] p-3.5 transition hover:border-[#4b46c8]/60 hover:bg-[#171a2d]">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-white transition group-hover:text-[#7de3ff]">{title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#858ca9]">{description}</p>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-[#777f9e] transition group-hover:translate-x-0.5 group-hover:text-[#7de3ff]" />
      </Link>
  );
}

function SetupCheck({ label, ok }: { label: string; ok: boolean }) {
  return (
      <div className="flex items-center gap-2.5 py-2">
        {ok ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" /> : <CircleAlert className="h-4 w-4 shrink-0 text-amber-400" />}
        <span className={cn('text-sm', ok ? 'text-[#cbd3e8]' : 'text-[#858ca9]')}>{label}</span>
      </div>
  );
}

export default NotifierOverviewPage;
