import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  Plus,
  Shield,
  Trash2,
  UserRoundPlus,
} from 'lucide-react';

import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { levelsApi } from '@/services/levels-api';
import { serversApi, type GuildRole } from '@/services/servers-api';
import { ModuleNumberInput, ModuleActionButton } from '@/components/module-ui/controls';
import DiscordSelect from '@/components/ui/DiscordSelect';

const LevelsRolesPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [addRoleId, setAddRoleId] = useState('');
  const [addLevel, setAddLevel] = useState<number | ''>('');
  const [saving, setSaving] = useState(false);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [roles, setRoles] = useState<GuildRole[]>([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [rolesError, setRolesError] = useState<string | null>(null);

  const [entries, setEntries] = useState<Array<{ role_id: string; level: number }>>([]);

  useEffect(() => {
    if (!guildId) return;
    setRolesLoading(true);
    setRolesError(null);
    serversApi
      .getRoles(guildId)
      .then((res) => {
        const sorted = [...res.roles].sort((a, b) => a.name.localeCompare(b.name, 'de'));
        setRoles(sorted);
      })
      .catch((e: unknown) => {
        setRolesError(e instanceof Error ? e.message : 'Rollen konnten nicht geladen werden.');
      })
      .finally(() => setRolesLoading(false));
  }, [guildId]);

  const roleEntities = useMemo(
    () =>
      roles
        .filter((r) => r.name !== '@everyone')
        .map((r) => ({ id: r.id, name: r.name, type: 0, color: r.color })),
    [roles],
  );
  const roleNameById = useMemo(() => Object.fromEntries(roles.map((r) => [r.id, r.name])), [roles]);
  const roleColorById = useMemo(() => Object.fromEntries(roles.map((r) => [r.id, r.color])), [roles]);

  async function handleAdd() {
    if (!guildId || saving) return;
    setFeedback(null);

    if (!addRoleId.trim() || addLevel === '') {
      setFeedback({ type: 'error', message: 'Bitte wähle eine Rolle und gib ein Level an.' });
      return;
    }

    setSaving(true);
    try {
      await levelsApi.addRole(guildId, addRoleId.trim(), Number(addLevel));
      setFeedback({ type: 'success', message: 'Die Level-Rolle wurde erfolgreich hinzugefügt.' });
      const rid = addRoleId.trim();
      const lvl = Number(addLevel);
      setAddRoleId('');
      setAddLevel('');
      setEntries((prev) => {
        const next = prev.filter((e) => !(e.role_id === rid && e.level === lvl));
        next.push({ role_id: rid, level: lvl });
        return next.sort(
          (a, b) =>
            a.level - b.level ||
            (roleNameById[a.role_id] || '').localeCompare(roleNameById[b.role_id] || '', 'de'),
        );
      });
    } catch (e: unknown) {
      setFeedback({ type: 'error', message: e instanceof Error ? e.message : 'Hinzufügen fehlgeschlagen.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteSingle(role_id: string, level: number) {
    if (!guildId || saving) return;
    setFeedback(null);
    setSaving(true);
    try {
      await levelsApi.deleteRoles(guildId, { role_id, level });
      setFeedback({ type: 'success', message: 'Eintrag wurde entfernt.' });
      setEntries((prev) => prev.filter((e) => !(e.role_id === role_id && e.level === level)));
    } catch (e: unknown) {
      setFeedback({ type: 'error', message: e instanceof Error ? e.message : 'Löschen fehlgeschlagen.' });
    } finally {
      setSaving(false);
    }
  }

  if (rolesLoading) {
    return (
      <div className="space-y-5 pb-10">
        <SettingsPageHeader
          heading="Level-Rollen"
          description="Verknüpfe Discord-Rollen mit bestimmten Leveln."
          backTo={`/servers/${guildId}/modules/levels/overview`}
          backLabel="Zur Übersicht"
        />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#7de3ff]" />
        </div>
      </div>
    );
  }

  if (rolesError) {
    return (
      <div className="space-y-5 pb-10">
        <SettingsPageHeader
          heading="Level-Rollen"
          description="Verknüpfe Discord-Rollen mit bestimmten Leveln."
          backTo={`/servers/${guildId}/modules/levels/overview`}
          backLabel="Zur Übersicht"
        />
        <div className="flex flex-col items-center justify-center gap-4 py-20">
          <AlertTriangle className="h-8 w-8 text-rose-400" />
          <p className="max-w-md text-center text-[#c1c7de]">{rolesError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-10">
      <SettingsPageHeader
        heading="Level-Rollen"
        description="Verknüpfe Discord-Rollen mit bestimmten Leveln und verwalte bestehende Belohnungen."
        backTo={`/servers/${guildId}/modules/levels/overview`}
        backLabel="Zur Übersicht"
      />

      {/* Feedback */}
      {feedback && (
        <div
          className={`flex items-center gap-3 rounded-xl border p-4 ${
            feedback.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <AlertTriangle className="h-5 w-5 shrink-0" />
          )}
          <span className="text-sm font-medium">{feedback.message}</span>
        </div>
      )}

      {/* Hauptlayout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px] items-stretch">

        {/* Linke Spalte: Rolle hinzufügen */}
        <SettingsCard
          size="sm"
          header={
            <div className="w-full">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 font-medium text-[#c1c7de]">
                  <UserRoundPlus className="h-4 w-4 text-[#7de3ff]" />
                  Level-Rolle hinzufügen
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#8a90ad]">
                Weise einer Discord-Rolle eine Levelanforderung zu. Mitglieder erhalten die Rolle automatisch beim Erreichen des Levels.
              </p>
            </div>
          }
        >
          <div className="mt-1.5 space-y-4">
            <div className="space-y-2.5">
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8a90ad]">
                <Shield className="h-3.5 w-3.5" />
                Discord-Rolle
              </label>
              <DiscordSelect
                kind="role"
                items={roleEntities}
                value={addRoleId || ''}
                onChange={(val) => setAddRoleId(val || '')}
                placeholder="Rolle suchen..."
              />
              {!addRoleId && (
                <p className="flex items-center gap-1.5 text-xs text-[#737b98]">
                  <Info className="h-3.5 w-3.5 shrink-0" />
                  Wähle eine Rolle aus der Liste.
                </p>
              )}
            </div>

            <div className="h-px bg-[#292e46]" />

            <div className="space-y-2.5">
              <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8a90ad]">
                Erforderliches Level
              </label>
              <ModuleNumberInput
                min={0}
                step={1}
                value={addLevel}
                onChange={(e) => setAddLevel(e.currentTarget.value === '' ? '' : Number(e.currentTarget.value))}
                placeholder="z. B. 10"
              />
              <p className="text-xs leading-relaxed text-[#737b98]">
                Ab diesem Level wird die konfigurierte Rolle vergeben.
              </p>
            </div>

            <div className="flex justify-end border-t border-[#292e46] pt-4">
              <ModuleActionButton onClick={handleAdd} disabled={saving || !guildId}>
                <span className="inline-flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  {saving ? 'Wird hinzugefügt …' : 'Level-Rolle hinzufügen'}
                </span>
              </ModuleActionButton>
            </div>
          </div>
        </SettingsCard>

        {/* Rechte Spalte: Konfigurierte Einträge */}
        <div className="flex flex-col gap-5 min-w-0">
          <SettingsCard
            size="sm"
            header={
              <div className="w-full">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 font-medium text-[#c1c7de]">
                    <Shield className="h-4 w-4 text-[#7de3ff]" />
                    Konfigurierte Level-Rollen
                  </h3>
                  {entries.length > 0 && (
                    <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                      {entries.length} {entries.length === 1 ? 'Eintrag' : 'Einträge'}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#8a90ad]">
                  Hier erscheinen hinzugefügte Einträge und können entfernt werden.
                </p>
              </div>
            }
          >
            {entries.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[#292e46] bg-[#171d2d]/50 p-8 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#20263a] text-[#737b98]">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#8a90ad]">Noch keine Einträge</p>
                  <p className="mt-1 text-xs text-[#737b98]">
                    Füge links eine Level-Rolle hinzu, um sie hier zu sehen.
                  </p>
                </div>
              </div>
            ) : (
              <ul className="space-y-2">
                {entries.map((e) => {
                  const color = roleColorById[e.role_id];
                  const colorHex = color ? `#${color.toString(16).padStart(6, '0')}` : '#8a90ad';
                  return (
                    <li
                      key={`${e.role_id}:${e.level}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#292e46] bg-[#171d2d] px-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: colorHex }}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#c1c7de]">
                            {roleNameById[e.role_id] ?? e.role_id}
                          </p>
                          <p className="text-xs text-[#737b98]">Level {e.level}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSingle(e.role_id, e.level)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-400/[0.08] px-2.5 py-1.5 text-xs font-medium text-rose-300 transition-colors hover:border-rose-400/50 hover:bg-rose-400/[0.14]"
                        disabled={saving}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Entfernen
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </SettingsCard>

          {/* Hinweis */}
          <SettingsCard size="sm">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#4b46c8]/15 text-[#aaa5ff]">
                <Info className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-sm font-medium text-[#c1c7de]">Hinweis zur Rollenvergabe</h4>
                <p className="mt-1 text-xs leading-relaxed text-[#737b98]">
                  Astra benötigt die erforderlichen Discord-Berechtigungen und muss in der Rollen-Hierarchie oberhalb der Rollen stehen, die automatisch vergeben werden sollen.
                </p>
              </div>
            </div>
          </SettingsCard>
        </div>
      </div>
    </div>
  );
};

export default LevelsRolesPage;
