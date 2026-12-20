import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, Plus, Trash2, Video, Tv, Hash } from 'lucide-react';
import { notifierApi, NotifierApiError, type Subscription, type SubscribePayload } from '@/services/notifier-api';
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

type Platform = 'youtube' | 'twitch';

const NotifierPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Platform enabled states
  const [ytEnabled, setYtEnabled] = useState(false);
  const [twEnabled, setTwEnabled] = useState(false);
  const [togglingPlatform, setTogglingPlatform] = useState<Platform | null>(null);

  // Save bar state
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverYt, setServerYt] = useState<boolean>(false);
  const [serverTw, setServerTw] = useState<boolean>(false);

  // Create form
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formPlatform, setFormPlatform] = useState<Platform>('youtube');
  const [formContentId, setFormContentId] = useState('');
  const [formDiscordChannel, setFormDiscordChannel] = useState('');
  const [formPingRoleId, setFormPingRoleId] = useState('');

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<Subscription | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const activeGuildRef = useRef(guildId);
  const { textChannelResources } = useChannelResources(channels, categories);
  const channelMap = new Map(channels.map(c => [c.id, c.name]));

  const loadData = async (gid: string) => {
    setLoading(true);
    setError(null);
    try {
      const [sData, chData, catData] = await Promise.all([
        notifierApi.list(gid),
        serversApi.getChannels(gid),
        serversApi.getCategories(gid),
      ]);
      if (activeGuildRef.current !== gid) return;
      let subs = sData.subscriptions || [];
      // Try to resolve human-readable names when missing or likely still an id
      const isLikelyId = (platform: Platform, value?: string) => {
        if (!value) return true;
        const v = String(value).trim();
        if (platform === 'youtube') return /^UC[0-9A-Za-z_-]{16,}$/.test(v);
        // Twitch ids: long hex/numeric tokens
        return /^[0-9a-f]{13,}$/i.test(v);
      };
      const toResolve = subs.filter(s => !s.content_name || isLikelyId(s.platform, s.content_name)).slice(0, 25); // cap to avoid flooding
      if (toResolve.length > 0) {
        await Promise.all(
          toResolve.map(async s => {
            try {
              const r = await notifierApi.resolveContentName(gid, s.platform, s.content_id);
              const name = (r?.name ?? '').trim();
              if (name) s.content_name = name;
            } catch {
              // ignore resolution failures; keep ID fallback
            }
          }),
        );
        // ensure new array reference for React state update
        subs = subs.map(x => ({ ...x }));
      }
      setSubscriptions(subs);
      setChannels(chData.channels);
      setCategories(catData.categories);
    } catch (err) {
      if (activeGuildRef.current !== gid) return;
      const msg = err instanceof NotifierApiError ? err.message : 'Benachrichtigungen konnten nicht geladen werden.';
      setError(msg);
    } finally {
      if (activeGuildRef.current === gid) setLoading(false);
    }
  };

  useEffect(() => {
    if (!guildId) return;
    activeGuildRef.current = guildId;
    loadData(guildId);
    // Load initial platform enabled states
    (async () => {
      try {
        const [yt, tw] = await Promise.all([
          notifierApi.getPlatformEnabled(guildId, 'youtube'),
          notifierApi.getPlatformEnabled(guildId, 'twitch'),
        ]);
        setYtEnabled(!!yt.enabled);
        setTwEnabled(!!tw.enabled);
        setServerYt(!!yt.enabled);
        setServerTw(!!tw.enabled);
      } catch {
        // Keep defaults (false) if endpoint not available
      }
    })();
  }, [guildId]);

  const handleCreate = async () => {
    if (!guildId || creating || !formContentId.trim() || !formDiscordChannel) return;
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
      setFeedback({ type: 'success', message: 'Abonnement hinzugef\u00fcgt.' });
    } catch (err) {
      const msg = err instanceof NotifierApiError ? err.message : 'Fehler beim Hinzuf\u00fcgen.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!guildId || !deleteTarget) return;
    setActionLoading(true);
    try {
      await notifierApi.unsubscribe(guildId, {
        platform: deleteTarget.platform,
        channel_id: deleteTarget.channel_id,
        content_id: deleteTarget.content_id,
      });
      setDeleteTarget(null);
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Abonnement entfernt.' });
    } catch (err) {
      const msg = err instanceof NotifierApiError ? err.message : 'Fehler beim Entfernen.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setActionLoading(false);
    }
  };

  const handleTogglePlatform = (platform: Platform) => {
    // Do not persist immediately; use the floating save bar
    if (togglingPlatform) return;
    setFeedback(null);
    // Prevent enabling when there are no subscriptions for that platform
    const ytCount = subscriptions.filter(s => s.platform === 'youtube').length;
    const twCount = subscriptions.filter(s => s.platform === 'twitch').length;
    if (platform === 'youtube') {
      if (!ytEnabled && ytCount === 0) return; // cannot enable without subs
      setYtEnabled(!ytEnabled);
    } else {
      if (!twEnabled && twCount === 0) return;
      setTwEnabled(!twEnabled);
    }
    setDirty(true);
  };

  const handleSavePlatforms = async () => {
    if (!guildId) return;
    setSaving(true);
    try {
      // Persist only if changed vs server snapshot
      if (ytEnabled !== serverYt) {
        await notifierApi.setPlatformEnabled(guildId, 'youtube', ytEnabled);
        setServerYt(ytEnabled);
      }
      if (twEnabled !== serverTw) {
        await notifierApi.setPlatformEnabled(guildId, 'twitch', twEnabled);
        setServerTw(twEnabled);
      }
      setDirty(false);
      setFeedback({ type: 'success', message: 'Einstellungen gespeichert.' });
    } catch (err) {
      const msg = err instanceof NotifierApiError ? err.message : 'Fehler beim Speichern.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleCancelChanges = () => {
    // Revert to server snapshot
    setYtEnabled(serverYt);
    setTwEnabled(serverTw);
    setDirty(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#7de3ff]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <AlertTriangle className="h-8 w-8 text-rose-400" />
        <p className="text-[#c1c7de] text-center max-w-md">{error}</p>
        <StyledButton variant="secondary" onClick={() => guildId && loadData(guildId)}>Erneut versuchen</StyledButton>
      </div>
    );
  }

  const ytSubs = subscriptions.filter(s => s.platform === 'youtube');
  const twSubs = subscriptions.filter(s => s.platform === 'twitch');

  const renderSubList = (subs: Subscription[], platform: Platform) => {
    const PlatformIcon = platform === 'youtube' ? Video : Tv;
    const color = platform === 'youtube' ? 'text-red-400' : 'text-purple-400';

    if (subs.length === 0) {
      return (
        <div className="text-center py-6">
          <PlatformIcon className={`h-8 w-8 ${color} mx-auto mb-2 opacity-40`} />
          <p className="text-[#6b7194] text-[0.85rem]">Keine {platform === 'youtube' ? 'YouTube' : 'Twitch'}-Abonnements.</p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {subs.map((sub, idx) => (
          <div key={`${sub.platform}-${sub.content_id}-${idx}`} className="rounded-xl border border-[#2d3246] bg-[#0e1120] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <PlatformIcon className={`h-4 w-4 ${color} shrink-0`} />
                  <span className="text-white font-medium truncate">{(sub.content_name && sub.content_name.trim()) || sub.content_id}</span>
                </div>
                <div className="flex flex-wrap gap-3 text-[0.78rem] text-[#6b7194]">
                  <span className="flex items-center gap-1"><Hash className="h-3.5 w-3.5" />{channelMap.get(sub.channel_id) || sub.channel_id}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <StyledButton size="sm" variant="danger" onClick={() => setDeleteTarget(sub)} leftIcon={<Trash2 className="h-3.5 w-3.5" />}>
                  Entfernen
                </StyledButton>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="YouTube & Twitch Notifier"
        description="Erhalte Benachrichtigungen, wenn deine Lieblingskan\u00e4le live gehen oder neue Videos hochladen."
        backTo={`/servers/${guildId}/modules/notifier`}
        backLabel="Übersicht"
        actions={
          <StyledButton onClick={() => setShowCreate(!showCreate)} leftIcon={<Plus className="h-4 w-4" />} className="gap-1.5">
            Abo hinzufügen
          </StyledButton>
        }
      />

      {feedback && (
        <div className={`rounded-xl border px-4 py-3 text-[0.88rem] mb-4 ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {feedback.message}
        </div>
      )}


      {/* Create Form */}
      {showCreate && (
        <SettingsCard header={<h3 className="text-[#dbe3ff] font-medium">Neues Abonnement</h3>}>
          <div className="space-y-4">
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Plattform</label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setFormPlatform('youtube')}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[0.88rem] font-medium transition-all ${formPlatform === 'youtube' ? 'border-red-500/50 bg-red-500/10 text-red-300' : 'border-[#2d3246] bg-[#0e1120] text-[#6b7194] hover:border-[#3d4260]'}`}
                >
                  <Video className="h-4 w-4" /> YouTube
                </button>
                <button
                  type="button"
                  onClick={() => setFormPlatform('twitch')}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[0.88rem] font-medium transition-all ${formPlatform === 'twitch' ? 'border-purple-500/50 bg-purple-500/10 text-purple-300' : 'border-[#2d3246] bg-[#0e1120] text-[#6b7194] hover:border-[#3d4260]'}`}
                >
                  <Tv className="h-4 w-4" /> Twitch
                </button>
              </div>
            </div>
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">
                {formPlatform === 'youtube' ? 'YouTube Kanal-ID oder URL' : 'Twitch Benutzername'}
              </label>
              <StyledInput
                value={formContentId}
                onChange={e => setFormContentId(e.target.value)}
                placeholder={formPlatform === 'youtube' ? 'UCxxxxxxxx oder URL' : 'twitchusername'}
              />
            </div>
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Discord-Kanal</label>
              <ModuleChannelSelect
                items={textChannelResources}
                value={formDiscordChannel}
                onChange={setFormDiscordChannel}
                placeholder="Benachrichtigungskanal ausw\u00e4hlen\u2026"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <StyledButton variant="secondary" onClick={() => setShowCreate(false)}>Abbrechen</StyledButton>
              <StyledButton
                onClick={handleCreate}
                disabled={creating || !formContentId.trim() || !formDiscordChannel}
                leftIcon={creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              >
                {creating ? 'Hinzuf\u00fcgen\u2026' : 'Hinzuf\u00fcgen'}
              </StyledButton>
            </div>
          </div>
        </SettingsCard>
      )}

      {/* YouTube */}
      <SettingsCard
        header={
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5 text-red-400" />
              <h3 className="text-[#dbe3ff] font-medium">YouTube ({ytSubs.length})</h3>
            </div>
            <StyledSwitch
              checked={ytEnabled && ytSubs.length > 0}
              onChange={() => handleTogglePlatform('youtube')}
              disabled={togglingPlatform === 'youtube' || ytSubs.length === 0}
            />
          </div>
        }
      >
        {renderSubList(ytSubs, 'youtube')}
      </SettingsCard>

      {/* Twitch */}
      <SettingsCard
        header={
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <Tv className="h-5 w-5 text-purple-400" />
              <h3 className="text-[#dbe3ff] font-medium">Twitch ({twSubs.length})</h3>
            </div>
            <StyledSwitch
              checked={twEnabled && twSubs.length > 0}
              onChange={() => handleTogglePlatform('twitch')}
              disabled={togglingPlatform === 'twitch' || twSubs.length === 0}
            />
          </div>
        }
      >
        {renderSubList(twSubs, 'twitch')}
      </SettingsCard>

      {/* Delete Dialog */}
      <AstraConfirmDialog
        open={!!deleteTarget}
        title="Abonnement entfernen"
        description={`M\u00f6chtest du das Abonnement f\u00fcr \u201e${deleteTarget?.content_name || deleteTarget?.content_id}\u201c wirklich entfernen?`}
        confirmLabel="Entfernen"
        cancelLabel="Abbrechen"
        loading={actionLoading}
        onConfirm={handleDelete}
        onCancel={() => !actionLoading && setDeleteTarget(null)}
      />
      <SettingsSaveBar
        dirty={dirty}
        saving={saving}
        onSave={handleSavePlatforms}
        onCancel={handleCancelChanges}
      />
    </div>
  );
};

export default NotifierPage;
