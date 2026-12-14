import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { levelsApi, type LevelsConfig } from '@/services/levels-api';
import { ModuleToggle, ModuleNumberInput, ModuleTextInput, ModuleActionButton } from '@/components/module-ui/controls';

const LevelsSettingsPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [enabled, setEnabled] = useState(false);
  const [xpBoost, setXpBoost] = useState(false);
  const [xpMultiplier, setXpMultiplier] = useState<number | ''>('');
  const [channelType, setChannelType] = useState<string>('');
  const [levelMessage, setLevelMessage] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const payload = useMemo<LevelsConfig>(() => {
    const cfg: LevelsConfig = {};
    cfg.xp_boost = xpBoost;
    if (xpMultiplier !== '') cfg.xp_multiplier = Number(xpMultiplier);
    if (channelType.trim()) cfg.channel_type = channelType.trim();
    // leere Nachricht → null zum Entfernen
    cfg.level_message = levelMessage.trim() === '' ? null : levelMessage;
    return cfg;
  }, [xpBoost, xpMultiplier, channelType, levelMessage]);

  async function handleSave() {
    if (!guildId) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await levelsApi.putStatus(guildId, enabled);
      await levelsApi.putConfig(guildId, payload);
      setMessage('Einstellungen gespeichert.');
    } catch (e: any) {
      setError(e?.message || 'Speichern fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Levelsystem – Einstellungen"
        description="Schalte das Levelsystem ein/aus und konfiguriere XP‑Boost, Multiplikator, Kanaltyp und Level‑Nachricht."
        backTo={`/servers/${guildId}/modules/levels/overview`}
        backLabel="Zur Übersicht"
      />

      {(message || error) && (
        <div className="rounded-lg border p-3 text-[0.9rem]"
             style={{ borderColor: error ? 'rgba(248,113,113,0.4)' : 'rgba(125,227,255,0.35)', background: error ? 'rgba(248,113,113,0.08)' : 'rgba(125,227,255,0.08)' }}>
          {error || message}
        </div>
      )}

      <SettingsCard>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-white font-medium">Levelsystem aktiv</div>
              <div className="text-sm text-[#8a90ad]">Schaltet das komplette Levelsystem für diesen Server an/aus.</div>
            </div>
            <ModuleToggle checked={enabled} onChange={setEnabled} />
          </div>

          <div className="h-px bg-[#2a2f45]" />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-white font-medium">XP‑Boost aktiv</div>
                <div className="text-sm text-[#8a90ad]">Aktiviert den XP‑Multiplikator.</div>
              </div>
              <ModuleToggle checked={xpBoost} onChange={setXpBoost} />
            </div>

            <div>
              <label className="block text-sm text-[#aab1cf] mb-1">XP‑Multiplikator</label>
              <ModuleNumberInput min={0} step={0.1} value={xpMultiplier as number}
                onChange={(e) => setXpMultiplier((e.currentTarget.value === '' ? '' : Number(e.currentTarget.value)) as number | '')}
                placeholder="z. B. 1.5" />
              <div className="text-[0.78rem] text-[#7c83a8] mt-1">Nur relevant, wenn XP‑Boost aktiv ist.</div>
            </div>

            <div>
              <label className="block text-sm text-[#aab1cf] mb-1">Kanaltyp</label>
              <ModuleTextInput value={channelType} onChange={(e) => setChannelType(e.currentTarget.value)} placeholder="z. B. Last Channel" />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm text-[#aab1cf] mb-1">Level‑Nachricht</label>
              <ModuleTextInput value={levelMessage} onChange={(e) => setLevelMessage(e.currentTarget.value)} placeholder="Leer lassen, um zu entfernen" />
              <div className="text-[0.78rem] text-[#7c83a8] mt-1">Leer oder „null“ entfernt den Eintrag.</div>
            </div>
          </div>

          <div className="flex justify-end">
            <ModuleActionButton onClick={handleSave} disabled={saving}>{saving ? 'Speichern…' : 'Speichern'}</ModuleActionButton>
          </div>
        </div>
      </SettingsCard>
    </div>
  );
};

export default LevelsSettingsPage;
