import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, Target, Plus, Trash2, CheckCircle2, Play, Pause, Trophy, Calendar } from 'lucide-react';
import { goalsApi, type CommunityGoal, type CreateGoalPayload } from '@/services/goals-api';
import { serversApi, type GuildChannel, type GuildCategory, type GuildRole } from '@/services/servers-api';
import { useChannelResources } from '@/hooks/useChannelResources';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleEmptyState } from '@/components/module-ui/states';
import { ModuleChannelSelect } from '@/components/module-ui/ModuleChannelSelect';
import { ModuleTextInput, ModuleTextarea } from '@/components/module-ui/controls';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledSwitch } from '@/components/ui/StyledSwitch';
import DiscordSelect from '@/components/ui/DiscordSelect';

const CONDITION_TYPES = ['messages'] as const;

const GoalsPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [goals, setGoals] = useState<CommunityGoal[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [roles, setRoles] = useState<GuildRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [showFinished, setShowFinished] = useState(false);

  // Create dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [createChannelId, setCreateChannelId] = useState('');
  const [createEndsAt, setCreateEndsAt] = useState('');
  const [createRewardRoleId, setCreateRewardRoleId] = useState('');
  const [createRewardText, setCreateRewardText] = useState('');
  const [createConditions, setCreateConditions] = useState<{ type: string; target: number }[]>([{ type: 'messages', target: 1000 }]);
  const [creating, setCreating] = useState(false);

  // Delete
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Activate/Deactivate
  const [toggling, setToggling] = useState<string | null>(null);

  const { textChannelResources } = useChannelResources(channels, categories);
  const roleEntities = useMemo(
      () => roles.filter(r => r.name !== '@everyone').map(r => ({ id: r.id, name: r.name, type: 0, color: r.color })),
      [roles],
  );

  const loadGoals = async () => {
    if (!guildId) return;
    try {
      setLoading(true);
      const [goalsData, channelsData, catsData, rolesData] = await Promise.all([
        goalsApi.getGoals(guildId, showFinished),
        serversApi.getChannels(guildId),
        serversApi.getCategories(guildId),
        serversApi.getRoles(guildId),
      ]);
      setGoals(goalsData.goals || []);
      setChannels(channelsData.channels);
      setCategories(catsData.categories);
      setRoles(rolesData.roles);
      setError(null);
    } catch {
      setError('Ziele konnten nicht geladen werden.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadGoals(); }, [guildId, showFinished]);

  const handleCreate = async () => {
    if (!guildId || !createChannelId || !createEndsAt || createConditions.length === 0) return;
    try {
      setCreating(true);
      setFeedback(null);
      const payload: CreateGoalPayload = {
        channel_id: createChannelId,
        ends_at: new Date(createEndsAt).toISOString(),
        conditions: createConditions,
      };
      if (createRewardRoleId) payload.reward_role_id = createRewardRoleId;
      if (createRewardText.trim()) payload.reward_text = createRewardText.trim();
      await goalsApi.createGoal(guildId, payload);
      setCreateOpen(false);
      resetCreateForm();
      await loadGoals();
      setFeedback({ type: 'success', message: 'Ziel erstellt.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Fehler beim Erstellen.' });
    } finally {
      setCreating(false);
    }
  };

  const resetCreateForm = () => {
    setCreateChannelId('');
    setCreateEndsAt('');
    setCreateRewardRoleId('');
    setCreateRewardText('');
    setCreateConditions([{ type: 'messages', target: 1000 }]);
  };

  const handleToggleActive = async (goalId: string, active: boolean) => {
    if (!guildId) return;
    try {
      setToggling(goalId);
      setFeedback(null);
      await goalsApi.setActive(guildId, goalId, active);
      await loadGoals();
      setFeedback({ type: 'success', message: active ? 'Ziel aktiviert.' : 'Ziel deaktiviert.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Fehler.' });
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
      await loadGoals();
      setFeedback({ type: 'success', message: 'Ziel gelöscht.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Fehler beim Löschen.' });
    } finally {
      setDeleting(false);
    }
  };

  const getChannelName = (id: string) => channels.find(c => c.id === id)?.name || id;
  const getRoleName = (id: string) => roles.find(r => r.id === id)?.name || id;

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
          <StyledButton variant="ghost" size="sm" onClick={loadGoals}>Erneut versuchen</StyledButton>
        </div>
    );
  }

  return (
      <div className="space-y-4 pb-8">
        <SettingsPageHeader
            heading="Community Goals"
            description="Erstelle und verwalte serverweite Ziele mit Bedingungen und Belohnungen."
            backTo={`/servers/${guildId}/modules/goals`}
            backLabel="Übersicht"
            actions={
              <StyledButton variant="primary" size="sm" onClick={() => setCreateOpen(true)} className="gap-1.5">
                <Plus className="w-4 h-4" /> Neues Ziel
              </StyledButton>
            }
        />

        {feedback && (
            <div className={`flex items-center gap-3 p-4 rounded-xl border ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
              {feedback.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
              <span className="text-sm font-medium">{feedback.message}</span>
            </div>
        )}

        <div className="flex items-center gap-3">
          <label className="text-sm text-[#8a90ad]">Abgeschlossene Ziele anzeigen</label>
          <StyledSwitch checked={showFinished} onChange={setShowFinished} />
        </div>

        {goals.length === 0 ? (
            <ModuleEmptyState
                icon={<Target className="w-10 h-10" />}
                title="Keine Ziele vorhanden"
                description="Erstelle dein erstes Community Goal."
                action={
                  <StyledButton variant="primary" size="sm" onClick={() => setCreateOpen(true)} className="gap-1.5">
                    <Plus className="w-4 h-4" /> Erstes Ziel erstellen
                  </StyledButton>
                }
            />
        ) : (
            <div className="space-y-3">
              {goals.map(goal => (
                  <SettingsCard
                      key={goal.id}
                      size="sm"
                      className={goal.active ? 'border-[#5f58d8]/60' : undefined}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Target className="w-4 h-4 text-[#7de3ff] shrink-0" />
                            <span className="text-sm font-semibold text-white">#{getChannelName(goal.channel_id)}</span>
                            {goal.active && (
                                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border text-emerald-300 bg-emerald-500/10 border-emerald-500/20">
                          Aktiv
                        </span>
                            )}
                            {goal.finished && (
                                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border text-[#8a90ad] bg-[#20263a] border-[#30364d]">
                          Abgeschlossen
                        </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-1.5 text-xs text-[#8a90ad]">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(goal.ends_at).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {!goal.finished && (
                              <button
                                  type="button"
                                  onClick={() => handleToggleActive(goal.id, !goal.active)}
                                  disabled={toggling === goal.id}
                                  className="p-1.5 rounded-lg text-[#8a90ad] hover:text-[#7de3ff] hover:bg-[#1d2238] transition-colors disabled:opacity-50"
                                  title={goal.active ? 'Deaktivieren' : 'Aktivieren'}
                              >
                                {goal.active ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                              </button>
                          )}
                          <button
                              type="button"
                              onClick={() => setDeleteTarget(goal.id)}
                              className="p-1.5 rounded-lg text-[#8a90ad] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                              title="Löschen"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Conditions */}
                      {goal.conditions && goal.conditions.length > 0 && (
                          <div className="space-y-2">
                            {goal.conditions.map((cond, i) => (
                                <div key={i} className="flex items-center gap-2.5 rounded-lg bg-[#171d2d] border border-[#292e46] px-3 py-2">
                                  <Target className="w-3.5 h-3.5 text-[#7de3ff] shrink-0" />
                                  <span className="text-xs text-[#c1c7de]">{cond.type}: {cond.current !== undefined ? `${cond.current} / ` : ''}{cond.target}</span>
                                  {cond.current !== undefined && cond.target > 0 && (
                                      <div className="flex-1 h-1.5 rounded-full bg-[#1b1f33] overflow-hidden ml-2">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-[#4b46c8] to-[#7de3ff]"
                                            style={{ width: `${Math.min(100, (cond.current / cond.target) * 100)}%` }}
                                        />
                                      </div>
                                  )}
                                </div>
                            ))}
                          </div>
                      )}

                      {/* Rewards */}
                      {(goal.reward_role_id || goal.reward_text) && (
                          <div className="flex items-center gap-2 text-xs text-[#8a90ad]">
                            <Trophy className="w-3.5 h-3.5 text-amber-300" />
                            {goal.reward_role_id && <span>Rolle: {getRoleName(goal.reward_role_id)}</span>}
                            {goal.reward_text && <span>{goal.reward_text}</span>}
                          </div>
                      )}
                    </div>
                  </SettingsCard>
              ))}
            </div>
        )}

        {/* Create Dialog */}
        {createOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              <div className="absolute inset-0 bg-black/50" onClick={() => !creating && setCreateOpen(false)} />
              <div className="relative z-10 w-[92%] max-w-lg rounded-2xl border border-[#2a2f45] bg-[#131625] shadow-xl p-5 max-h-[85vh] overflow-y-auto">
                <h3 className="text-white font-semibold text-lg mb-4">Neues Community Goal</h3>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Zielkanal</label>
                    <ModuleChannelSelect
                        items={textChannelResources}
                        value={createChannelId}
                        onChange={setCreateChannelId}
                        placeholder="Kanal auswählen…"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Endzeitpunkt</label>
                    <ModuleTextInput
                        type="datetime-local"
                        value={createEndsAt}
                        onChange={e => setCreateEndsAt(e.target.value)}
                    />
                  </div>

                  {/* Conditions */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Bedingungen</label>
                    {createConditions.map((cond, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <select
                              value={cond.type}
                              onChange={e => {
                                const updated = [...createConditions];
                                updated[i] = { ...updated[i], type: e.target.value };
                                setCreateConditions(updated);
                              }}
                              className="h-10 rounded-md border border-[#2a2f45] bg-[#0f1220] px-3 text-sm text-white focus:outline-none"
                          >
                            {CONDITION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                          <ModuleTextInput
                              type="number"
                              min={1}
                              value={String(cond.target)}
                              onChange={e => {
                                const updated = [...createConditions];
                                updated[i] = { ...updated[i], target: Math.max(1, Number(e.target.value) || 1) };
                                setCreateConditions(updated);
                              }}
                              placeholder="Zielwert"
                          />
                          {createConditions.length > 1 && (
                              <button
                                  type="button"
                                  onClick={() => setCreateConditions(createConditions.filter((_, j) => j !== i))}
                                  className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                          )}
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() => setCreateConditions([...createConditions, { type: 'messages', target: 1000 }])}
                        className="text-xs text-[#7de3ff] hover:text-white transition-colors"
                    >
                      + Bedingung hinzufügen
                    </button>
                  </div>

                  {/* Rewards */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Belohnungsrolle (optional)</label>
                    <DiscordSelect
                        kind="role"
                        items={roleEntities}
                        value={createRewardRoleId}
                        onChange={setCreateRewardRoleId}
                        placeholder="Rolle auswählen…"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Belohnungstext (optional)</label>
                    <ModuleTextInput
                        value={createRewardText}
                        onChange={e => setCreateRewardText(e.target.value)}
                        placeholder="z.B. Community-Belohnung"
                    />
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-end gap-3">
                  <StyledButton variant="ghost" size="sm" onClick={() => { setCreateOpen(false); resetCreateForm(); }} disabled={creating}>
                    Abbrechen
                  </StyledButton>
                  <StyledButton
                      variant="primary"
                      size="sm"
                      onClick={handleCreate}
                      loading={creating}
                      disabled={!createChannelId || !createEndsAt || createConditions.length === 0}
                  >
                    Erstellen
                  </StyledButton>
                </div>
              </div>
            </div>
        )}

        <AstraConfirmDialog
            open={!!deleteTarget}
            title="Ziel löschen"
            description="Möchtest du dieses Community Goal wirklich löschen?"
            confirmLabel="Löschen"
            loading={deleting}
            onConfirm={handleDelete}
            onCancel={() => setDeleteTarget(null)}
        />
      </div>
  );
};

export default GoalsPage;
