import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarDays,
  Clock3,
  Gift,
  Hash,
  Loader2,
  Plus,
  RefreshCw,
  Ticket,
  Trophy,
  Users,
  X,
} from 'lucide-react';

import {
  giveawaysApi,
  GiveawaysApiError,
  type Giveaway,
  type GiveawayCreatePayload,
} from '@/services/giveaways-api';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { useChannelResources } from '@/hooks/useChannelResources';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { ModuleChannelSelect } from '@/components/module-ui/ModuleChannelSelect';
import { ModuleEmptyState } from '@/components/module-ui/states';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledInput } from '@/components/ui/StyledInput';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';

type Feedback = { type: 'success' | 'error'; message: string };

const toGiveawayDate = (value: string | number | undefined): Date | null => {
  if (value === undefined || value === null || value === '') return null;
  const numeric = typeof value === 'number' ? value : /^\d+$/.test(value) ? Number(value) : null;
  // Die Bot-API liefert Unix-Zeitstempel in Sekunden, JavaScript erwartet Millisekunden.
  const date = new Date(numeric !== null ? (numeric < 1_000_000_000_000 ? numeric * 1000 : numeric) : value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value: string | number | undefined) => {
  if (!value) return 'Kein Endzeitpunkt';
  const date = toGiveawayDate(value);
  if (!date) return 'Ungültiges Datum';
  if (Number.isNaN(date.getTime())) return 'Ungültiges Datum';
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

const getRemaining = (value: string | number | undefined) => {
  const date = toGiveawayDate(value);
  if (!date) return '';
  const timestamp = date.getTime();
  const difference = timestamp - Date.now();
  if (difference <= 0) return 'Endzeit erreicht';

  const days = Math.floor(difference / 86_400_000);
  const hours = Math.floor((difference % 86_400_000) / 3_600_000);
  const minutes = Math.floor((difference % 3_600_000) / 60_000);

  if (days > 0) return `Noch ${days} ${days === 1 ? 'Tag' : 'Tage'}`;
  if (hours > 0) return `Noch ${hours} ${hours === 1 ? 'Stunde' : 'Stunden'}`;
  return `Noch ${Math.max(1, minutes)} Min.`;
};

const GiveawayCard: React.FC<{
  giveaway: Giveaway;
  channelName: string;
  ended?: boolean;
  busy?: boolean;
  onEnd?: () => void;
  onCancel?: () => void;
  onReroll?: () => void;
}> = ({ giveaway, channelName, ended = false, busy = false, onEnd, onCancel, onReroll }) => {
  const winnerCount = giveaway.winners ?? giveaway.winner_count ?? 1;

  return (
      <article className="rounded-2xl border border-[#292f49] bg-[#101426] p-4 sm:p-5 transition-colors hover:border-[#41496d]">
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                ended
                    ? 'border-[#343a53] bg-[#1a2035] text-[#858eae]'
                    : 'border-[#4b46c8]/40 bg-[#4b46c8]/15 text-[#9b97ff]'
            }`}>
              <Gift className="h-5 w-5" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className={`min-w-0 break-words text-base font-semibold ${ended ? 'text-[#c1c7de]' : 'text-white'}`}>
                  {giveaway.prize}
                </h3>
                <span className={`rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-wide ${
                    ended
                        ? 'border-[#414761] bg-[#252b40] text-[#a2aac5]'
                        : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                }`}>
                {ended ? 'Beendet' : 'Aktiv'}
              </span>
              </div>
              {giveaway.description && (
                  <p className="mt-1.5 text-sm leading-relaxed text-[#929bb9]">{giveaway.description}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-xl border border-[#292f49] bg-[#0c1020] px-3 py-2.5">
              <div className="mb-1 flex items-center gap-1.5 text-[0.7rem] text-[#737d9e]">
                <Hash className="h-3.5 w-3.5" /> Kanal
              </div>
              <p className="truncate text-sm font-medium text-[#d5daf0]">#{channelName}</p>
            </div>
            <div className="rounded-xl border border-[#292f49] bg-[#0c1020] px-3 py-2.5">
              <div className="mb-1 flex items-center gap-1.5 text-[0.7rem] text-[#737d9e]">
                <Trophy className="h-3.5 w-3.5" /> Gewinner
              </div>
              <p className="text-sm font-medium text-[#d5daf0]">{winnerCount}</p>
            </div>
            <div className="rounded-xl border border-[#292f49] bg-[#0c1020] px-3 py-2.5">
              <div className="mb-1 flex items-center gap-1.5 text-[0.7rem] text-[#737d9e]">
                <Users className="h-3.5 w-3.5" /> Teilnehmer
              </div>
              <p className="text-sm font-medium text-[#d5daf0]">
                {giveaway.participant_count !== undefined ? giveaway.participant_count : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-[#292f49] bg-[#0c1020] px-3 py-2.5">
              <div className="mb-1 flex items-center gap-1.5 text-[0.7rem] text-[#737d9e]">
                <CalendarDays className="h-3.5 w-3.5" /> {ended ? 'Endzeitpunkt' : 'Endet am'}
              </div>
              <p className="text-sm font-medium text-[#d5daf0]">{formatDate(giveaway.ends_at)}</p>
            </div>
          </div>

          {!ended && (
              <div className="flex flex-col gap-3 border-t border-[#292f49] pt-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-1.5 text-xs text-[#8d97b8]">
              <Clock3 className="h-3.5 w-3.5 text-[#7de3ff]" />
              {getRemaining(giveaway.ends_at)}
            </span>
                <div className="flex flex-wrap gap-2">
                  <StyledButton size="sm" variant="secondary" onClick={onEnd} disabled={busy} leftIcon={<Trophy />}>
                    Beenden & auslosen
                  </StyledButton>
                  <StyledButton size="sm" variant="danger" onClick={onCancel} disabled={busy} leftIcon={<X />}>
                    Abbrechen
                  </StyledButton>
                </div>
              </div>
          )}

          {ended && onReroll && (
              <div className="flex justify-end border-t border-[#292f49] pt-3">
                <StyledButton
                    size="sm"
                    variant="secondary"
                    onClick={onReroll}
                    disabled={busy}
                    leftIcon={busy ? <Loader2 className="animate-spin" /> : <RefreshCw />}
                >
                  Erneut auslosen
                </StyledButton>
              </div>
          )}
        </div>
      </article>
  );
};

const GiveawaysPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [giveaways, setGiveaways] = useState<Giveaway[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const creatingRef = useRef(false);
  const [formChannel, setFormChannel] = useState('');
  const [formPrize, setFormPrize] = useState('');
  const [formWinners, setFormWinners] = useState(1);
  const [formEndsAt, setFormEndsAt] = useState('');

  const [endTarget, setEndTarget] = useState<Giveaway | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Giveaway | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [rerollingId, setRerollingId] = useState<string | null>(null);

  const activeGuildRef = useRef(guildId);
  const { textChannelResources } = useChannelResources(channels, categories);
  const channelMap = useMemo(() => new Map(channels.map((channel) => [channel.id, channel.name])), [channels]);

  const loadData = useCallback(async (gid: string, showLoader = true) => {
    if (showLoader) setLoading(true);
    setError(null);
    try {
      const [activeData, endedData, channelData, categoryData] = await Promise.all([
        giveawaysApi.listActive(gid),
        giveawaysApi.listEnded(gid),
        serversApi.getChannels(gid),
        serversApi.getCategories(gid),
      ]);
      if (activeGuildRef.current !== gid) return;
      const uniqueGiveaways = new Map<string, Giveaway>();
      for (const giveaway of [...(activeData.giveaways || []), ...(endedData.giveaways || [])]) {
        const key = giveaway.message_id || giveaway.id;
        if (key) uniqueGiveaways.set(String(key), giveaway);
      }
      setGiveaways(Array.from(uniqueGiveaways.values()));
      setChannels(channelData.channels || []);
      setCategories(categoryData.categories || []);
    } catch (err) {
      if (activeGuildRef.current !== gid) return;
      setError(err instanceof GiveawaysApiError ? err.message : 'Giveaways konnten nicht geladen werden.');
    } finally {
      if (showLoader && activeGuildRef.current === gid) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!guildId) return;
    activeGuildRef.current = guildId;
    void loadData(guildId);
  }, [guildId, loadData]);

  const resetForm = () => {
    setFormChannel('');
    setFormPrize('');
    setFormWinners(1);
    setFormEndsAt('');
  };

  const handleCreate = async () => {
    if (!guildId || creatingRef.current || !formPrize.trim() || !formChannel || !formEndsAt) return;

    const endDate = new Date(formEndsAt);
    if (Number.isNaN(endDate.getTime()) || endDate.getTime() <= Date.now()) {
      setFeedback({ type: 'error', message: 'Bitte wähle einen gültigen Zeitpunkt in der Zukunft.' });
      return;
    }

    creatingRef.current = true;
    setCreating(true);
    setFeedback(null);
    try {
      const payload: GiveawayCreatePayload = {
        channel_id: formChannel,
        prize: formPrize.trim(),
        winners: formWinners,
        ends_at: endDate.toISOString(),
      };
      await giveawaysApi.create(guildId, payload);
      setShowCreate(false);
      resetForm();
      await loadData(guildId, false);
      setFeedback({ type: 'success', message: 'Giveaway wurde erfolgreich erstellt.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof GiveawaysApiError ? err.message : 'Fehler beim Erstellen des Giveaways.',
      });
    } finally {
      creatingRef.current = false;
      setCreating(false);
    }
  };

  const handleEnd = async () => {
    if (!guildId || !endTarget) return;
    setActionLoading(true);
    setFeedback(null);
    try {
      await giveawaysApi.end(guildId, endTarget.message_id || endTarget.id);
      setEndTarget(null);
      await loadData(guildId, false);
      setFeedback({ type: 'success', message: 'Giveaway beendet und Gewinner ausgelost.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof GiveawaysApiError ? err.message : 'Fehler beim Beenden des Giveaways.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!guildId || !cancelTarget) return;
    setActionLoading(true);
    setFeedback(null);
    try {
      await giveawaysApi.cancel(guildId, cancelTarget.message_id || cancelTarget.id);
      setCancelTarget(null);
      await loadData(guildId, false);
      setFeedback({ type: 'success', message: 'Giveaway wurde abgebrochen.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof GiveawaysApiError ? err.message : 'Fehler beim Abbrechen des Giveaways.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReroll = async (giveaway: Giveaway) => {
    if (!guildId || rerollingId) return;
    const id = giveaway.message_id || giveaway.id;
    setRerollingId(giveaway.id);
    setFeedback(null);
    try {
      await giveawaysApi.reroll(guildId, id);
      await loadData(guildId, false);
      setFeedback({ type: 'success', message: 'Gewinner wurden neu ausgelost.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof GiveawaysApiError ? err.message : 'Fehler bei der erneuten Auslosung.',
      });
    } finally {
      setRerollingId(null);
    }
  };

  const active = giveaways.filter((giveaway) => !giveaway.ended);
  const ended = giveaways.filter((giveaway) => giveaway.ended);
  const participantTotal = active.reduce((sum, giveaway) => sum + (giveaway.participant_count || 0), 0);

  if (loading) {
    return (
        <div className="flex min-h-[280px] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#7de3ff]" />
        </div>
    );
  }

  if (error) {
    return (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-4 px-4">
          <AlertTriangle className="h-8 w-8 text-rose-400" />
          <p className="max-w-md text-center text-sm text-[#c1c7de]">{error}</p>
          <StyledButton variant="secondary" onClick={() => guildId && void loadData(guildId)} leftIcon={<RefreshCw />}>
            Erneut versuchen
          </StyledButton>
        </div>
    );
  }

  return (
      <div className="space-y-6 pb-8">
        <SettingsPageHeader
            heading="Giveaways"
            description="Erstelle Gewinnspiele, behalte laufende Aktionen im Blick und lose Gewinner erneut aus."
            backTo={`/servers/${guildId}/modules/giveaways`}
            backLabel="Übersicht"
        />

        {feedback && (
            <div className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                feedback.type === 'success'
                    ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                    : 'border-rose-500/25 bg-rose-500/10 text-rose-300'
            }`}>
              <span>{feedback.message}</span>
              <button type="button" onClick={() => setFeedback(null)} className="shrink-0 opacity-70 transition hover:opacity-100" aria-label="Meldung schließen">
                <X className="h-4 w-4" />
              </button>
            </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { label: 'Aktive Giveaways', value: active.length, icon: Gift, color: 'text-[#9b97ff]', surface: 'bg-[#4b46c8]/15' },
            { label: 'Beendete Giveaways', value: ended.length, icon: Trophy, color: 'text-[#7de3ff]', surface: 'bg-[#7de3ff]/10' },
            { label: 'Teilnahmen (aktiv)', value: participantTotal, icon: Users, color: 'text-emerald-300', surface: 'bg-emerald-500/10' },
          ].map((item) => {
            const Icon = item.icon;
            return (
                <div key={item.label} className="rounded-2xl border border-[#292f49] bg-[#101426] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#858eae]">{item.label}</p>
                      <p className="mt-1 text-2xl font-semibold tracking-tight text-white">{item.value.toLocaleString('de-DE')}</p>
                    </div>
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.surface} ${item.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                </div>
            );
          })}
        </div>

        <SettingsCard header={
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#e2e7fb]">Giveaways verwalten</h2>
              <p className="mt-0.5 text-xs text-[#7782a5]">Laufende und abgeschlossene Gewinnspiele an einem Ort.</p>
            </div>
            <StyledButton
                onClick={() => setShowCreate((open) => !open)}
                leftIcon={showCreate ? <X /> : <Plus />}
            >
              {showCreate ? 'Schließen' : 'Neues Giveaway'}
            </StyledButton>
          </div>
        }>
          {showCreate && (
              <div className="mb-5 rounded-2xl border border-[#4b46c8]/35 bg-[#4b46c8]/[0.07] p-4 sm:p-5">
                <div className="mb-4 flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4b46c8]/20 text-[#aaa7ff]">
                    <Ticket className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#e2e7fb]">Neues Giveaway erstellen</h3>
                    <p className="mt-1 text-xs text-[#8993b3]">Lege Preis, Zielkanal und Laufzeit fest.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="mb-1.5 block text-xs font-medium text-[#aeb7d5]">Preis / Gewinn</label>
                    <StyledInput
                        value={formPrize}
                        onChange={(event) => setFormPrize(event.target.value)}
                        placeholder="z. B. Discord Nitro"
                        maxLength={200}
                    />
                    <p className="mt-1 text-[0.7rem] text-[#697493]">{formPrize.length}/200 Zeichen</p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#aeb7d5]">Veröffentlichungskanal</label>
                    <ModuleChannelSelect
                        items={textChannelResources}
                        value={formChannel}
                        onChange={setFormChannel}
                        placeholder="Textkanal auswählen …"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#aeb7d5]">Anzahl der Gewinner</label>
                    <StyledInput
                        type="number"
                        value={String(formWinners)}
                        onChange={(event) => setFormWinners(Math.max(1, Math.min(20, Number.parseInt(event.target.value, 10) || 1)))}
                        min={1}
                        max={20}
                    />
                    <p className="mt-1 text-[0.7rem] text-[#697493]">Zwischen 1 und 20 Gewinnern.</p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-1.5 block text-xs font-medium text-[#aeb7d5]">Endzeitpunkt</label>
                    <StyledInput
                        type="datetime-local"
                        value={formEndsAt}
                        onChange={(event) => setFormEndsAt(event.target.value)}
                        min={new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 16)}
                    />
                    <p className="mt-1 text-[0.7rem] text-[#697493]">Das Giveaway endet automatisch zum gewählten Zeitpunkt.</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-col-reverse justify-end gap-2 border-t border-[#353b5a] pt-4 sm:flex-row">
                  <StyledButton variant="secondary" onClick={() => { setShowCreate(false); resetForm(); }} disabled={creating}>
                    Abbrechen
                  </StyledButton>
                  <StyledButton
                      onClick={handleCreate}
                      disabled={creating || !formPrize.trim() || !formChannel || !formEndsAt}
                      leftIcon={creating ? <Loader2 className="animate-spin" /> : <Plus />}
                  >
                    {creating ? 'Wird erstellt …' : 'Giveaway erstellen'}
                  </StyledButton>
                </div>
              </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-[#e2e7fb]">Aktive Giveaways</h3>
                <p className="mt-0.5 text-xs text-[#7782a5]">Diese Gewinnspiele laufen aktuell.</p>
              </div>
              <span className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
              {active.length} aktiv
            </span>
            </div>
            {active.length === 0 ? (
                <ModuleEmptyState
                    icon={<Gift className="h-10 w-10" />}
                    title="Keine aktiven Giveaways"
                    description="Erstelle dein erstes Gewinnspiel, damit deine Community teilnehmen kann."
                />
            ) : (
                <div className="grid grid-cols-1 gap-3">
                  {active.map((giveaway) => (
                      <GiveawayCard
                          key={giveaway.id}
                          giveaway={giveaway}
                          channelName={channelMap.get(giveaway.channel_id) || giveaway.channel_id}
                          onEnd={() => setEndTarget(giveaway)}
                          onCancel={() => setCancelTarget(giveaway)}
                      />
                  ))}
                </div>
            )}
          </div>

          {ended.length > 0 && (
              <div className="mt-7 space-y-3 border-t border-[#292f49] pt-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-[#e2e7fb]">Beendete Giveaways</h3>
                    <p className="mt-0.5 text-xs text-[#7782a5]">Vergangene Gewinnspiele und erneute Auslosungen.</p>
                  </div>
                  <span className="rounded-lg border border-[#414761] bg-[#252b40] px-2.5 py-1 text-xs font-semibold text-[#aab2ce]">
                {ended.length} beendet
              </span>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {ended.map((giveaway) => (
                      <GiveawayCard
                          key={giveaway.id}
                          giveaway={giveaway}
                          channelName={channelMap.get(giveaway.channel_id) || giveaway.channel_id}
                          ended
                          busy={rerollingId === giveaway.id}
                          onReroll={() => void handleReroll(giveaway)}
                      />
                  ))}
                </div>
              </div>
          )}
        </SettingsCard>

        <AstraConfirmDialog
            open={!!endTarget}
            title="Giveaway beenden"
            description={`Möchtest du „${endTarget?.prize}“ jetzt beenden und die Gewinner auslosen?`}
            confirmLabel="Beenden & auslosen"
            cancelLabel="Zurück"
            loading={actionLoading}
            onConfirm={handleEnd}
            onCancel={() => !actionLoading && setEndTarget(null)}
        />
        <AstraConfirmDialog
            open={!!cancelTarget}
            title="Giveaway abbrechen"
            description={`Möchtest du „${cancelTarget?.prize}“ wirklich abbrechen? Es werden dabei keine Gewinner ausgelost.`}
            confirmLabel="Giveaway abbrechen"
            cancelLabel="Zurück"
            loading={actionLoading}
            onConfirm={handleCancel}
            onCancel={() => !actionLoading && setCancelTarget(null)}
        />
      </div>
  );
};

export default GiveawaysPage;
