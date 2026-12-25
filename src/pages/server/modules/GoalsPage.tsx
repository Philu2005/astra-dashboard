import React, { useCallback, useEffect, useMemo, useState, useId } from 'react';
import { useParams } from 'react-router-dom';
import {
  Activity, AlertTriangle, CalendarClock, Check, CheckCircle2, Clock3, Edit3, Gift,
  Loader2, Pause, Play, Plus, RefreshCw, Target, Trash2, Trophy, X, Sparkles, StopCircle,
} from 'lucide-react';

import { goalsApi, type CommunityGoal, type GoalConditionInput, type GoalConditionType, type GoalPayload } from '@/services/goals-api';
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

const CONDITION_TYPES: { value: GoalConditionType; label: string; icon: string; hint: string }[] = [
  { value: 'messages', label: 'Nachrichten', icon: '💬', hint: 'Nachrichten im Server' },
  { value: 'voice_minutes', label: 'Voice-Minuten', icon: '🔊', hint: 'Gemeinsame Zeit in Sprachkanälen' },
  { value: 'xp', label: 'XP', icon: '✨', hint: 'Gesammelte Erfahrungspunkte' },
  { value: 'levelups', label: 'Level-Ups', icon: '⬆️', hint: 'Erreichte Level-Aufstiege' },
  { value: 'new_users', label: 'Neue Mitglieder', icon: '👥', hint: 'Beigetretene Mitglieder' },
  { value: 'ban_free', label: 'Ban-freie Tage', icon: '🕊️', hint: 'Aufeinanderfolgende Tage ohne Bann' },
  { value: 'commands_used', label: 'Befehle', icon: '⚡', hint: 'Ausgeführte Slash-Commands' },
];

type Feedback = { type: 'success' | 'error'; message: string };
type GoalForm = { channelId: string; endsAt: string; rewardRoleId: string; rewardText: string; conditions: GoalConditionInput[] };
const emptyForm = (): GoalForm => ({ channelId: '', endsAt: '', rewardRoleId: '', rewardText: '', conditions: [{ type: 'messages', target: 1000 }] });

const toMillis = (value: string | number | undefined) => {
  if (!value) return NaN;
  if (typeof value === 'number') return value < 1_000_000_000_000 ? value * 1000 : value;
  const numeric = Number(value);
  if (Number.isFinite(numeric) && numeric > 0) return numeric < 1_000_000_000_000 ? numeric * 1000 : numeric;
  return new Date(value).getTime();
};

const toLocalInput = (value: string | number | undefined) => {
  const millis = toMillis(value);
  if (!Number.isFinite(millis)) return '';
  const date = new Date(millis);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

const formatDate = (value: string | number | undefined) => {
  const millis = toMillis(value);
  if (!Number.isFinite(millis)) return 'Kein Endzeitpunkt';
  return new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(millis);
};

const percent = (current: number | undefined, target: number) => !target || target <= 0 ? 0 : Math.min(100, Math.max(0, ((current || 0) / target) * 100));

const GoalsPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [goals, setGoals] = useState<CommunityGoal[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [roles, setRoles] = useState<GuildRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [showFinished, setShowFinished] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<CommunityGoal | null>(null);
  const [form, setForm] = useState<GoalForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [busyGoal, setBusyGoal] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [finishTarget, setFinishTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [finishing, setFinishing] = useState(false);

  const { textChannelResources } = useChannelResources(channels, categories);
  const roleEntities = useMemo(() => roles.filter((role) => role.name !== '@everyone').map((role) => ({ id: role.id, name: role.name, type: 0, color: role.color })), [roles]);

  const loadGoals = useCallback(async (showLoader = true) => {
    if (!guildId) return;
    if (showLoader) setLoading(true);
    setError(null);
    try {
      const [goalData, channelData, categoryData, roleData] = await Promise.all([
        goalsApi.getGoals(guildId, showFinished),
        serversApi.getChannels(guildId),
        serversApi.getCategories(guildId),
        serversApi.getRoles(guildId),
      ]);
      setGoals(goalData.goals || []);
      setChannels(channelData.channels || []);
      setCategories(categoryData.categories || []);
      setRoles(roleData.roles || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Community Goals konnten nicht geladen werden.');
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [guildId, showFinished]);

  useEffect(() => { void loadGoals(); }, [loadGoals]);

  // Refresh only goal data every 10 seconds; channel and role resources stay untouched.
  useEffect(() => {
    if (!guildId) return;
    let inFlight = false;
    const refreshProgress = async () => {
      if (inFlight || document.visibilityState === 'hidden') return;
      inFlight = true;
      try {
        const data = await goalsApi.getGoals(guildId, showFinished);
        setGoals(data.goals || []);
      } catch {
        // Keep the last known progress visible if a background refresh temporarily fails.
      } finally {
        inFlight = false;
      }
    };
    const timer = window.setInterval(() => { void refreshProgress(); }, 10_000);
    return () => window.clearInterval(timer);
  }, [guildId, showFinished]);

  const resetForm = () => { setForm(emptyForm()); setEditingGoal(null); };
  const openCreate = () => { resetForm(); setFormOpen(true); };
  const openEdit = (goal: CommunityGoal) => {
    setEditingGoal(goal);
    setForm({
      channelId: goal.channel_id || '',
      endsAt: toLocalInput(goal.ends_at),
      rewardRoleId: goal.reward_role_id || '',
      rewardText: goal.reward_text || '',
      conditions: goal.conditions.map(({ type, target }) => ({ type, target })),
    });
    setFormOpen(true);
  };

  const updateCondition = (index: number, patch: Partial<GoalConditionInput>) => {
    setForm((current) => ({ ...current, conditions: current.conditions.map((condition, i) => i === index ? { ...condition, ...patch } : condition) }));
  };

  const handleSave = async () => {
    if (!guildId || !form.channelId || !form.endsAt || form.conditions.length === 0) return;
    const endDate = new Date(form.endsAt);
    if (Number.isNaN(endDate.getTime()) || endDate.getTime() <= Date.now()) {
      setFeedback({ type: 'error', message: 'Der Endzeitpunkt muss in der Zukunft liegen.' });
      return;
    }
    const uniqueTypes = new Set(form.conditions.map((condition) => condition.type));
    if (uniqueTypes.size !== form.conditions.length || form.conditions.some((condition) => !Number.isSafeInteger(condition.target) || condition.target <= 0)) {
      setFeedback({ type: 'error', message: 'Jede Bedingung darf nur einmal vorkommen und benötigt einen positiven ganzzahligen Zielwert.' });
      return;
    }
    const payload: GoalPayload = {
      channel_id: form.channelId,
      ends_at: endDate.toISOString(),
      conditions: form.conditions,
      ...(form.rewardRoleId ? { reward_role_id: form.rewardRoleId } : {}),
      ...(form.rewardText.trim() ? { reward_text: form.rewardText.trim() } : {}),
    };
    try {
      setSaving(true); setFeedback(null);
      if (editingGoal) {
        await goalsApi.updateGoal(guildId, editingGoal.id, payload);
        setFeedback({ type: 'success', message: 'Community Goal wurde aktualisiert.' });
      } else {
        await goalsApi.createGoal(guildId, payload);
        setFeedback({ type: 'success', message: 'Community Goal wurde erstellt.' });
      }
      setFormOpen(false); resetForm(); await loadGoals(false);
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Das Ziel konnte nicht gespeichert werden.' });
    } finally { setSaving(false); }
  };

  const handleToggle = async (goal: CommunityGoal) => {
    if (!guildId) return;
    try {
      setBusyGoal(goal.id); setFeedback(null);
      await goalsApi.setActive(guildId, goal.id, !goal.active);
      await loadGoals(false);
      setFeedback({ type: 'success', message: goal.active ? 'Ziel wurde pausiert.' : 'Ziel wurde fortgesetzt.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Status konnte nicht geändert werden.' });
    } finally { setBusyGoal(null); }
  };

  const handleFinish = async () => {
    if (!guildId || !finishTarget) return;
    try {
      setFinishing(true); await goalsApi.finishGoal(guildId, finishTarget);
      setFinishTarget(null); await loadGoals(false);
      setFeedback({ type: 'success', message: 'Community Goal wurde beendet und archiviert.' });
    } catch (err) { setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Ziel konnte nicht beendet werden.' }); }
    finally { setFinishing(false); }
  };

  const handleDelete = async () => {
    if (!guildId || !deleteTarget) return;
    try {
      setDeleting(true); await goalsApi.deleteGoal(guildId, deleteTarget);
      setDeleteTarget(null); await loadGoals(false);
      setFeedback({ type: 'success', message: 'Community Goal wurde endgültig gelöscht.' });
    } catch (err) { setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Ziel konnte nicht gelöscht werden.' }); }
    finally { setDeleting(false); }
  };

  const channelName = (id: string) => channels.find((channel) => channel.id === id)?.name || `#${id}`;
  const roleName = (id: string) => roles.find((role) => role.id === id)?.name || id;
  const isGoalFinished = (goal: CommunityGoal) =>
      Boolean(goal.finished || ['completed', 'expired', 'cancelled'].includes(goal.status));
  const activeCount = goals.filter((goal) => !isGoalFinished(goal) && (goal.status === 'active' || goal.active)).length;
  const pausedCount = goals.filter((goal) => !isGoalFinished(goal) && (goal.status === 'paused' || !goal.active)).length;
  const successfulCount = goals.filter((goal) => goal.status === 'completed').length;
  const completedCount = goals.filter(isGoalFinished).length;

  if (loading) return <div className="flex min-h-[360px] items-center justify-center"><div className="flex flex-col items-center gap-3"><Loader2 className="h-8 w-8 animate-spin text-[#7de3ff]" /><span className="text-sm text-[#858ba8]">Community Goals werden geladen …</span></div></div>;

  if (error) return (
      <div className="space-y-4 pb-8">
        <SettingsPageHeader heading="Community Goals" description="Gemeinsame Herausforderungen verwalten und Fortschritte verfolgen." backTo={`/servers/${guildId}/modules/goals`} backLabel="Übersicht" />
        <div className="rounded-2xl border border-rose-500/25 bg-rose-500/[0.06] p-6"><div className="flex items-start gap-3"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" /><div className="min-w-0 flex-1"><p className="font-medium text-rose-200">Die Ziele konnten nicht geladen werden.</p><p className="mt-1 text-sm text-[#a6abc2]">{error}</p><StyledButton variant="ghost" size="sm" onClick={() => void loadGoals()} className="mt-4" leftIcon={<RefreshCw />}>Erneut versuchen</StyledButton></div></div></div>
      </div>
  );

  return (
      <div className="space-y-6 pb-10">
        <SettingsPageHeader heading="Community Goals" description="Erstelle serverweite Herausforderungen, verfolge jeden Fortschritt und verwalte Belohnungen zentral." backTo={`/servers/${guildId}/modules/goals`} backLabel="Übersicht" actions={<StyledButton variant="primary" size="sm" onClick={openCreate} leftIcon={<Plus />}>Neues Ziel</StyledButton>} />

        {feedback && <div role="status" className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${feedback.type === 'success' ? 'border-emerald-500/25 bg-emerald-500/[0.07] text-emerald-200' : 'border-rose-500/25 bg-rose-500/[0.07] text-rose-200'}`}>{feedback.type === 'success' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertTriangle className="h-4 w-4 shrink-0" />}{feedback.message}<button className="ml-auto text-current/70 hover:text-current" onClick={() => setFeedback(null)} aria-label="Hinweis schließen"><X className="h-4 w-4" /></button></div>}

        <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard label="Gesamt" value={goals.length} detail="Gespeicherte Ziele" icon={<Target />} tone="purple" />
          <StatCard label="Aktiv" value={activeCount} detail="Laufen aktuell" icon={<Activity />} tone="cyan" />
          <StatCard label="Pausiert" value={pausedCount} detail="Warten auf Fortsetzung" icon={<Pause />} tone="amber" />
          <StatCard label="Abgeschlossen" value={completedCount} detail={`${successfulCount} erfolgreich`} icon={<Trophy />} tone="green" />
        </section>

        <div className="flex flex-col gap-3 rounded-2xl border border-[#292e46] bg-[#121625] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4b46c8]/15 text-[#9b97ff]"><Clock3 className="h-4 w-4" /></div><div><p className="text-sm font-medium text-[#e4e8f7]">Goal-Archiv</p><p className="text-xs text-[#858ba8]">Abgeschlossene und abgelaufene Ziele bleiben dauerhaft gespeichert.</p></div></div>
          <label className="flex items-center gap-3 rounded-xl border border-[#292e46] bg-[#0e1220] px-3 py-2.5"><span className="text-sm text-[#c2c8dc]">Archiv anzeigen</span><StyledSwitch checked={showFinished} onChange={setShowFinished} /></label>
        </div>

        {goals.length === 0 ? <SettingsCard><ModuleEmptyState icon={<Target className="h-10 w-10" />} title={showFinished ? 'Noch keine Community Goals' : 'Keine aktiven Ziele'} description="Starte eine gemeinsame Herausforderung mit mehreren Bedingungen und optionalen Rollenbelohnungen." action={<StyledButton variant="primary" size="sm" onClick={openCreate} leftIcon={<Plus />}>Erstes Ziel erstellen</StyledButton>} /></SettingsCard> : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 px-1"><div><h2 className="text-sm font-semibold text-[#e2e6f5]">Deine Ziele</h2><p className="mt-0.5 text-xs text-[#7f86a3]">{goals.length} gespeicherte {goals.length === 1 ? 'Herausforderung' : 'Herausforderungen'}</p></div><button type="button" onClick={() => void loadGoals(false)} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#aeb5ce] transition hover:bg-white/[0.04] hover:text-white"><RefreshCw className="h-3.5 w-3.5" /> Aktualisieren</button></div>
              {goals.map((goal) => {
                const finished = isGoalFinished(goal);
                const status = finished
                    ? { label: 'Abgeschlossen', color: 'border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-300', dot: 'bg-emerald-400' }
                    : goal.active ? { label: 'Aktiv', color: 'border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-300', dot: 'bg-emerald-400' } : { label: 'Pausiert', color: 'border-amber-500/20 bg-amber-500/[0.08] text-amber-300', dot: 'bg-amber-400' };
                const progress = goal.conditions.length ? goal.conditions.reduce((sum, item) => sum + percent(item.current ?? item.progress, item.target), 0) / goal.conditions.length : 0;
                return (
                    <SettingsCard key={goal.id} size="sm" className="group transition-colors hover:border-[#454b69]">
                      <div className="space-y-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex min-w-0 items-start gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#4b46c8]/25 bg-[#4b46c8]/10 text-[#9b97ff]"><Target className="h-5 w-5" /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="truncate text-sm font-semibold text-[#edf0fb]">#{channelName(goal.channel_id)}</h3><span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${status.color}`}><span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />{status.label}</span></div><div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#858ba8]"><span className="inline-flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5" />Endet {formatDate(goal.ends_at)}</span><span className="inline-flex items-center gap-1.5"><Gift className="h-3.5 w-3.5" />{goal.reward_role_id || goal.reward_text ? 'Belohnung konfiguriert' : 'Keine Belohnung'}</span></div></div></div>
                          <div className="flex flex-wrap items-center gap-1 self-end sm:self-start">
                            {!finished && <><button type="button" onClick={() => openEdit(goal)} className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#30364f] bg-[#171c2d] px-3 text-xs font-medium text-[#b9c1d9] transition hover:border-[#5b56ce]/50 hover:bg-[#4b46c8]/10 hover:text-white"><Edit3 className="h-3.5 w-3.5" />Bearbeiten</button><button type="button" onClick={() => void handleToggle(goal)} disabled={busyGoal === goal.id} className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#30364f] bg-[#171c2d] px-3 text-xs font-medium text-[#b9c1d9] transition hover:border-[#5b56ce]/50 hover:bg-[#4b46c8]/10 hover:text-white disabled:opacity-50">{busyGoal === goal.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : goal.active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}{goal.active ? 'Pausieren' : 'Fortsetzen'}</button><button type="button" onClick={() => setFinishTarget(goal.id)} title="Ziel beenden" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-[#858ba8] transition hover:border-amber-500/20 hover:bg-amber-500/[0.08] hover:text-amber-300"><StopCircle className="h-4 w-4" /></button></>}
                            <button type="button" onClick={() => setDeleteTarget(goal.id)} title="Ziel endgültig löschen" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-[#858ba8] transition hover:border-rose-500/20 hover:bg-rose-500/[0.08] hover:text-rose-300"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </div>

                        <div className="rounded-xl border border-[#292f48] bg-[#101523] p-3.5"><div className="overflow-hidden rounded-2xl border border-[#303753] bg-[linear-gradient(135deg,rgba(75,70,200,0.10),rgba(16,21,35,0.96)_48%,rgba(125,227,255,0.045))] p-4 sm:p-5">
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-4">
                              <ProgressRing value={progress} />
                              <div>
                                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9299b5]">Gesamtfortschritt</p>
                                <p className="mt-1 text-xl font-semibold tracking-tight text-white">{Math.round(progress)}<span className="ml-0.5 text-sm text-[#9ba4c0]">%</span></p>
                                <p className="mt-1 text-xs text-[#858ba8]">{goal.conditions.filter((item) => percent(item.current ?? item.progress, item.target) >= 100).length} von {goal.conditions.length} Bedingungen abgeschlossen</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 self-start rounded-xl border border-white/[0.06] bg-[#0c1120]/60 px-3 py-2 sm:self-center">
                              <span className={`h-2 w-2 rounded-full ${finished ? 'bg-emerald-400' : goal.active ? 'bg-[#7de3ff] shadow-[0_0_10px_rgba(125,227,255,0.7)]' : 'bg-amber-400'}`} />
                              <span className="text-xs font-medium text-[#c5cce1]">{finished ? 'Endstand' : goal.active ? 'Live-Fortschritt' : 'Fortschritt gespeichert'}</span>
                            </div>
                          </div>
                          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {goal.conditions.map((condition) => {
                              const meta = CONDITION_TYPES.find((item) => item.value === condition.type);
                              const current = condition.current ?? condition.progress ?? 0;
                              const value = percent(current, condition.target);
                              const reached = value >= 100;
                              return (
                                  <div key={condition.type} className={`rounded-xl border p-3.5 transition-colors ${reached ? 'border-emerald-500/25 bg-emerald-500/[0.055]' : 'border-[#2b334d] bg-[#101625]/80'}`}>
                                    <div className="flex items-start justify-between gap-3">
                                      <div className="flex min-w-0 items-center gap-2.5">
                                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base ${reached ? 'bg-emerald-500/10' : 'bg-[#4b46c8]/15'}`}>{reached ? <CheckCircle2 className="h-4 w-4 text-emerald-300" /> : meta?.icon || '🎯'}</span>
                                        <div className="min-w-0"><p className="truncate text-xs font-semibold text-[#dce2f4]">{meta?.label || condition.type}</p><p className="mt-0.5 text-[10px] text-[#7f89a7]">{reached ? 'Zielwert erreicht' : 'Noch ausstehend'}</p></div>
                                      </div>
                                      <span className={`shrink-0 text-sm font-semibold tabular-nums ${reached ? 'text-emerald-300' : 'text-[#cbd4ed]'}`}>{Math.round(value)}%</span>
                                    </div>
                                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#252d45]">
                                      <div className={`h-full rounded-full transition-[width] duration-700 ease-out ${reached ? 'bg-gradient-to-r from-emerald-500 to-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.22)]' : 'bg-gradient-to-r from-[#5a55d6] via-[#7772e8] to-[#7de3ff]'}`} style={{ width: `${value}%` }} />
                                    </div>
                                    <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                                      <span className="tabular-nums text-[#a0a9c3]"><strong className="font-semibold text-[#e0e6f7]">{current.toLocaleString('de-DE')}</strong> / {condition.target.toLocaleString('de-DE')}</span>
                                      {reached && <span className="inline-flex items-center gap-1 font-medium text-emerald-300"><Check className="h-3 w-3" /> Erreicht</span>}
                                    </div>
                                  </div>
                              );
                            })}
                          </div>
                        </div>{(goal.reward_role_id || goal.reward_text) && <div className="flex flex-wrap items-start gap-x-5 gap-y-2 border-t border-[#282e45] pt-3"><div className="inline-flex items-center gap-2 text-xs font-medium text-[#aeb5cc]"><Trophy className="h-4 w-4 text-amber-300" /><span>Belohnung</span></div>{goal.reward_role_id && <span className="rounded-lg border border-[#343b57] bg-[#1a2032] px-2.5 py-1 text-xs text-[#cbd2e7]">Rolle: {roleName(goal.reward_role_id)}</span>}{goal.reward_text && <span className="text-xs leading-6 text-[#aeb5cc]">{goal.reward_text}</span>}{goal.reward_granted && <span className="rounded-lg border border-emerald-500/20 bg-emerald-500/[0.08] px-2.5 py-1 text-xs text-emerald-300">Rolle vergeben</span>}</div>}
                        </div>
                      </div>
                    </SettingsCard>
                );
              })}
            </div>
        )}

        {formOpen && <GoalFormDialog form={form} setForm={setForm} updateCondition={updateCondition} channels={textChannelResources} roles={roleEntities} editing={Boolean(editingGoal)} saving={saving} onClose={() => { if (!saving) { setFormOpen(false); resetForm(); } }} onSave={() => void handleSave()} />}
        <AstraConfirmDialog open={Boolean(finishTarget)} title="Community Goal beenden" description="Das Ziel wird beendet und dauerhaft im Archiv gespeichert. Der aktuelle Fortschritt bleibt erhalten." confirmLabel="Jetzt beenden" loading={finishing} onConfirm={handleFinish} onCancel={() => setFinishTarget(null)} />
        <AstraConfirmDialog open={Boolean(deleteTarget)} title="Community Goal endgültig löschen" description="Möchtest du dieses Ziel und seine gesamte Historie wirklich unwiderruflich löschen?" confirmLabel="Endgültig löschen" loading={deleting} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
      </div>
  );
};

const GoalFormDialog: React.FC<{
  form: GoalForm; setForm: React.Dispatch<React.SetStateAction<GoalForm>>;
  updateCondition: (index: number, patch: Partial<GoalConditionInput>) => void;
  channels: React.ComponentProps<typeof ModuleChannelSelect>['items'];
  roles: Array<{ id: string; name: string; type: number; color?: number }>;
  editing: boolean; saving: boolean; onClose: () => void; onSave: () => void;
}> = ({ form, setForm, updateCondition, channels, roles, editing, saving, onClose, onSave }) => {
  const usedTypes = new Set(form.conditions.map((condition) => condition.type));
  const availableTypes = CONDITION_TYPES.filter((item) => !usedTypes.has(item.value));
  return (
      <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
        <button type="button" aria-label="Dialog schließen" className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-sm" onClick={onClose} />
        <div role="dialog" aria-modal="true" aria-labelledby="goal-dialog-title" className="relative z-10 my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-[#343a56] bg-[#141929] shadow-[0_24px_90px_rgba(0,0,0,0.55)]">
          <div className="border-b border-[#2a3048] bg-gradient-to-r from-[#4b46c8]/20 via-transparent to-[#7de3ff]/[0.08] px-5 py-5 sm:px-6"><div className="flex items-start justify-between gap-4"><div className="flex items-start gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7771ed]/25 bg-[#4b46c8]/15 text-[#aaa6ff]"><Target className="h-5 w-5" /></div><div><h2 id="goal-dialog-title" className="text-base font-semibold text-white">{editing ? 'Community Goal bearbeiten' : 'Neues Community Goal'}</h2><p className="mt-1 text-xs leading-5 text-[#9299b5]">Alle Einstellungen werden mit dem Bot synchronisiert und direkt in der Discord-Container-Nachricht aktualisiert.</p></div></div><button type="button" onClick={onClose} disabled={saving} className="rounded-lg p-2 text-[#858ba8] transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40" aria-label="Dialog schließen"><X className="h-4 w-4" /></button></div></div>
          <div className="max-h-[calc(100vh-220px)] space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
            <FormSection number="01" title="Grundlagen" description="Lege fest, wo das Goal veröffentlicht wird und wann es endet."><div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><FormField label="Zielkanal" required><ModuleChannelSelect items={channels} value={form.channelId} onChange={(value) => setForm((current) => ({ ...current, channelId: value }))} placeholder="Kanal auswählen …" /></FormField><FormField label="Endzeitpunkt" required><ModuleTextInput type="datetime-local" min={new Date(Date.now() + 60_000).toISOString().slice(0, 16)} value={form.endsAt} onChange={(event) => setForm((current) => ({ ...current, endsAt: event.target.value }))} /></FormField></div></FormSection>
            <FormSection number="02" title="Zielbedingungen" description="Kombiniere bis zu sieben messbare Community-Ziele. Alle Bedingungen müssen erfüllt sein, damit das Goal als geschafft gilt."><div className="space-y-3">{form.conditions.map((condition, index) => { const meta = CONDITION_TYPES.find((item) => item.value === condition.type); return <div key={condition.type} className="grid grid-cols-1 gap-3 rounded-xl border border-[#30364f] bg-[#101523] p-3 sm:grid-cols-[minmax(0,1fr)_150px_40px] sm:items-end"><div className="min-w-0"><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#858ba8]">Bedingung</label><div className="flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#4b46c8]/15 text-lg">{meta?.icon || '🎯'}</span><select value={condition.type} onChange={(event) => updateCondition(index, { type: event.target.value as GoalConditionType })} className="h-10 min-w-0 flex-1 rounded-lg border border-[#343a55] bg-[#191f31] px-3 text-sm text-white outline-none transition focus:border-[#7771ed]">{CONDITION_TYPES.filter((item) => item.value === condition.type || !usedTypes.has(item.value)).map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div><p className="mt-1.5 pl-12 text-[10px] text-[#737b99]">{meta?.hint}</p></div><div><label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#858ba8]">Zielwert</label><ModuleTextInput type="number" min={1} step={1} value={String(condition.target)} onChange={(event) => updateCondition(index, { target: Math.max(1, Math.floor(Number(event.target.value) || 1)) })} placeholder="z. B. 1000" /></div><button type="button" disabled={form.conditions.length <= 1} onClick={() => setForm((current) => ({ ...current, conditions: current.conditions.filter((_, itemIndex) => itemIndex !== index) }))} className="flex h-10 w-10 items-center justify-center self-end rounded-lg text-[#858ba8] transition hover:bg-rose-500/10 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-25" aria-label="Bedingung entfernen"><Trash2 className="h-4 w-4" /></button></div>; })}
              {availableTypes.length > 0 && form.conditions.length < 7 && <button type="button" onClick={() => setForm((current) => ({ ...current, conditions: [...current.conditions, { type: availableTypes[0].value, target: 100 }] }))} className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-[#8c87ff] transition hover:bg-[#4b46c8]/10 hover:text-[#b6b3ff]"><Plus className="h-3.5 w-3.5" /> Bedingung hinzufügen <span className="text-[#737b99]">({availableTypes.length} verfügbar)</span></button>}</div></FormSection>
            <FormSection number="03" title="Belohnungen" description="Optional kannst du eine Discord-Rolle vergeben und einen zusätzlichen Belohnungstext anzeigen."><div className="space-y-4"><FormField label="Belohnungsrolle"><DiscordSelect kind="role" items={roles} value={form.rewardRoleId} onChange={(value) => setForm((current) => ({ ...current, rewardRoleId: value }))} placeholder="Keine Rolle ausgewählt" /></FormField><FormField label="Belohnungstext"><ModuleTextInput value={form.rewardText} onChange={(event) => setForm((current) => ({ ...current, rewardText: event.target.value }))} placeholder="z. B. Exklusive Community-Belohnung" /></FormField></div></FormSection>
            <div className="rounded-xl border border-[#2d3653] bg-[#101a2b] p-3 text-xs leading-5 text-[#9ca8c5]"><div className="flex items-start gap-2"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#7de3ff]" /><p><strong className="text-[#dce7ff]">Astra Components V2:</strong> Nach dem Speichern wird die öffentliche Goal-Nachricht im gewählten Kanal als moderner Container veröffentlicht bzw. aktualisiert. Fortschritt und Abschlussstatus werden vom Bot dauerhaft synchronisiert.</p></div></div>
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-[#2a3048] bg-[#111625] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"><p className="text-[11px] text-[#737b99]">Mindestens eine Bedingung ist erforderlich.</p><div className="flex items-center justify-end gap-2"><StyledButton variant="ghost" size="sm" onClick={onClose} disabled={saving}>Abbrechen</StyledButton><StyledButton variant="primary" size="sm" onClick={onSave} loading={saving} disabled={!form.channelId || !form.endsAt || !form.conditions.length || form.conditions.some((item) => item.target <= 0)} leftIcon={<Check />}>{editing ? 'Änderungen speichern' : 'Goal erstellen'}</StyledButton></div></div>
        </div>
      </div>
  );
};

const ProgressRing: React.FC<{ value: number }> = ({ value }) => {
  const gradientId = useId();
  const radius = 27;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;
  return (
      <div className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center">
        <svg viewBox="0 0 64 64" className="h-[76px] w-[76px] -rotate-90" aria-hidden="true">
          <circle cx="32" cy="32" r={radius} fill="none" stroke="rgba(125,139,174,0.18)" strokeWidth="5" />
          <circle cx="32" cy="32" r={radius} fill="none" stroke={`url(#${gradientId})`} strokeWidth="5" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} className="transition-[stroke-dashoffset] duration-700 ease-out" />
          <defs><linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#655fe0" /><stop offset="100%" stopColor="#7de3ff" /></linearGradient></defs>
        </svg>
        <Target className="absolute h-5 w-5 text-[#d9ddff]" />
      </div>
  );
};

const StatCard: React.FC<{ label: string; value: number; detail: string; icon: React.ReactNode; tone: 'purple' | 'cyan' | 'amber' | 'green' }> = ({ label, value, detail, icon, tone }) => {
  const tones = { purple: 'border-[#655fe0]/20 bg-[#655fe0]/10 text-[#aaa6ff]', cyan: 'border-[#7de3ff]/20 bg-[#7de3ff]/10 text-[#7de3ff]', amber: 'border-amber-400/20 bg-amber-400/10 text-amber-300', green: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300' };
  return <div className="rounded-2xl border border-[#292f47] bg-[#141a2a] p-4 transition-colors hover:border-[#3a4261]"><div className="flex items-center justify-between gap-3"><span className="text-xs font-medium text-[#9299b5]">{label}</span><div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${tones[tone]}`}>{icon}</div></div><div className="mt-3 flex items-end justify-between gap-3"><span className="text-2xl font-semibold tracking-tight text-white tabular-nums">{value}</span><span className="pb-1 text-[11px] text-[#737b99]">{detail}</span></div></div>;
};

const FormSection: React.FC<{ number: string; title: string; description: string; children: React.ReactNode }> = ({ number, title, description, children }) => <section className="space-y-3"><div className="flex items-start gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#5c57d2]/25 bg-[#4b46c8]/10 text-[10px] font-bold text-[#aaa6ff]">{number}</span><div><h3 className="text-sm font-semibold text-[#e6e9f7]">{title}</h3><p className="mt-0.5 text-xs leading-5 text-[#858ba8]">{description}</p></div></div><div className="pl-0 sm:pl-10">{children}</div></section>;
const FormField: React.FC<{ label: string; required?: boolean; children: React.ReactNode }> = ({ label, required, children }) => <div className="min-w-0 space-y-1.5"><label className="block text-[11px] font-semibold uppercase tracking-wider text-[#9299b5]">{label}{required && <span className="ml-1 text-[#7de3ff]">*</span>}</label>{children}</div>;

export default GoalsPage;