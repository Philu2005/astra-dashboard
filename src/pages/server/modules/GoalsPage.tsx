import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCircle2,
  Gift,
  Loader2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Target,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';

import { goalsApi, type CommunityGoal, type CreateGoalPayload } from '@/services/goals-api';
import { serversApi, type GuildChannel, type GuildCategory, type GuildRole } from '@/services/servers-api';
import { useChannelResources } from '@/hooks/useChannelResources';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleEmptyState } from '@/components/module-ui/states';
import { ModuleChannelSelect } from '@/components/module-ui/ModuleChannelSelect';
import { ModuleTextInput } from '@/components/module-ui/controls';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledSwitch } from '@/components/ui/StyledSwitch';
import DiscordSelect from '@/components/ui/DiscordSelect';

const CONDITION_TYPES = [{ value: 'messages', label: 'Nachrichten', icon: '💬' }] as const;

type Feedback = { type: 'success' | 'error'; message: string };

const formatDate = (value: string | number | undefined) => {
  if (!value) return 'Kein Endzeitpunkt';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Ungültiges Datum';
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

const getProgress = (current: number | undefined, target: number) => {
  if (current === undefined || !target || target <= 0) return 0;
  return Math.min(100, Math.max(0, (current / target) * 100));
};

const GoalsPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [goals, setGoals] = useState<CommunityGoal[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [roles, setRoles] = useState<GuildRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [showFinished, setShowFinished] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [createChannelId, setCreateChannelId] = useState('');
  const [createEndsAt, setCreateEndsAt] = useState('');
  const [createRewardRoleId, setCreateRewardRoleId] = useState('');
  const [createRewardText, setCreateRewardText] = useState('');
  const [createConditions, setCreateConditions] = useState<{ type: string; target: number }[]>([
    { type: 'messages', target: 1000 },
  ]);
  const [creating, setCreating] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);

  const { textChannelResources } = useChannelResources(channels, categories);
  const roleEntities = useMemo(
      () => roles
          .filter((role) => role.name !== '@everyone')
          .map((role) => ({ id: role.id, name: role.name, type: 0, color: role.color })),
      [roles],
  );

  const loadGoals = useCallback(async (showLoader = true) => {
    if (!guildId) return;
    if (showLoader) setLoading(true);
    setError(null);

    try {
      const [goalsData, channelsData, catsData, rolesData] = await Promise.all([
        goalsApi.getGoals(guildId, showFinished),
        serversApi.getChannels(guildId),
        serversApi.getCategories(guildId),
        serversApi.getRoles(guildId),
      ]);
      setGoals(goalsData.goals || []);
      setChannels(channelsData.channels || []);
      setCategories(catsData.categories || []);
      setRoles(rolesData.roles || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ziele konnten nicht geladen werden.');
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [guildId, showFinished]);

  useEffect(() => {
    void loadGoals();
  }, [loadGoals]);

  const resetCreateForm = () => {
    setCreateChannelId('');
    setCreateEndsAt('');
    setCreateRewardRoleId('');
    setCreateRewardText('');
    setCreateConditions([{ type: 'messages', target: 1000 }]);
  };

  const handleCreate = async () => {
    if (!guildId || !createChannelId || !createEndsAt || createConditions.length === 0) return;

    const endDate = new Date(createEndsAt);
    if (Number.isNaN(endDate.getTime()) || endDate.getTime() <= Date.now()) {
      setFeedback({ type: 'error', message: 'Bitte wähle einen gültigen Zeitpunkt in der Zukunft.' });
      return;
    }

    try {
      setCreating(true);
      setFeedback(null);
      const payload: CreateGoalPayload = {
        channel_id: createChannelId,
        ends_at: endDate.toISOString(),
        conditions: createConditions,
      };
      if (createRewardRoleId) payload.reward_role_id = createRewardRoleId;
      if (createRewardText.trim()) payload.reward_text = createRewardText.trim();

      await goalsApi.createGoal(guildId, payload);
      setCreateOpen(false);
      resetCreateForm();
      await loadGoals(false);
      setFeedback({ type: 'success', message: 'Community Goal wurde erfolgreich erstellt.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Fehler beim Erstellen des Ziels.' });
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (goalId: string, active: boolean) => {
    if (!guildId) return;
    try {
      setToggling(goalId);
      setFeedback(null);
      await goalsApi.setActive(guildId, goalId, active);
      await loadGoals(false);
      setFeedback({ type: 'success', message: active ? 'Ziel wurde aktiviert.' : 'Ziel wurde pausiert.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Status konnte nicht geändert werden.' });
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async () => {
    if (!guildId || !deleteTarget) return;
    try {
      setDeleting(true);
      await goalsApi.deleteGoal(guildId, deleteTarget);
      setDeleteTarget(null);
      await loadGoals(false);
      setFeedback({ type: 'success', message: 'Community Goal wurde gelöscht.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Ziel konnte nicht gelöscht werden.' });
    } finally {
      setDeleting(false);
    }
  };

  const getChannelName = (id: string) => channels.find((channel) => channel.id === id)?.name || id;
  const getRoleName = (id: string) => roles.find((role) => role.id === id)?.name || id;

  const activeCount = goals.filter((goal) => goal.active && !goal.finished).length;
  const finishedCount = goals.filter((goal) => goal.finished).length;
  const pausedCount = goals.filter((goal) => !goal.active && !goal.finished).length;

  if (loading) {
    return (
        <div className="flex min-h-[360px] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#7de3ff]" />
            <span className="text-sm text-[#858ba8]">Community Goals werden geladen …</span>
          </div>
        </div>
    );
  }

  if (error) {
    return (
        <div className="space-y-4 pb-8">
          <SettingsPageHeader
              heading="Community Goals"
              description="Gemeinsame Ziele erstellen, Fortschritte verfolgen und Belohnungen vergeben."
              backTo={`/servers/${guildId}/modules/goals`}
              backLabel="Übersicht"
          />
          <div className="rounded-2xl border border-rose-500/25 bg-rose-500/[0.06] p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-rose-200">Die Ziele konnten nicht geladen werden.</p>
                <p className="mt-1 text-sm text-[#a6abc2]">{error}</p>
                <StyledButton variant="ghost" size="sm" onClick={() => void loadGoals()} className="mt-4 gap-2">
                  <RefreshCw className="h-4 w-4" /> Erneut versuchen
                </StyledButton>
              </div>
            </div>
          </div>
        </div>
    );
  }

  return (
      <div className="space-y-6 pb-10">
        <SettingsPageHeader
            heading="Community Goals"
            description="Erstelle gemeinsame Herausforderungen und belohne deine Community für erreichte Ziele."
            backTo={`/servers/${guildId}/modules/goals`}
            backLabel="Übersicht"
            actions={
              <StyledButton variant="primary" size="sm" onClick={() => setCreateOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" /> Neues Ziel
              </StyledButton>
            }
        />

        {feedback && (
            <div
                role="status"
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                    feedback.type === 'success'
                        ? 'border-emerald-500/25 bg-emerald-500/[0.07] text-emerald-200'
                        : 'border-rose-500/25 bg-rose-500/[0.07] text-rose-200'
                }`}
            >
              {feedback.type === 'success'
                  ? <CheckCircle2 className="h-4 w-4 shrink-0" />
                  : <AlertTriangle className="h-4 w-4 shrink-0" />}
              <span className="min-w-0 flex-1 text-sm">{feedback.message}</span>
              <button type="button" onClick={() => setFeedback(null)} className="rounded-md p-1 opacity-70 transition hover:bg-white/5 hover:opacity-100" aria-label="Meldung schließen">
                <X className="h-4 w-4" />
              </button>
            </div>
        )}

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Ziele insgesamt" value={goals.length} icon={<Target className="h-5 w-5" />} detail="In dieser Ansicht" tone="purple" />
          <StatCard label="Aktiv" value={activeCount} icon={<Activity className="h-5 w-5" />} detail="Laufen aktuell" tone="cyan" />
          <StatCard label="Pausiert" value={pausedCount} icon={<Pause className="h-5 w-5" />} detail="Warten auf Aktivierung" tone="amber" />
          <StatCard label="Abgeschlossen" value={finishedCount} icon={<Trophy className="h-5 w-5" />} detail="Erfolgreich beendet" tone="green" />
        </section>

        <div className="flex flex-col gap-3 rounded-2xl border border-[#292e46] bg-[#121625] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4b46c8]/15 text-[#9b97ff]">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#e4e8f7]">Zielverwaltung</p>
              <p className="text-xs text-[#858ba8]">Steuere, welche Ziele in der Liste angezeigt werden.</p>
            </div>
          </div>
          <label className="flex items-center gap-3 rounded-xl border border-[#292e46] bg-[#0e1220] px-3 py-2.5">
            <span className="text-sm text-[#c2c8dc]">Abgeschlossene anzeigen</span>
            <StyledSwitch checked={showFinished} onChange={setShowFinished} />
          </label>
        </div>

        {goals.length === 0 ? (
            <SettingsCard>
              <ModuleEmptyState
                  icon={<Target className="h-10 w-10" />}
                  title={showFinished ? 'Keine Ziele gefunden' : 'Noch keine Community Goals'}
                  description={showFinished
                      ? 'Für diese Ansicht gibt es aktuell keine Ziele.'
                      : 'Starte eine gemeinsame Herausforderung und bring deine Community näher zusammen.'}
                  action={
                    <StyledButton variant="primary" size="sm" onClick={() => setCreateOpen(true)} className="gap-2">
                      <Plus className="h-4 w-4" /> Erstes Ziel erstellen
                    </StyledButton>
                  }
              />
            </SettingsCard>
        ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 px-1">
                <div>
                  <h2 className="text-sm font-semibold text-[#e2e6f5]">Deine Ziele</h2>
                  <p className="mt-0.5 text-xs text-[#7f86a3]">{goals.length} {goals.length === 1 ? 'Ziel' : 'Ziele'} in der Liste</p>
                </div>
                <button
                    type="button"
                    onClick={() => void loadGoals(false)}
                    className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#aeb5ce] transition hover:bg-white/[0.04] hover:text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Aktualisieren
                </button>
              </div>

              {goals.map((goal) => {
                const hasProgress = Boolean(goal.conditions?.some((condition) => condition.current !== undefined));
                const overallProgress = goal.conditions?.length
                    ? goal.conditions.reduce((sum, condition) => sum + getProgress(condition.current, condition.target), 0) / goal.conditions.length
                    : 0;
                const status = goal.finished
                    ? { label: 'Abgeschlossen', className: 'border-[#454b65] bg-[#252b40] text-[#b8bfd5]', dot: 'bg-[#858ba8]' }
                    : goal.active
                        ? { label: 'Aktiv', className: 'border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-300', dot: 'bg-emerald-400' }
                        : { label: 'Pausiert', className: 'border-amber-500/20 bg-amber-500/[0.08] text-amber-300', dot: 'bg-amber-400' };

                return (
                    <SettingsCard key={goal.id} size="sm" className="group transition-colors hover:border-[#454b69]">
                      <div className="space-y-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex min-w-0 items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#4b46c8]/25 bg-[#4b46c8]/10 text-[#9b97ff]">
                              <Target className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="truncate text-sm font-semibold text-[#edf0fb]">#{getChannelName(goal.channel_id)}</h3>
                                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${status.className}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                                  {status.label}
                          </span>
                              </div>
                              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#858ba8]">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="h-3.5 w-3.5" />
                            Bis {formatDate(goal.ends_at)}
                          </span>
                                <span className="inline-flex items-center gap-1.5">
                            <Gift className="h-3.5 w-3.5" />
                                  {goal.reward_role_id || goal.reward_text ? 'Belohnung hinterlegt' : 'Keine Belohnung'}
                          </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1 self-end sm:self-start">
                            {!goal.finished && (
                                <button
                                    type="button"
                                    onClick={() => void handleToggleActive(goal.id, !goal.active)}
                                    disabled={toggling === goal.id}
                                    title={goal.active ? 'Ziel pausieren' : 'Ziel aktivieren'}
                                    aria-label={goal.active ? 'Ziel pausieren' : 'Ziel aktivieren'}
                                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#30364f] bg-[#171c2d] px-3 text-xs font-medium text-[#b9c1d9] transition hover:border-[#5b56ce]/50 hover:bg-[#4b46c8]/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {toggling === goal.id
                                      ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                      : goal.active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                                  <span>{goal.active ? 'Pausieren' : 'Aktivieren'}</span>
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(goal.id)}
                                title="Ziel löschen"
                                aria-label="Ziel löschen"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-[#858ba8] transition hover:border-rose-500/20 hover:bg-rose-500/[0.08] hover:text-rose-300"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        {goal.conditions && goal.conditions.length > 0 && (
                            <div className="rounded-xl border border-[#292f48] bg-[#101523] p-3.5">
                              <div className="mb-3 flex items-center justify-between gap-3">
                                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#9299b5]">Fortschritt</p>
                                {hasProgress && (
                                    <span className="text-xs font-semibold tabular-nums text-[#bfc7e1]">{Math.round(overallProgress)}%</span>
                                )}
                              </div>
                              <div className="space-y-3">
                                {goal.conditions.map((condition, index) => {
                                  const progress = getProgress(condition.current, condition.target);
                                  const conditionLabel = CONDITION_TYPES.find((item) => item.value === condition.type)?.label || condition.type;
                                  return (
                                      <div key={`${condition.type}-${index}`} className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-3 text-xs">
                                          <span className="text-[#c5cbe0]">{conditionLabel}</span>
                                          <span className="shrink-0 tabular-nums text-[#8e96b2]">
                                  {condition.current !== undefined
                                      ? `${condition.current.toLocaleString('de-DE')} / ${condition.target.toLocaleString('de-DE')}`
                                      : `Ziel: ${condition.target.toLocaleString('de-DE')}`}
                                </span>
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-[#242a40]">
                                          <div
                                              className="h-full rounded-full bg-gradient-to-r from-[#4b46c8] to-[#7de3ff] transition-[width] duration-500"
                                              style={{ width: `${progress}%` }}
                                          />
                                        </div>
                                      </div>
                                  );
                                })}
                              </div>
                            </div>
                        )}

                        {(goal.reward_role_id || goal.reward_text) && (
                            <div className="flex flex-wrap items-start gap-x-5 gap-y-2 border-t border-[#282e45] pt-3">
                              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#aeb5cc]">
                                <Trophy className="h-4 w-4 text-amber-300" />
                                <span>Belohnung</span>
                              </div>
                              {goal.reward_role_id && (
                                  <span className="rounded-lg border border-[#343b57] bg-[#1a2032] px-2.5 py-1 text-xs text-[#cbd2e7]">
                          Rolle: {getRoleName(goal.reward_role_id)}
                        </span>
                              )}
                              {goal.reward_text && <span className="text-xs leading-6 text-[#aeb5cc]">{goal.reward_text}</span>}
                            </div>
                        )}
                      </div>
                    </SettingsCard>
                );
              })}
            </div>
        )}

        {createOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
              <button
                  type="button"
                  aria-label="Dialog schließen"
                  className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm"
                  onClick={() => !creating && setCreateOpen(false)}
              />
              <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="create-goal-title"
                  className="relative z-10 my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[#343a56] bg-[#141929] shadow-[0_24px_90px_rgba(0,0,0,0.55)]"
              >
                <div className="border-b border-[#2a3048] bg-gradient-to-r from-[#4b46c8]/15 via-transparent to-[#7de3ff]/[0.06] px-5 py-5 sm:px-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7771ed]/25 bg-[#4b46c8]/15 text-[#aaa6ff]">
                        <Target className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 id="create-goal-title" className="text-base font-semibold text-white">Neues Community Goal</h2>
                        <p className="mt-1 text-xs leading-5 text-[#9299b5]">Lege fest, wo das Ziel angezeigt wird, was erreicht werden soll und welche Belohnung wartet.</p>
                      </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => !creating && setCreateOpen(false)}
                        disabled={creating}
                        className="rounded-lg p-2 text-[#858ba8] transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
                        aria-label="Dialog schließen"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="max-h-[calc(100vh-220px)] space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
                  <FormSection number="01" title="Grundlagen" description="Wähle den Kanal und den Zeitpunkt, zu dem die Herausforderung endet.">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormField label="Zielkanal" required>
                        <ModuleChannelSelect
                            items={textChannelResources}
                            value={createChannelId}
                            onChange={setCreateChannelId}
                            placeholder="Kanal auswählen …"
                        />
                      </FormField>
                      <FormField label="Endzeitpunkt" required>
                        <ModuleTextInput
                            type="datetime-local"
                            value={createEndsAt}
                            onChange={(event) => setCreateEndsAt(event.target.value)}
                        />
                      </FormField>
                    </div>
                  </FormSection>

                  <FormSection number="02" title="Zielbedingungen" description="Definiere, welche Leistung die Community gemeinsam erreichen soll.">
                    <div className="space-y-3">
                      {createConditions.map((condition, index) => (
                          <div key={index} className="flex flex-col gap-3 rounded-xl border border-[#30364f] bg-[#101523] p-3 sm:flex-row sm:items-center">
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#4b46c8]/15 text-lg">
                                {CONDITION_TYPES.find((item) => item.value === condition.type)?.icon || '🎯'}
                              </div>
                              <div className="min-w-0 flex-1">
                                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#858ba8]">Bedingung</label>
                                <select
                                    value={condition.type}
                                    onChange={(event) => {
                                      const updated = [...createConditions];
                                      updated[index] = { ...updated[index], type: event.target.value };
                                      setCreateConditions(updated);
                                    }}
                                    className="h-10 w-full rounded-lg border border-[#343a55] bg-[#191f31] px-3 text-sm text-white outline-none transition focus:border-[#7771ed]"
                                >
                                  {CONDITION_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                                </select>
                              </div>
                            </div>
                            <div className="w-full sm:w-40">
                              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#858ba8]">Zielwert</label>
                              <ModuleTextInput
                                  type="number"
                                  min={1}
                                  value={String(condition.target)}
                                  onChange={(event) => {
                                    const updated = [...createConditions];
                                    updated[index] = { ...updated[index], target: Math.max(1, Number(event.target.value) || 1) };
                                    setCreateConditions(updated);
                                  }}
                                  placeholder="z. B. 1000"
                              />
                            </div>
                            {createConditions.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => setCreateConditions(createConditions.filter((_, itemIndex) => itemIndex !== index))}
                                    className="flex h-9 w-9 shrink-0 items-center justify-center self-end rounded-lg text-[#858ba8] transition hover:bg-rose-500/10 hover:text-rose-300 sm:self-center"
                                    aria-label="Bedingung entfernen"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                            )}
                          </div>
                      ))}
                      <button
                          type="button"
                          onClick={() => setCreateConditions([...createConditions, { type: 'messages', target: 1000 }])}
                          className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-[#8c87ff] transition hover:bg-[#4b46c8]/10 hover:text-[#b6b3ff]"
                      >
                        <Plus className="h-3.5 w-3.5" /> Weitere Bedingung
                      </button>
                    </div>
                  </FormSection>

                  <FormSection number="03" title="Belohnung" description="Optional kannst du eine Rolle und einen zusätzlichen Belohnungstext vergeben.">
                    <div className="space-y-4">
                      <FormField label="Belohnungsrolle">
                        <DiscordSelect
                            kind="role"
                            items={roleEntities}
                            value={createRewardRoleId}
                            onChange={setCreateRewardRoleId}
                            placeholder="Keine Rolle ausgewählt"
                        />
                      </FormField>
                      <FormField label="Belohnungstext">
                        <ModuleTextInput
                            value={createRewardText}
                            onChange={(event) => setCreateRewardText(event.target.value)}
                            placeholder="z. B. Exklusive Community-Belohnung"
                        />
                      </FormField>
                    </div>
                  </FormSection>
                </div>

                <div className="flex flex-col-reverse gap-2 border-t border-[#2a3048] bg-[#111625] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <p className="text-[11px] text-[#737b99]">Pflichtfelder sind mit * gekennzeichnet.</p>
                  <div className="flex items-center justify-end gap-2">
                    <StyledButton
                        variant="ghost"
                        size="sm"
                        onClick={() => { setCreateOpen(false); resetCreateForm(); }}
                        disabled={creating}
                    >
                      Abbrechen
                    </StyledButton>
                    <StyledButton
                        variant="primary"
                        size="sm"
                        onClick={() => void handleCreate()}
                        loading={creating}
                        disabled={!createChannelId || !createEndsAt || createConditions.length === 0 || createConditions.some((condition) => condition.target <= 0)}
                        className="gap-2"
                    >
                      <Check className="h-4 w-4" /> Ziel erstellen
                    </StyledButton>
                  </div>
                </div>
              </div>
            </div>
        )}

        <AstraConfirmDialog
            open={!!deleteTarget}
            title="Community Goal löschen"
            description="Möchtest du dieses Ziel wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden."
            confirmLabel="Endgültig löschen"
            loading={deleting}
            onConfirm={handleDelete}
            onCancel={() => setDeleteTarget(null)}
        />
      </div>
  );
};

type StatCardProps = {
  label: string;
  value: number;
  detail: string;
  icon: React.ReactNode;
  tone: 'purple' | 'cyan' | 'amber' | 'green';
};

const StatCard: React.FC<StatCardProps> = ({ label, value, detail, icon, tone }) => {
  const tones = {
    purple: 'border-[#655fe0]/20 bg-[#655fe0]/10 text-[#aaa6ff]',
    cyan: 'border-[#7de3ff]/20 bg-[#7de3ff]/10 text-[#7de3ff]',
    amber: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
    green: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
  };

  return (
      <div className="rounded-2xl border border-[#292f47] bg-[#141a2a] p-4 transition-colors hover:border-[#3a4261]">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#9299b5]">{label}</span>
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${tones[tone]}`}>{icon}</div>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <span className="text-2xl font-semibold tracking-tight text-white tabular-nums">{value}</span>
          <span className="pb-1 text-[11px] text-[#737b99]">{detail}</span>
        </div>
      </div>
  );
};

const FormSection: React.FC<{
  number: string;
  title: string;
  description: string;
  children: React.ReactNode;
}> = ({ number, title, description, children }) => (
    <section className="space-y-3">
      <div className="flex items-start gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#5c57d2]/25 bg-[#4b46c8]/10 text-[10px] font-bold text-[#aaa6ff]">{number}</span>
        <div>
          <h3 className="text-sm font-semibold text-[#e6e9f7]">{title}</h3>
          <p className="mt-0.5 text-xs leading-5 text-[#858ba8]">{description}</p>
        </div>
      </div>
      <div className="pl-0 sm:pl-10">{children}</div>
    </section>
);

const FormField: React.FC<{
  label: string;
  required?: boolean;
  children: React.ReactNode;
}> = ({ label, required, children }) => (
    <div className="min-w-0 space-y-1.5">
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#9299b5]">
        {label}{required && <span className="ml-1 text-[#7de3ff]">*</span>}
      </label>
      {children}
    </div>
);

export default GoalsPage;
