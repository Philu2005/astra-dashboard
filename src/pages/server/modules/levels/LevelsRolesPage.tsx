import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertTriangle, Check, CircleHelp, Plus, Shield, Trash2, UserRoundPlus,
} from 'lucide-react';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { levelsApi } from '@/services/levels-api';
import {
  ModuleTextInput,
  ModuleNumberInput,
  ModuleActionButton,
} from '@/components/module-ui/controls';

const Field: React.FC<{
  label: string;
  hint?: string;
  children: React.ReactNode;
}> = ({ label, hint, children }) => (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#dce1f5]">{label}</label>
      {children}
      {hint && <p className="mt-2 text-xs leading-relaxed text-[#737b9c]">{hint}</p>}
    </div>
);

const LevelsRolesPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [addRoleId, setAddRoleId] = useState('');
  const [addLevel, setAddLevel] = useState<number | ''>('');
  const [delRoleId, setDelRoleId] = useState('');
  const [delLevel, setDelLevel] = useState<number | ''>('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function clearFeedback() {
    setMessage(null);
    setError(null);
  }

  async function handleAdd() {
    if (!guildId || saving) return;
    clearFeedback();

    if (!addRoleId.trim() || addLevel === '') {
      setError('Bitte gib eine Rollen-ID und ein Level an.');
      return;
    }

    setSaving(true);
    try {
      await levelsApi.addRole(guildId, addRoleId.trim(), Number(addLevel));
      setMessage('Die Level-Rolle wurde erfolgreich hinzugefügt.');
      setAddRoleId('');
      setAddLevel('');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Hinzufügen fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!guildId || saving) return;
    clearFeedback();

    if (!delRoleId.trim() && delLevel === '') {
      setError('Gib mindestens eine Rollen-ID oder ein Level an.');
      return;
    }

    setSaving(true);
    try {
      const payload: { role_id?: string; level?: number } = {};
      if (delRoleId.trim()) payload.role_id = delRoleId.trim();
      if (delLevel !== '') payload.level = Number(delLevel);

      const result = await levelsApi.deleteRoles(guildId, payload);
      setMessage(`Löschvorgang abgeschlossen. Entfernte Einträge: ${result.deleted}`);
      setDelRoleId('');
      setDelLevel('');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Löschen fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  }

  return (
      <div className="space-y-6 pb-10">
        <SettingsPageHeader
            heading="Level-Rollen"
            description="Verknüpfe Discord-Rollen mit bestimmten Leveln und verwalte bestehende Belohnungen."
            backTo={`/servers/${guildId}/modules/levels/overview`}
            backLabel="Zur Übersicht"
        />

        {(message || error) && (
            <div
                role="status"
                className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
                    error
                        ? 'border-red-400/25 bg-red-400/[0.07] text-red-200'
                        : 'border-[#7de3ff]/25 bg-[#7de3ff]/[0.07] text-[#b8f0ff]'
                }`}
            >
              {error ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> : <Check className="mt-0.5 h-4 w-4 shrink-0" />}
              <span>{error || message}</span>
            </div>
        )}

        <section className="grid gap-4 xl:grid-cols-2">
          <SettingsCard>
            <div className="mb-6 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7de3ff]/25 bg-[#7de3ff]/10 text-[#7de3ff]">
                <UserRoundPlus className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Level-Rolle hinzufügen</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#8a90ad]">
                  Weise einer Discord-Rolle eine Levelanforderung zu.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <Field label="Discord-Rollen-ID" hint="Die numerische ID der Rolle, die vergeben werden soll.">
                <ModuleTextInput
                    value={addRoleId}
                    onChange={(e) => setAddRoleId(e.currentTarget.value)}
                    placeholder="z. B. 123456789012345678"
                />
              </Field>
              <Field label="Erforderliches Level" hint="Ab diesem Level wird die konfigurierte Rolle vergeben.">
                <ModuleNumberInput
                    min={0}
                    step={1}
                    value={addLevel}
                    onChange={(e) => setAddLevel(e.currentTarget.value === '' ? '' : Number(e.currentTarget.value))}
                    placeholder="z. B. 10"
                />
              </Field>
              <div className="flex justify-end border-t border-[#2a2f45] pt-4">
                <ModuleActionButton onClick={handleAdd} disabled={saving || !guildId}>
                <span className="inline-flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  {saving ? 'Wird hinzugefügt …' : 'Level-Rolle hinzufügen'}
                </span>
                </ModuleActionButton>
              </div>
            </div>
          </SettingsCard>

          <SettingsCard>
            <div className="mb-6 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-400/20 bg-red-400/[0.08] text-red-300">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Level-Rollen entfernen</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#8a90ad]">
                  Entferne einzelne Rollenverknüpfungen oder mehrere Einträge anhand eines Levels.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <Field label="Discord-Rollen-ID" hint="Optional. Leer lassen, wenn du nach Level filtern möchtest.">
                <ModuleTextInput
                    value={delRoleId}
                    onChange={(e) => setDelRoleId(e.currentTarget.value)}
                    placeholder="Rollen-ID"
                />
              </Field>
              <Field label="Level" hint="Optional. Leer lassen, wenn du nach Rolle filtern möchtest.">
                <ModuleNumberInput
                    min={0}
                    step={1}
                    value={delLevel}
                    onChange={(e) => setDelLevel(e.currentTarget.value === '' ? '' : Number(e.currentTarget.value))}
                    placeholder="Level"
                />
              </Field>

              <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-3">
                <div className="flex items-start gap-2">
                  <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <div className="text-xs leading-relaxed text-[#b7b4a8]">
                    <p className="font-semibold text-amber-200">So funktioniert das Entfernen</p>
                    <ul className="mt-2 space-y-1">
                      <li>• Rolle und Level: entfernt genau diese Kombination.</li>
                      <li>• Nur Rolle: entfernt alle Einträge dieser Rolle.</li>
                      <li>• Nur Level: entfernt alle Einträge für dieses Level.</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex justify-end border-t border-[#2a2f45] pt-4">
                <ModuleActionButton variant="danger" onClick={handleDelete} disabled={saving || !guildId}>
                <span className="inline-flex items-center gap-2">
                  <Trash2 className="h-4 w-4" />
                  {saving ? 'Wird gelöscht …' : 'Einträge entfernen'}
                </span>
                </ModuleActionButton>
              </div>
            </div>
          </SettingsCard>
        </section>

        <SettingsCard>
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#4b46c8]/25 bg-[#4b46c8]/10 text-[#aaa5ff]">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Hinweis zur Rollenvergabe</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#8a90ad]">
                Astra benötigt die erforderlichen Discord-Berechtigungen und muss in der Rollen-Hierarchie oberhalb der Rollen stehen, die automatisch vergeben werden sollen.
              </p>
            </div>
          </div>
        </SettingsCard>
      </div>
  );
};

export default LevelsRolesPage;
