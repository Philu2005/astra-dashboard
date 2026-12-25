import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  Check,
  CircleAlert,
  Hash,
  Loader2,
  Plus,
  Pencil,
  Radio,
  Trash2,
  Tv,
  Video,
} from 'lucide-react';
import {
  notifierApi,
  type NotifierPlatform,
  type Subscription,
  type SubscribePayload,
} from '@/services/notifier-api';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { useChannelResources } from '@/hooks/useChannelResources';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { ModuleChannelSelect } from '@/components/module-ui/ModuleChannelSelect';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledInput } from '@/components/ui/StyledInput';
import { StyledSwitch } from '@/components/ui/StyledSwitch';
import { SettingsSaveBar } from '@/components/settings/SettingsSaveBar';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { cn } from '@/lib/utils';

type PlatformState = Record<NotifierPlatform, boolean>;

const getDisplayName = (subscription: Subscription) => {
  const name = subscription.content_name?.trim();
  if (!name || name.toLowerCase() === 'absent') return subscription.content_id;
  return name;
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
      if (resolved && resolved.toLowerCase() !== 'absent') subscription.content_name = resolved;
    } catch {
      // Keep the content ID as a fallback if name resolution is unavailable.
    }
  }));

  return subscriptions.map((subscription) => ({ ...subscription }));
};

const NotifierPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [platformEnabled, setPlatformEnabled] = useState<PlatformState>({ youtube: false, twitch: false });
  const [serverPlatformEnabled, setServerPlatformEnabled] = useState<PlatformState>({ youtube: false, twitch: false });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editingTarget, setEditingTarget] = useState<Subscription | null>(null);
  const [editContentId, setEditContentId] = useState('');
  const [editDiscordChannel, setEditDiscordChannel] = useState('');
  const [editPingRoleId, setEditPingRoleId] = useState('');
  const [updating, setUpdating] = useState(false);
  const [formPlatform, setFormPlatform] = useState<NotifierPlatform>('youtube');
  const [formContentId, setFormContentId] = useState('');
  const [formDiscordChannel, setFormDiscordChannel] = useState('');
  const [formPingRoleId, setFormPingRoleId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Subscription | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [pendingSubscriptions, setPendingSubscriptions] = useState<Set<string>>(new Set());

  const activeGuildRef = useRef(guildId);
  const editFormRef = useRef<HTMLDivElement | null>(null);
  const { textChannelResources } = useChannelResources(channels, categories);
  const channelMap = useMemo(() => new Map(channels.map((channel) => [channel.id, channel.name])), [channels]);

  const loadData = useCallback(async (gid: string) => {
    setLoading(true);
    setError(null);
    try {
      const [subscriptionResponse, channelResponse, categoryResponse, youtube, twitch] = await Promise.all([
        notifierApi.list(gid),
        serversApi.getChannels(gid),
        serversApi.getCategories(gid),
        notifierApi.getPlatformEnabled(gid, 'youtube'),
        notifierApi.getPlatformEnabled(gid, 'twitch'),
      ]);
      if (activeGuildRef.current !== gid) return;

      const resolvedSubscriptions = await resolveNames(gid, subscriptionResponse.subscriptions || []);
      if (activeGuildRef.current !== gid) return;

      const nextPlatformState = { youtube: Boolean(youtube.enabled), twitch: Boolean(twitch.enabled) };
      setSubscriptions(resolvedSubscriptions);
      setChannels(channelResponse.channels || []);
      setCategories(categoryResponse.categories || []);
      setPlatformEnabled(nextPlatformState);
      setServerPlatformEnabled(nextPlatformState);
      setDirty(false);
    } catch (loadError) {
      if (activeGuildRef.current !== gid) return;
      setError(loadError instanceof Error ? loadError.message : 'Die Notifier-Einstellungen konnten nicht geladen werden.');
    } finally {
      if (activeGuildRef.current === gid) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!guildId) return;
    activeGuildRef.current = guildId;
    void loadData(guildId);
  }, [guildId, loadData]);

  // On phones the edited card can be far below the fold. Move the newly
  // opened editor into view so the tap never appears to have done nothing.
  useEffect(() => {
    if (!editingTarget || !editFormRef.current) return;
    const frame = window.requestAnimationFrame(() => {
      editFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [editingTarget]);

  const showSuccess = (message: string) => setFeedback({ type: 'success', message });
  const showError = (actionError: unknown, fallback: string) => {
    const message = actionError instanceof Error ? actionError.message : fallback;
    setFeedback({ type: 'error', message });
  };

  const handleCreate = async () => {
    if (!guildId || creating || !formContentId.trim() || !formDiscordChannel) return;
    if (formPingRoleId.trim() && !/^\d{15,22}$/.test(formPingRoleId.trim())) {
      setFeedback({ type: 'error', message: 'Bitte gib eine gültige Discord-Rollen-ID ein oder lasse das Feld leer.' });
      return;
    }
    setCreating(true);
    setFeedback(null);
    try {
      const payload: SubscribePayload = {
        platform: formPlatform,
        channel_id: formDiscordChannel,
        content_id: formContentId.trim(),
      };
      if (formPingRoleId.trim()) payload.ping_role_id = formPingRoleId.trim();
      await notifierApi.subscribe(guildId, payload);
      setShowCreate(false);
      setFormContentId('');
      setFormDiscordChannel('');
      setFormPingRoleId('');
      await loadData(guildId);
      showSuccess('Das Abonnement wurde hinzugefügt.');
    } catch (actionError) {
      showError(actionError, 'Das Abonnement konnte nicht hinzugefügt werden.');
    } finally {
      setCreating(false);
    }
  };

  const startEditing = (subscription: Subscription) => {
    setShowCreate(false);
    setEditingTarget(subscription);
    setEditContentId(subscription.content_id);
    setEditDiscordChannel(subscription.channel_id);
    setEditPingRoleId(subscription.ping_role_id || '');
    setFeedback(null);
  };

  const handleUpdate = async () => {
    if (!guildId || !editingTarget || updating || !editContentId.trim() || !editDiscordChannel) return;
    const roleId = editPingRoleId.trim();
    if (roleId && !/^\d{15,22}$/.test(roleId)) {
      setFeedback({ type: 'error', message: 'Bitte gib eine gültige Discord-Rollen-ID ein oder lasse das Feld leer.' });
      return;
    }

    setUpdating(true);
    setFeedback(null);
    try {
      await notifierApi.updateSubscription(guildId, {
        platform: editingTarget.platform,
        old_channel_id: editingTarget.channel_id,
        old_content_id: editingTarget.content_id,
        channel_id: editDiscordChannel,
        content_id: editContentId.trim(),
        ping_role_id: roleId || null,
      });
      setEditingTarget(null);
      await loadData(guildId);
      showSuccess('Das Abonnement wurde aktualisiert.');
    } catch (actionError) {
      showError(actionError, 'Das Abonnement konnte nicht bearbeitet werden.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!guildId || !deleteTarget || actionLoading) return;
    setActionLoading(true);
    try {
      await notifierApi.unsubscribe(guildId, {
        platform: deleteTarget.platform,
        channel_id: deleteTarget.channel_id,
        content_id: deleteTarget.content_id,
      });
      setDeleteTarget(null);
      await loadData(guildId);
      showSuccess('Das Abonnement wurde entfernt.');
    } catch (actionError) {
      showError(actionError, 'Das Abonnement konnte nicht entfernt werden.');
    } finally {
      setActionLoading(false);
    }
  };

  const subscriptionKey = (subscription: Subscription) => `${subscription.platform}:${subscription.channel_id}:${subscription.content_id}`;

  const handleToggleSubscription = async (subscription: Subscription) => {
    if (!guildId) return;
    const key = subscriptionKey(subscription);
    if (pendingSubscriptions.has(key)) return;
    const nextEnabled = subscription.enabled === false;
    setFeedback(null);
    setPendingSubscriptions((current) => new Set(current).add(key));
    setSubscriptions((current) => current.map((item) => (
        subscriptionKey(item) === key ? { ...item, enabled: nextEnabled } : item
    )));
    try {
      await notifierApi.setSubscriptionEnabled(guildId, {
        platform: subscription.platform,
        channel_id: subscription.channel_id,
        content_id: subscription.content_id,
        enabled: nextEnabled,
      });
      showSuccess(nextEnabled ? 'Abonnement aktiviert.' : 'Abonnement pausiert.');
    } catch (actionError) {
      setSubscriptions((current) => current.map((item) => (
          subscriptionKey(item) === key ? { ...item, enabled: !nextEnabled } : item
      )));
      showError(actionError, 'Der Status des Abonnements konnte nicht geändert werden.');
    } finally {
      setPendingSubscriptions((current) => {
        const next = new Set(current);
        next.delete(key);
        return next;
      });
    }
  };

  const handleTogglePlatform = (platform: NotifierPlatform) => {
    setFeedback(null);
    const count = subscriptions.filter((subscription) => subscription.platform === platform).length;
    if (!platformEnabled[platform] && count === 0) return;
    setPlatformEnabled((current) => ({ ...current, [platform]: !current[platform] }));
    setDirty(true);
  };

  const handleSavePlatforms = async () => {
    if (!guildId || saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      for (const platform of ['youtube', 'twitch'] as const) {
        if (platformEnabled[platform] !== serverPlatformEnabled[platform]) {
          await notifierApi.setPlatformEnabled(guildId, platform, platformEnabled[platform]);
          setServerPlatformEnabled((current) => ({ ...current, [platform]: platformEnabled[platform] }));
        }
      }
      setDirty(false);
      showSuccess('Die Plattform-Einstellungen wurden gespeichert.');
    } catch (actionError) {
      showError(actionError, 'Die Plattform-Einstellungen konnten nicht vollständig gespeichert werden.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelChanges = () => {
    setPlatformEnabled(serverPlatformEnabled);
    setDirty(false);
    setFeedback(null);
  };

  if (loading) {
    return (
        <div className="flex min-h-[280px] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#7de3ff]" />
            <span className="text-sm text-[#858ca9]">Einstellungen werden geladen …</span>
          </div>
        </div>
    );
  }

  if (error) {
    return (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-4">
          <AlertTriangle className="h-8 w-8 text-rose-400" />
          <p className="max-w-md text-center text-sm text-[#c1c7de]">{error}</p>
          <StyledButton variant="secondary" onClick={() => guildId && void loadData(guildId)}>Erneut versuchen</StyledButton>
        </div>
    );
  }

  const youtubeSubscriptions = subscriptions.filter((subscription) => subscription.platform === 'youtube');
  const twitchSubscriptions = subscriptions.filter((subscription) => subscription.platform === 'twitch');
  const activeCount = subscriptions.filter((subscription) => subscription.enabled !== false && platformEnabled[subscription.platform]).length;

  const renderSubscriptionList = (items: Subscription[], platform: NotifierPlatform) => {
    const PlatformIcon = platform === 'youtube' ? Video : Tv;
    const platformColor = platform === 'youtube' ? 'text-red-400' : 'text-purple-300';
    const platformLabel = platform === 'youtube' ? 'YouTube' : 'Twitch';

    if (items.length === 0) {
      return (
          <div className="rounded-xl border border-dashed border-[#343951] bg-[#101321] px-5 py-7 text-center">
            <PlatformIcon className={cn('mx-auto h-7 w-7 opacity-50', platformColor)} />
            <p className="mt-2 text-sm font-medium text-[#c1c7de]">Noch keine {platformLabel}-Abos</p>
            <p className="mt-1 text-xs text-[#777f9e]">Füge einen Kanal hinzu, um Benachrichtigungen zu erhalten.</p>
          </div>
      );
    }

    return (
        <div className="space-y-2.5">
          {items.map((subscription) => {
            const key = subscriptionKey(subscription);
            const enabled = subscription.enabled !== false;
            const pending = pendingSubscriptions.has(key);
            const channelName = channelMap.get(subscription.channel_id) || subscription.discord_channel_name || subscription.channel_id;
            return (
                <div key={key} className="min-w-0 rounded-xl border border-[#2a2f45] bg-[#101321] p-3 transition hover:border-[#3a4060] sm:p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 w-full flex-1 items-start gap-3">
                      <div className={cn('mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', platform === 'youtube' ? 'border-red-500/20 bg-red-500/10' : 'border-purple-500/20 bg-purple-500/10')}>
                        <PlatformIcon className={cn('h-5 w-5', platformColor)} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">{getDisplayName(subscription)}</p>
                        {subscription.content_name?.trim() && subscription.content_name.trim() !== subscription.content_id && (
                            <p className="mt-0.5 truncate font-mono text-[11px] text-[#777f9e]" title={subscription.content_id}>
                              {subscription.content_id}
                            </p>
                        )}
                        <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-[#858ca9]">
                          <Hash className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{channelName}</span>
                        </p>
                        {subscription.ping_role_id && (
                            <p className="mt-1 text-[11px] text-[#777f9e]">Ping-Rolle hinterlegt</p>
                        )}
                      </div>
                    </div>
                    <div className="flex w-full min-w-0 flex-col gap-3 border-t border-[#242940] pt-3 sm:w-auto sm:flex-row sm:items-center sm:justify-end sm:gap-4 sm:border-0 sm:pt-0">
                      <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-start">
                    <span className={cn('text-xs font-medium', enabled ? 'text-emerald-300' : 'text-[#858ca9]')}>
                      {enabled ? 'Abo aktiv' : 'Pausiert'}
                    </span>
                        <div className="relative">
                          <StyledSwitch checked={enabled} onChange={() => void handleToggleSubscription(subscription)} disabled={pending} />
                          {pending && <Loader2 className="absolute -right-5 top-1 h-3.5 w-3.5 animate-spin text-[#7de3ff]" />}
                        </div>
                      </div>
                      <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-center">
                        <StyledButton
                            size="sm"
                            variant="secondary"
                            onClick={() => startEditing(subscription)}
                            disabled={pending || updating}
                            leftIcon={<Pencil className="h-3.5 w-3.5" />}
                        >
                          Bearbeiten
                        </StyledButton>
                        <StyledButton
                            size="sm"
                            variant="danger"
                            onClick={() => setDeleteTarget(subscription)}
                            disabled={pending}
                            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                        >
                          Entfernen
                        </StyledButton>
                      </div>
                    </div>
                  </div>
                </div>
            );
          })}
        </div>
    );
  };

  return (
      <div className="space-y-5 pb-10">
        <SettingsPageHeader
            heading="Notifier-Einstellungen"
            description="Verwalte deine YouTube- und Twitch-Abos, ihre Zielkanäle und den Benachrichtigungsstatus."
            backTo={`/servers/${guildId}/modules/notifier`}
            backLabel="Übersicht"
            actions={(
                <StyledButton onClick={() => { setEditingTarget(null); setShowCreate((current) => !current); }} leftIcon={<Plus className="h-4 w-4" />}>
                  Abo hinzufügen
                </StyledButton>
            )}
        />

        {feedback && (
            <div className={cn('flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm', feedback.type === 'success' ? 'border-emerald-500/25 bg-emerald-500/5 text-emerald-200' : 'border-rose-500/25 bg-rose-500/5 text-rose-200')}>
              {feedback.type === 'success' ? <Check className="mt-0.5 h-4 w-4 shrink-0" /> : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />}
              <span>{feedback.message}</span>
            </div>
        )}

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <SummaryCard label="Abonnements" value={subscriptions.length} icon={<Bell className="h-5 w-5" />} />
          <SummaryCard label="Aktuell aktiv" value={activeCount} icon={<Radio className="h-5 w-5" />} tone="success" />
          <SummaryCard label="Pausiert" value={subscriptions.length - activeCount} icon={<CircleAlert className="h-5 w-5" />} tone="warning" />
        </section>

        {showCreate && (
            <SettingsCard header={<div className="flex items-center gap-2"><Plus className="h-5 w-5 text-[#7de3ff]" /><h3 className="font-semibold text-[#dbe3ff]">Neues Abonnement</h3></div>}>
              <div className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#c1c7de]">Plattform auswählen</label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <PlatformChoice platform="youtube" selected={formPlatform === 'youtube'} onClick={() => setFormPlatform('youtube')} />
                    <PlatformChoice platform="twitch" selected={formPlatform === 'twitch'} onClick={() => setFormPlatform('twitch')} />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#c1c7de]">{formPlatform === 'youtube' ? 'YouTube-Kanal' : 'Twitch-Benutzername'}</label>
                    <StyledInput
                        value={formContentId}
                        onChange={(event) => setFormContentId(event.target.value)}
                        placeholder={formPlatform === 'youtube' ? 'Kanal-ID oder YouTube-URL' : 'z. B. twitchusername'}
                    />
                    <p className="mt-1.5 text-xs text-[#777f9e]">{formPlatform === 'youtube' ? 'Du kannst eine Kanal-ID oder einen Link zum Kanal einfügen.' : 'Gib den Twitch-Kanalnamen ein.'}</p>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#c1c7de]">Discord-Zielkanal</label>
                    <ModuleChannelSelect
                        items={textChannelResources}
                        value={formDiscordChannel}
                        onChange={setFormDiscordChannel}
                        placeholder="Textkanal auswählen …"
                    />
                    <p className="mt-1.5 text-xs text-[#777f9e]">Dort sendet Astra die neuen Video- oder Stream-Meldungen.</p>
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#c1c7de]">Ping-Rolle <span className="font-normal text-[#777f9e]">(optional)</span></label>
                  <StyledInput
                      value={formPingRoleId}
                      onChange={(event) => setFormPingRoleId(event.target.value)}
                      placeholder="Discord-Rollen-ID"
                  />
                  <p className="mt-1.5 text-xs text-[#777f9e]">Wenn angegeben, wird diese Rolle bei einer Benachrichtigung erwähnt. Leer lassen, wenn niemand angepingt werden soll.</p>
                </div>
                <div className="flex flex-col-reverse gap-2 border-t border-[#242940] pt-4 sm:flex-row sm:justify-end">
                  <StyledButton variant="secondary" onClick={() => setShowCreate(false)} disabled={creating}>Abbrechen</StyledButton>
                  <StyledButton
                      onClick={() => void handleCreate()}
                      disabled={creating || !formContentId.trim() || !formDiscordChannel}
                      leftIcon={creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  >
                    {creating ? 'Wird hinzugefügt …' : 'Abonnement hinzufügen'}
                  </StyledButton>
                </div>
              </div>
            </SettingsCard>
        )}

        {editingTarget && (
            <div ref={editFormRef} className="scroll-mt-24">
              <SettingsCard header={<div className="flex items-center gap-2"><Pencil className="h-5 w-5 text-[#7de3ff]" /><h3 className="font-semibold text-[#dbe3ff]">Abonnement bearbeiten</h3></div>}>
                <div className="space-y-5">
                  <div className="flex items-center gap-2 rounded-lg border border-[#2a2f45] bg-[#101321] px-3 py-2.5">
                    {editingTarget.platform === 'youtube'
                        ? <Video className="h-4 w-4 text-red-400" />
                        : <Tv className="h-4 w-4 text-purple-300" />}
                    <span className="text-sm font-medium text-white">{editingTarget.platform === 'youtube' ? 'YouTube' : 'Twitch'}</span>
                    <span className="text-xs text-[#777f9e]">Plattform kann beim Bearbeiten nicht gewechselt werden.</span>
                  </div>
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-[#c1c7de]">{editingTarget.platform === 'youtube' ? 'YouTube-Kanal' : 'Twitch-Benutzername'}</label>
                      <StyledInput
                          value={editContentId}
                          onChange={(event) => setEditContentId(event.target.value)}
                          placeholder={editingTarget.platform === 'youtube' ? 'Kanal-ID oder YouTube-URL' : 'Twitch-Benutzername'}
                      />
                      <p className="mt-1.5 text-xs text-[#777f9e]">Ändere den überwachten Kanal oder lasse den bisherigen Wert bestehen.</p>
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-[#c1c7de]">Discord-Zielkanal</label>
                      <ModuleChannelSelect
                          items={textChannelResources}
                          value={editDiscordChannel}
                          onChange={setEditDiscordChannel}
                          placeholder="Textkanal auswählen …"
                      />
                      <p className="mt-1.5 text-xs text-[#777f9e]">Hier werden neue Video- oder Stream-Meldungen veröffentlicht.</p>
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#c1c7de]">Ping-Rolle <span className="font-normal text-[#777f9e]">(optional)</span></label>
                    <StyledInput
                        value={editPingRoleId}
                        onChange={(event) => setEditPingRoleId(event.target.value)}
                        placeholder="Discord-Rollen-ID"
                    />
                    <p className="mt-1.5 text-xs text-[#777f9e]">Leer lassen, um die bisherige Ping-Rolle zu entfernen.</p>
                  </div>
                  <div className="flex flex-col-reverse gap-2 border-t border-[#242940] pt-4 sm:flex-row sm:justify-end">
                    <StyledButton variant="secondary" onClick={() => setEditingTarget(null)} disabled={updating}>Abbrechen</StyledButton>
                    <StyledButton
                        onClick={() => void handleUpdate()}
                        disabled={updating || !editContentId.trim() || !editDiscordChannel}
                        leftIcon={updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    >
                      {updating ? 'Wird gespeichert …' : 'Änderungen speichern'}
                    </StyledButton>
                  </div>
                </div>
              </SettingsCard>
            </div>
        )}

        <SettingsCard header={<div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><Video className="h-5 w-5 text-red-400" /><h3 className="font-semibold text-[#dbe3ff]">YouTube</h3><span className="rounded-full bg-[#20243a] px-2 py-0.5 text-xs text-[#aeb4cc]">{youtubeSubscriptions.length}</span></div><div className="flex items-center gap-2"><span className={cn('hidden text-xs sm:inline', platformEnabled.youtube ? 'text-emerald-300' : 'text-[#858ca9]')}>{platformEnabled.youtube ? 'Plattform aktiv' : 'Plattform pausiert'}</span><StyledSwitch checked={platformEnabled.youtube} onChange={() => handleTogglePlatform('youtube')} disabled={youtubeSubscriptions.length === 0} /></div></div>}>
          {renderSubscriptionList(youtubeSubscriptions, 'youtube')}
        </SettingsCard>

        <SettingsCard header={<div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><Tv className="h-5 w-5 text-purple-300" /><h3 className="font-semibold text-[#dbe3ff]">Twitch</h3><span className="rounded-full bg-[#20243a] px-2 py-0.5 text-xs text-[#aeb4cc]">{twitchSubscriptions.length}</span></div><div className="flex items-center gap-2"><span className={cn('hidden text-xs sm:inline', platformEnabled.twitch ? 'text-emerald-300' : 'text-[#858ca9]')}>{platformEnabled.twitch ? 'Plattform aktiv' : 'Plattform pausiert'}</span><StyledSwitch checked={platformEnabled.twitch} onChange={() => handleTogglePlatform('twitch')} disabled={twitchSubscriptions.length === 0} /></div></div>}>
          {renderSubscriptionList(twitchSubscriptions, 'twitch')}
        </SettingsCard>

        <div className="rounded-xl border border-[#2a2f45] bg-[#111421] px-4 py-3 text-xs leading-relaxed text-[#858ca9]">
          <span className="font-semibold text-[#c1c7de]">Wichtig:</span> Der Plattform-Schalter pausiert alle Abos dieser Plattform. Ein einzelner Abo-Schalter pausiert dagegen nur diesen einen Kanal. Individuell pausierte Abos bleiben auch dann pausiert, wenn du die Plattform wieder aktivierst.
        </div>

        <AstraConfirmDialog
            open={Boolean(deleteTarget)}
            title="Abonnement entfernen"
            description={`Möchtest du „${deleteTarget ? getDisplayName(deleteTarget) : ''}“ wirklich aus dem Notifier entfernen?`}
            confirmLabel="Endgültig entfernen"
            cancelLabel="Abbrechen"
            loading={actionLoading}
            onConfirm={() => void handleDelete()}
            onCancel={() => !actionLoading && setDeleteTarget(null)}
        />

        <SettingsSaveBar
            dirty={dirty}
            saving={saving}
            onSave={() => void handleSavePlatforms()}
            onCancel={handleCancelChanges}
        />
      </div>
  );
};

function SummaryCard({ label, value, icon, tone = 'default' }: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone?: 'default' | 'success' | 'warning';
}) {
  return (
      <div className="flex items-center gap-3 rounded-2xl border border-[#2a2f45] bg-[#141728] p-4">
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', tone === 'success' ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300' : tone === 'warning' ? 'border-amber-500/20 bg-amber-500/10 text-amber-300' : 'border-[#343951] bg-[#1c2035] text-[#7de3ff]')}>
          {icon}
        </div>
        <div>
          <p className="text-xl font-semibold tabular-nums text-white">{value}</p>
          <p className="text-xs text-[#858ca9]">{label}</p>
        </div>
      </div>
  );
}

function PlatformChoice({ platform, selected, onClick }: { platform: NotifierPlatform; selected: boolean; onClick: () => void }) {
  const isYouTube = platform === 'youtube';
  const Icon = isYouTube ? Video : Tv;
  const label = isYouTube ? 'YouTube' : 'Twitch';
  return (
      <button
          type="button"
          onClick={onClick}
          className={cn(
              'flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition',
              selected
                  ? isYouTube ? 'border-red-500/40 bg-red-500/10' : 'border-purple-500/40 bg-purple-500/10'
                  : 'border-[#2a2f45] bg-[#101321] hover:border-[#424967]',
          )}
      >
        <Icon className={cn('h-5 w-5', isYouTube ? 'text-red-400' : 'text-purple-300')} />
        <span className={cn('flex-1 text-sm font-medium', selected ? 'text-white' : 'text-[#aeb4cc]')}>{label}</span>
        {selected && <Check className="h-4 w-4 text-[#7de3ff]" />}
      </button>
  );
}

export default NotifierPage;

