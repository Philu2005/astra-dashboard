import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, Gift, Plus, Trophy, XCircle, RefreshCw, Clock, Users, Hash } from 'lucide-react';
import { giveawaysApi, GiveawaysApiError, type Giveaway, type GiveawayCreatePayload } from '@/services/giveaways-api';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { useChannelResources } from '@/hooks/useChannelResources';
import { ModulePageLayout } from '@/components/module-ui/ModulePageLayout';
import { ModulePageHeader } from '@/components/module-ui/ModulePageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { ModuleChannelSelect } from '@/components/module-ui/ModuleChannelSelect';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledInput } from '@/components/ui/StyledInput';
import { StyledTextarea } from '@/components/ui/StyledTextarea';
import { StyledNumberInput } from '@/components/ui/StyledNumberInput';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';

const GiveawaysPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [giveaways, setGiveaways] = useState<Giveaway[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Create form
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formChannel, setFormChannel] = useState('');
  const [formPrize, setFormPrize] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formWinners, setFormWinners] = useState(1);
  const [formEndsAt, setFormEndsAt] = useState('');

  // Action dialogs
  const [endTarget, setEndTarget] = useState<Giveaway | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Giveaway | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const activeGuildRef = useRef(guildId);
  const { textChannelResources } = useChannelResources(channels, categories);

  const channelMap = new Map(channels.map(c => [c.id, c.name]));

  const loadData = async (gid: string) => {
    setLoading(true);
    setError(null);
    try {
      const [gData, chData, catData] = await Promise.all([
        giveawaysApi.list(gid),
        serversApi.getChannels(gid),
        serversApi.getCategories(gid),
      ]);
      if (activeGuildRef.current !== gid) return;
      setGiveaways(gData.giveaways || []);
      setChannels(chData.channels);
      setCategories(catData.categories);
    } catch (err) {
      if (activeGuildRef.current !== gid) return;
      const msg = err instanceof GiveawaysApiError ? err.message : 'Giveaways konnten nicht geladen werden.';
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
    if (!guildId || creating || !formPrize.trim() || !formChannel || !formEndsAt) return;
    setCreating(true);
    setFeedback(null);
    try {
      const payload: GiveawayCreatePayload = {
        channel_id: formChannel,
        prize: formPrize.trim(),
        winner_count: formWinners,
        ends_at: new Date(formEndsAt).toISOString(),
      };
      if (formDescription.trim()) payload.description = formDescription.trim();
      await giveawaysApi.create(guildId, payload);
      setShowCreate(false);
      setFormChannel('');
      setFormPrize('');
      setFormDescription('');
      setFormWinners(1);
      setFormEndsAt('');
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Giveaway erstellt!' });
    } catch (err) {
      const msg = err instanceof GiveawaysApiError ? err.message : 'Fehler beim Erstellen.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setCreating(false);
    }
  };

  const handleEnd = async () => {
    if (!guildId || !endTarget) return;
    setActionLoading(true);
    try {
      await giveawaysApi.end(guildId, endTarget.id);
      setEndTarget(null);
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Giveaway beendet.' });
    } catch (err) {
      const msg = err instanceof GiveawaysApiError ? err.message : 'Fehler beim Beenden.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!guildId || !cancelTarget) return;
    setActionLoading(true);
    try {
      await giveawaysApi.cancel(guildId, cancelTarget.id);
      setCancelTarget(null);
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Giveaway abgebrochen.' });
    } catch (err) {
      const msg = err instanceof GiveawaysApiError ? err.message : 'Fehler beim Abbrechen.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReroll = async (giveaway: Giveaway) => {
    if (!guildId) return;
    setFeedback(null);
    try {
      await giveawaysApi.reroll(guildId, giveaway.id);
      await loadData(guildId);
      setFeedback({ type: 'success', message: 'Gewinner neu ausgelost.' });
    } catch (err) {
      const msg = err instanceof GiveawaysApiError ? err.message : 'Fehler beim Reroll.';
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

  const active = giveaways.filter(g => !g.ended);
  const ended = giveaways.filter(g => g.ended);

  return (
    <ModulePageLayout>
      <ModulePageHeader
        icon={Gift}
        title="Giveaways"
        description="Erstelle und verwalte Gewinnspiele für deinen Server."
      />

      {feedback && (
        <div className={`rounded-xl border px-4 py-3 text-[0.88rem] mb-4 ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {feedback.message}
        </div>
      )}

      {/* Create Button */}
      <div className="flex justify-end mb-4">
        <StyledButton onClick={() => setShowCreate(!showCreate)} leftIcon={<Plus className="h-4 w-4" />}>
          Neues Giveaway
        </StyledButton>
      </div>

      {/* Create Form */}
      {showCreate && (
        <SettingsCard header={<h3 className="text-[#dbe3ff] font-medium">Neues Giveaway erstellen</h3>}>
          <div className="space-y-4">
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Kanal</label>
              <ModuleChannelSelect
                resources={textChannelResources}
                value={formChannel}
                onChange={setFormChannel}
                placeholder="Kanal auswählen…"
              />
            </div>
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Preis</label>
              <StyledInput value={formPrize} onChange={e => setFormPrize(e.target.value)} placeholder="z.B. Discord Nitro" maxLength={200} />
            </div>
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Beschreibung (optional)</label>
              <StyledTextarea value={formDescription} onChange={e => setFormDescription(e.target.value)} placeholder="Optionale Beschreibung…" rows={3} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Gewinner</label>
                <StyledNumberInput value={formWinners} onChange={setFormWinners} min={1} max={20} />
              </div>
              <div>
                <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Endet am</label>
                <StyledInput type="datetime-local" value={formEndsAt} onChange={e => setFormEndsAt(e.target.value)} />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <StyledButton variant="secondary" onClick={() => setShowCreate(false)}>Abbrechen</StyledButton>
              <StyledButton
                onClick={handleCreate}
                disabled={creating || !formPrize.trim() || !formChannel || !formEndsAt}
                leftIcon={creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              >
                {creating ? 'Erstellen…' : 'Erstellen'}
              </StyledButton>
            </div>
          </div>
        </SettingsCard>
      )}

      {/* Active Giveaways */}
      <SettingsCard header={<h3 className="text-[#dbe3ff] font-medium">Aktive Giveaways ({active.length})</h3>}>
        {active.length === 0 ? (
          <div className="text-center py-8">
            <Gift className="h-10 w-10 text-[#3d4260] mx-auto mb-3" />
            <p className="text-[#6b7194] text-[0.88rem]">Keine aktiven Giveaways.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {active.map(g => (
              <div key={g.id} className="rounded-xl border border-[#2d3246] bg-[#0e1120] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Trophy className="h-4 w-4 text-[#7de3ff] shrink-0" />
                      <span className="text-white font-medium truncate">{g.prize}</span>
                    </div>
                    {g.description && <p className="text-[0.82rem] text-[#9fa8c8] mb-2">{g.description}</p>}
                    <div className="flex flex-wrap gap-3 text-[0.78rem] text-[#6b7194]">
                      <span className="flex items-center gap-1"><Hash className="h-3.5 w-3.5" />{channelMap.get(g.channel_id) || g.channel_id}</span>
                      <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{g.winner_count} Gewinner</span>
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />Endet: {new Date(g.ends_at).toLocaleString('de-DE')}</span>
                      {g.participant_count !== undefined && <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{g.participant_count} Teilnehmer</span>}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <StyledButton size="sm" variant="secondary" onClick={() => setEndTarget(g)}>Beenden</StyledButton>
                    <StyledButton size="sm" variant="danger" onClick={() => setCancelTarget(g)}>Abbrechen</StyledButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SettingsCard>

      {/* Ended Giveaways */}
      {ended.length > 0 && (
        <SettingsCard header={<h3 className="text-[#dbe3ff] font-medium">Beendete Giveaways ({ended.length})</h3>}>
          <div className="space-y-3">
            {ended.map(g => (
              <div key={g.id} className="rounded-xl border border-[#2d3246] bg-[#0e1120] p-4 opacity-75">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Trophy className="h-4 w-4 text-[#6b7194] shrink-0" />
                      <span className="text-[#c1c7de] font-medium truncate">{g.prize}</span>
                    </div>
                    <div className="flex flex-wrap gap-3 text-[0.78rem] text-[#6b7194]">
                      <span className="flex items-center gap-1"><Hash className="h-3.5 w-3.5" />{channelMap.get(g.channel_id) || g.channel_id}</span>
                      <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{g.winner_count} Gewinner</span>
                    </div>
                  </div>
                  <StyledButton size="sm" variant="secondary" onClick={() => handleReroll(g)} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
                    Reroll
                  </StyledButton>
                </div>
              </div>
            ))}
          </div>
        </SettingsCard>
      )}

      {/* Dialogs */}
      <AstraConfirmDialog
        open={!!endTarget}
        title="Giveaway beenden"
        description={`Möchtest du das Giveaway „${endTarget?.prize}" jetzt beenden und die Gewinner auslosen?`}
        confirmLabel="Beenden"
        cancelLabel="Abbrechen"
        loading={actionLoading}
        onConfirm={handleEnd}
        onCancel={() => !actionLoading && setEndTarget(null)}
      />
      <AstraConfirmDialog
        open={!!cancelTarget}
        title="Giveaway abbrechen"
        description={`Möchtest du das Giveaway „${cancelTarget?.prize}" wirklich abbrechen? Es werden keine Gewinner ausgelost.`}
        confirmLabel="Abbrechen"
        cancelLabel="Zurück"
        loading={actionLoading}
        onConfirm={handleCancel}
        onCancel={() => !actionLoading && setCancelTarget(null)}
      />
    </ModulePageLayout>
  );
};

export default GiveawaysPage;
