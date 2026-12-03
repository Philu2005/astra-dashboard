import React, { useState, useEffect } from 'react';
import { rolesApi, type AutoroleConfig } from '@/services/roles-api';
import { serversApi, type GuildRole } from '@/services/servers-api';
import { Loader2, Save, User, Bot, AlertTriangle } from 'lucide-react';
import { StyledSwitch } from '@/components/ui/StyledSwitch';
import DiscordSelect from '@/components/ui/DiscordSelect';
import { StyledButton } from '@/components/ui/StyledButton';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';

interface AutoroleTabProps {
  guildId: string;
  userId: string;
}

export const AutoroleTab: React.FC<AutoroleTabProps> = ({ guildId, userId }) => {
  const [config, setConfig] = useState<AutoroleConfig | null>(null);
  const [roles, setRoles] = useState<GuildRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [configData, rolesData] = await Promise.all([
          rolesApi.getAutorole(guildId, userId),
          serversApi.getRoles(guildId)
        ]);
        setConfig(configData);
        setRoles(rolesData.roles);
        setError(null);
      } catch (err) {
        console.error('Failed to load autorole data:', err);
        setError('Die Autorole-Konfiguration konnte nicht geladen werden.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [guildId, userId]);

  const handleSave = async () => {
    if (!config) return;
    try {
      setSaving(true);
      setFeedback(null);
      const updated = await rolesApi.updateAutorole(guildId, userId, {
        join_enabled: config.join_role.enabled,
        join_role_id: config.join_role.role_id,
        bot_enabled: config.bot_role.enabled,
        bot_role_id: config.bot_role.role_id
      });
      setConfig(updated);
      setFeedback({ type: 'success', message: 'Die Autorole-Konfiguration wurde aktualisiert.' });
    } catch (err) {
      console.error('Failed to save autorole:', err);
      setFeedback({ type: 'error', message: 'Die Änderungen konnten nicht übernommen werden.' });
    } finally {
      setSaving(false);
    }
  };

  const roleEntities = React.useMemo(() => roles
    .filter(r => r.name !== '@everyone')
    .map(r => ({
      id: r.id,
      name: r.name,
      type: 0,
      color: r.color
    })), [roles]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#7de3ff]" />
      </div>
    );
  }

  if (error || !config) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <AlertTriangle className="h-8 w-8 text-rose-400" />
        <p className="text-[#c1c7de] text-center max-w-md">{error || 'Ein unbekannter Fehler ist aufgetreten.'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-[1000px]">
      {feedback && (
        <div className={`p-4 rounded-xl border ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {feedback.message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <SettingsCard
          size="sm"
          header={
            <div>
              <h3 className="text-[#c1c7de] font-medium">Mitglieder-Autorole</h3>
              <p className="text-[#8a90ad] text-sm mt-1">Diese Rolle wird neuen Benutzern automatisch zugewiesen, wenn sie dem Server beitreten.</p>
            </div>
          }
        >
          <div className="space-y-2 mt-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#c1c7de]">Aktiviert</span>
              <StyledSwitch
                checked={config.join_role.enabled}
                onChange={(checked) => setConfig({
                  ...config,
                  join_role: { ...config.join_role, enabled: checked }
                })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Rolle auswählen</label>
              <DiscordSelect
                kind="role"
                items={roleEntities}
                value={config.join_role.role_id || ''}
                onChange={(val) => setConfig({
                  ...config,
                  join_role: { ...config.join_role, role_id: val || null }
                })}
                placeholder="Rolle suchen..."
                disabled={!config.join_role.enabled}
              />
            </div>
          </div>
        </SettingsCard>

        <SettingsCard
          size="sm"
          header={
            <div>
              <h3 className="text-[#c1c7de] font-medium">Bot-Autorole</h3>
              <p className="text-[#8a90ad] text-sm mt-1">Diese Rolle wird neuen Bots automatisch zugewiesen.</p>
            </div>
          }
        >
          <div className="space-y-2 mt-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#c1c7de]">Aktiviert</span>
              <StyledSwitch
                checked={config.bot_role.enabled}
                onChange={(checked) => setConfig({
                  ...config,
                  bot_role: { ...config.bot_role, enabled: checked }
                })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Rolle auswählen</label>
              <DiscordSelect
                kind="role"
                items={roleEntities}
                value={config.bot_role.role_id || ''}
                onChange={(val) => setConfig({
                  ...config,
                  bot_role: { ...config.bot_role, role_id: val || null }
                })}
                placeholder="Rolle suchen..."
                disabled={!config.bot_role.enabled}
              />
            </div>
          </div>
        </SettingsCard>
      </div>

      <div className="flex justify-end pt-4">
        <StyledButton
          variant="primary"
          size="sm"
          onClick={handleSave}
          loading={saving}
          leftIcon={<Save className="w-4 h-4" />}
        >
          Änderungen speichern
        </StyledButton>
      </div>
    </div>
  );
};
