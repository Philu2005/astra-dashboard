import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, Bell, Plus, Trash2, Youtube, Twitch, Hash, Power } from 'lucide-react';
import { notifierApi, NotifierApiError, type Subscription, type SubscribePayload } from '@/services/notifier-api';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { useChannelResources } from '@/hooks/useChannelResources';
import { ModulePageLayout } from '@/components/module-ui/ModulePageLayout';
import { ModulePageHeader } from '@/components/module-ui/ModulePageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { ModuleChannelSelect } from '@/components/module-ui/ModuleChannelSelect';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledInput } from '@/components/ui/StyledInput';
import { StyledTextarea } from '@/components/ui/StyledTextarea';
import { CustomSwitch } from '@/components/ui/CustomSwitch';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';

type Platform = 'youtube' | 'twitch';

const NotifierPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Create form
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formPlatform, setFormPlatform] = useState<Platform>('youtube');
  const [formPlatformChannelId, setFormPlatformChannelId] = useState('');
  const [formPlatformChannelName, setFormPlatformChannelName] = useState('');
  const [formDiscordChannel, setFormDiscordChannel] = useState('');
  const [formCustomMessage, setFormCustomMessage] = useState('');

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
      setSubscriptions(sData.subscriptions || []);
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
  }, [guildId]);

  const handleCreate = async () => {
    if (!guildId || creating || !formPlatformChannelId.trim() || !formDiscordChannel) return;
    setCreating(true);
    setFeedback(null);
    try {
      const payload: SubscribePayload = {
        platform: formPlatform,
        platform_channel_id: formPlatformChannelId.trim(),
        discord_channel_id: formDiscordChannel,
      };
      if (formPlatformChannelName.trim()) payload.platform_channel_name = formPlatformChannelName.trim();
      if (formCustomMessage.trim()) payload.custom_message = formCustomMessage.trim();
      await notifierApi.subscribe(guildId, payload);
      setShowCreate(false);
      setFormPlatformChannelId('');
      setFormPlatformChannelName('');
      setFormDiscordChannel('');
      setFormCustomMessage('');
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Abonnement hinzugefügt.' });
    } catch (err) {
      const msg = err instanceof NotifierApiError ? err.message : 'Fehler beim Hinzufügen.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!guildId || !deleteTarget) return;
    setActionLoading(true);
    try {
      await notifierApi.unsubscribe(guildId, deleteTarget.id);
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

  const handleToggle = async (sub: Subscription) => {
    if (!guildId) return;
    setFeedback(null);
    try {
      await notifierApi.setEnabled(guildId, sub.id, !sub.enabled);
      setSubscriptions(prev => prev.map(s => s.id === sub.id ? { ...s, enabled: !s.enabled } : s));
      setFeedback({ type: 'success', message: sub.enabled ? 'Benachrichtigung deaktiviert.' : 'Benachrichtigung aktiviert.' });
    } catch (err) {
      const msg = err instanceof NotifierApiError ? err.message : 'Fehler beim Umschalten.';
      setFeedback({ type: 'error', message: msg });
    }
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
    const PlatformIcon = platform === 'youtube' ? Youtube : Twitch;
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
        {subs.map(sub => (
          <div key={sub.id} className="rounded-xl border border-[#2d3246] bg-[#0e1120] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <PlatformIcon className={`h-4 w-4 ${color} shrink-0`} />
                  <span className="text-white font-medium truncate">{sub.platform_channel_name || sub.platform_channel_id}</span>
                </div>
                <div className="flex flex-wrap gap-3 text-[0.78rem] text-[#6b7194]">
                  <span className="flex items-center gap-1"><Hash className="h-3.5 w-3.5" />{channelMap.get(sub.discord_channel_id) || sub.discord_channel_id}</span>
                  <span className="flex items-center gap-1">
                    <Power className="h-3.5 w-3.5" />
                    {sub.enabled ? 'Aktiv' : 'Deaktiviert'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <CustomSwitch checked={sub.enabled} onChange={() => handleToggle(sub)} />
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
    <ModulePageLayout>
      <ModulePageHeader
        icon={Bell}
        title="YouTube & Twitch Notifier"
        description="Erhalte Benachrichtigungen, wenn deine Lieblingskanäle live gehen oder neue Videos hochladen."
      />

      {feedback && (
        <div className={`rounded-xl border px-4 py-3 text-[0.88rem] mb-4 ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {feedback.message}
        </div>
      )}

      <div className="flex justify-end mb-4">
        <StyledButton onClick={() => setShowCreate(!showCreate)} leftIcon={<Plus className="h-4 w-4" />}>
          Abonnement hinzufügen
        </StyledButton>
      </div>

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
                  <Youtube className="h-4 w-4" /> YouTube
                </button>
                <button
                  type="button"
                  onClick={() => setFormPlatform('twitch')}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[0.88rem] font-medium transition-all ${formPlatform === 'twitch' ? 'border-purple-500/50 bg-purple-500/10 text-purple-300' : 'border-[#2d3246] bg-[#0e1120] text-[#6b7194] hover:border-[#3d4260]'}`}
                >
                  <Twitch className="h-4 w-4" /> Twitch
                </button>
              </div>
            </div>
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">
                {formPlatform === 'youtube' ? 'YouTube Kanal-ID oder URL' : 'Twitch Benutzername'}
              </label>
              <StyledInput
                value={formPlatformChannelId}
                onChange={e => setFormPlatformChannelId(e.target.value)}
                placeholder={formPlatform === 'youtube' ? 'UCxxxxxxxx oder URL' : 'twitchusername'}
              />
            </div>
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Anzeigename (optional)</label>
              <StyledInput
                value={formPlatformChannelName}
                onChange={e => setFormPlatformChannelName(e.target.value)}
                placeholder="z.B. PewDiePie"
              />
            </div>
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Discord-Kanal</label>
              <ModuleChannelSelect
                resources={textChannelResources}
                value={formDiscordChannel}
                onChange={setFormDiscordChannel}
                placeholder="Benachrichtigungskanal auswählen…"
              />
            </div>
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Eigene Nachricht (optional)</label>
              <StyledTextarea
                value={formCustomMessage}
                onChange={e => setFormCustomMessage(e.target.value)}
                placeholder="Optionale benutzerdefinierte Nachricht…"
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <StyledButton variant="secondary" onClick={() => setShowCreate(false)}>Abbrechen</StyledButton>
              <StyledButton
                onClick={handleCreate}
                disabled={creating || !formPlatformChannelId.trim() || !formDiscordChannel}
                leftIcon={creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              >
                {creating ? 'Hinzufügen…' : 'Hinzufügen'}
              </StyledButton>
            </div>
          </div>
        </SettingsCard>
      )}

      {/* YouTube */}
      <SettingsCard
        header={
          <div className="flex items-center gap-2">
            <Youtube className="h-5 w-5 text-red-400" />
            <h3 className="text-[#dbe3ff] font-medium">YouTube ({ytSubs.length})</h3>
          </div>
        }
      >
        {renderSubList(ytSubs, 'youtube')}
      </SettingsCard>

      {/* Twitch */}
      <SettingsCard
        header={
          <div className="flex items-center gap-2">
            <Twitch className="h-5 w-5 text-purple-400" />
            <h3 className="text-[#dbe3ff] font-medium">Twitch ({twSubs.length})</h3>
          </div>
        }
      >
        {renderSubList(twSubs, 'twitch')}
      </SettingsCard>

      {/* Delete Dialog */}
      <AstraConfirmDialog
        open={!!deleteTarget}
        title="Abonnement entfernen"
        description={`Möchtest du das Abonnement für „${deleteTarget?.platform_channel_name || deleteTarget?.platform_channel_id}" wirklich entfernen?`}
        confirmLabel="Entfernen"
        cancelLabel="Abbrechen"
        loading={actionLoading}
        onConfirm={handleDelete}
        onCancel={() => !actionLoading && setDeleteTarget(null)}
      />
    </ModulePageLayout>
  );
};

export default NotifierPage;
