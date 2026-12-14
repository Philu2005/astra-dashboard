import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertTriangle, Check, Plus, Trash2, UserRoundPlus, Shield,
} from 'lucide-react';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { levelsApi } from '@/services/levels-api';
import { serversApi, type GuildRole } from '@/services/servers-api';
import { ModuleNumberInput, ModuleActionButton } from '@/components/module-ui/controls';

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
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Rollen für Dropdown
  const [roles, setRoles] = useState<GuildRole[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [rolesError, setRolesError] = useState<string | null>(null);

  // Lokale Liste bekannter Level-Rollen (mangels Lese-Endpoint nur neu hinzugefügte + lokal verwaltete)
  const [entries, setEntries] = useState<Array<{ role_id: string; level: number }>>([]);

  function clearFeedback() {
    setMessage(null);
    setError(null);
  }

  useEffect(() => {
    if (!guildId) return;
    setRolesLoading(true);
    setRolesError(null);
    serversApi
      .getRoles(guildId)
      .then((res) => {
        // Sortierung wie in anderen Modulen: nach Position gibt es hier nicht, daher nach Name
        const sorted = [...res.roles].sort((a, b) => a.name.localeCompare(b.name, 'de'));
        setRoles(sorted);
      })
      .catch((e: unknown) => {
        setRolesError(e instanceof Error ? e.message : 'Rollen konnten nicht geladen werden.');
      })
      .finally(() => setRolesLoading(false));
  }, [guildId]);

  const roleOptions = useMemo(() => roles.map(r => ({ value: r.id, label: r.name })), [roles]);
  const roleNameById = useMemo(() => Object.fromEntries(roles.map(r => [r.id, r.name])), [roles]);

  async function handleAdd() {
    if (!guildId || saving) return;
    clearFeedback();

    if (!addRoleId.trim() || addLevel === '') {
      setError('Bitte wähle eine Rolle und gib ein Level an.');
      return;
    }

    setSaving(true);
    try {
      await levelsApi.addRole(guildId, addRoleId.trim(), Number(addLevel));
      setMessage('Die Level-Rolle wurde erfolgreich hinzugefügt.');
      setAddRoleId('');
      setAddLevel('');
      // lokal registrieren
      setEntries((prev) => {
        const next = prev.filter(e => !(e.role_id === addRoleId.trim() && e.level === Number(addLevel)));
        next.push({ role_id: addRoleId.trim(), level: Number(addLevel) });
        // sortiere nach Level aufsteigend, dann Rollenname
        return next.sort((a, b) => (a.level - b.level) || roleNameById[a.role_id]?.localeCompare(roleNameById[b.role_id] || '', 'de'));
      });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Hinzufügen fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteSingle(role_id: string, level: number) {
    if (!guildId || saving) return;
    clearFeedback();
    setSaving(true);
    try {
      await levelsApi.deleteRoles(guildId, { role_id, level });
      setMessage('Eintrag wurde entfernt.');
      setEntries((prev) => prev.filter(e => !(e.role_id === role_id && e.level === level)));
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
              <Field label="Discord-Rolle" hint={rolesError ?? (rolesLoading ? 'Rollen werden geladen…' : 'Wähle eine Rolle aus der Liste')}>
                <select
                  className="w-full rounded-lg border border-[#2a2f45] bg-[#0f1324] px-3 py-2 text-sm text-white outline-none focus:border-[#7de3ff]/50"
                  value={addRoleId}
                  disabled={rolesLoading || !!rolesError}
                  onChange={(e) => setAddRoleId(e.currentTarget.value)}
                >
                  <option value="" disabled>
                    {rolesLoading ? 'Lade Rollen…' : '— Rolle auswählen —'}
                  </option>
                  {roleOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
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

          {/* Rechte Spalte: Aktuelle (lokal bekannte) Einträge auflisten und löschbar machen */}
          <SettingsCard>
            <div className="mb-6 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7de3ff]/25 bg-[#7de3ff]/10 text-[#7de3ff]">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Konfigurierte Level‑Rollen</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#8a90ad]">
                  Hier erscheinen neu hinzugefügte Einträge und können entfernt werden.
                </p>
              </div>
            </div>

            {entries.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#2a2f45] p-6 text-center text-sm text-[#8a90ad]">
                Noch keine Einträge vorhanden.
              </div>
            ) : (
              <ul className="divide-y divide-[#1b2135] rounded-lg border border-[#2a2f45]">
                {entries.map((e) => (
                  <li key={`${e.role_id}:${e.level}`} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm text-white">{roleNameById[e.role_id] ?? e.role_id}</div>
                      <div className="text-xs text-[#8a90ad]">Level {e.level}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSingle(e.role_id, e.level)}
                      className="inline-flex items-center gap-2 rounded-md border border-red-400/30 bg-red-400/[0.08] px-3 py-1.5 text-xs font-medium text-red-200 hover:border-red-400/50 hover:bg-red-400/[0.14]"
                      disabled={saving}
                    >
                      <Trash2 className="h-4 w-4" />
                      Entfernen
                    </button>
                  </li>
                ))}
              </ul>
            )}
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
