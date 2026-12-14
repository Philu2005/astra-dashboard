import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { levelsApi } from '@/services/levels-api';
import { ModuleTextInput, ModuleNumberInput, ModuleActionButton } from '@/components/module-ui/controls';

const LevelsRolesPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [addRoleId, setAddRoleId] = useState<string>('');
  const [addLevel, setAddLevel] = useState<number | ''>('');
  const [delRoleId, setDelRoleId] = useState<string>('');
  const [delLevel, setDelLevel] = useState<number | ''>('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd() {
    if (!guildId) return;
    setSaving(true); setError(null); setMessage(null);
    try {
      if (addLevel === '' || addRoleId.trim() === '') throw new Error('Bitte Rolle und Level angeben.');
      await levelsApi.addRole(guildId, addRoleId.trim(), Number(addLevel));
      setMessage('Level‑Rolle hinzugefügt.');
      setAddRoleId(''); setAddLevel('');
    } catch (e: any) {
      setError(e?.message || 'Hinzufügen fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!guildId) return;
    if (delRoleId.trim() === '' && delLevel === '') {
      setError('Mindestens Rolle oder Level zum Löschen angeben.');
      return;
    }
    setSaving(true); setError(null); setMessage(null);
    try {
      const payload: { role_id?: string; level?: number } = {};
      if (delRoleId.trim()) payload.role_id = delRoleId.trim();
      if (delLevel !== '') payload.level = Number(delLevel);
      const res = await levelsApi.deleteRoles(guildId, payload);
      setMessage(`Gelöscht: ${res.deleted}`);
      setDelRoleId(''); setDelLevel('');
    } catch (e: any) {
      setError(e?.message || 'Löschen fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Levelsystem – Rollen"
        description="Verwalte Level‑Rollen: Füge neue Einträge hinzu oder entferne bestehende nach Rolle oder Level."
        backTo={`/servers/${guildId}/modules/levels/overview`}
        backLabel="Zur Übersicht"
      />

      {(message || error) && (
        <div className="rounded-lg border p-3 text-[0.9rem]"
             style={{ borderColor: error ? 'rgba(248,113,113,0.4)' : 'rgba(125,227,255,0.35)', background: error ? 'rgba(248,113,113,0.08)' : 'rgba(125,227,255,0.08)' }}>
          {error || message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <SettingsCard>
          <div className="space-y-4">
            <div className="text-white font-medium">Level‑Rolle hinzufügen</div>
            <div>
              <label className="block text-sm text-[#aab1cf] mb-1">Rollen‑ID</label>
              <ModuleTextInput value={addRoleId} onChange={(e) => setAddRoleId(e.currentTarget.value)} placeholder="Snowflake der Rolle" />
            </div>
            <div>
              <label className="block text-sm text-[#aab1cf] mb-1">Level</label>
              <ModuleNumberInput min={0} value={addLevel as number} onChange={(e) => setAddLevel(e.currentTarget.value === '' ? '' : Number(e.currentTarget.value))} placeholder="z. B. 10" />
            </div>
            <div className="flex justify-end">
              <ModuleActionButton onClick={handleAdd} disabled={saving}>{saving ? 'Hinzufügen…' : 'Hinzufügen'}</ModuleActionButton>
            </div>
          </div>
        </SettingsCard>

        <SettingsCard>
          <div className="space-y-4">
            <div className="text-white font-medium">Level‑Rolle(n) entfernen</div>
            <div>
              <label className="block text-sm text-[#aab1cf] mb-1">Rollen‑ID (optional)</label>
              <ModuleTextInput value={delRoleId} onChange={(e) => setDelRoleId(e.currentTarget.value)} placeholder="Zum Entfernen leer lassen oder mit Level kombinieren" />
            </div>
            <div>
              <label className="block text-sm text-[#aab1cf] mb-1">Level (optional)</label>
              <ModuleNumberInput min={0} value={delLevel as number} onChange={(e) => setDelLevel(e.currentTarget.value === '' ? '' : Number(e.currentTarget.value))} placeholder="Zum Entfernen leer lassen oder mit Rolle kombinieren" />
            </div>
            <div className="text-[0.78rem] text-[#7c83a8]">Beides gesetzt: löscht genau diese Kombination. Nur Rolle: löscht alle Einträge mit dieser Rolle. Nur Level: löscht alle Einträge mit dieser Levelanforderung.</div>
            <div className="flex justify-end">
              <ModuleActionButton variant="danger" onClick={handleDelete} disabled={saving}>{saving ? 'Löschen…' : 'Löschen'}</ModuleActionButton>
            </div>
          </div>
        </SettingsCard>
      </div>
    </div>
  );
};

export default LevelsRolesPage;
