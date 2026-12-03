import React, { useState, useEffect, useRef } from 'react';
import { rolesApi, type AutoroleConfig } from '@/services/roles-api';
import { serversApi, type GuildRole } from '@/services/servers-api';
import { Loader2, User, Bot, AlertTriangle } from 'lucide-react';
import { StyledSwitch } from '@/components/ui/StyledSwitch';
import DiscordSelect from '@/components/ui/DiscordSelect';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import SettingsSaveBar from '@/components/settings/SettingsSaveBar';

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
  const initialConfigRef = useRef<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [configData, rolesData] = await Promise.all([
          rolesApi.getAutorole(guildId, userId),
          serversApi.getRoles(guildId)
        ]);
        setConfig(configData);
        initialConfigRef.current = JSON.stringify(configData);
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
      initialConfigRef.current = JSON.stringify(updated);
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

  const dirty = config !== null && initialConfigRef.current !== null && JSON.stringify(config) !== initialConfigRef.current;

  const handleCancel = () => {
    if (initialConfigRef.current) {
      setConfig(JSON.parse(initialConfigRef.current));
    }
  };

  return (
    <div className="space-y-4 pb-8">
      {feedback && (
        <div className={`p-4 rounded-xl border ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {feedback.message}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr_280px] md:grid-cols-2 items-start">
        <SettingsCard
          size="sm"
          header={
            <div>
              <h3 className="text-[#c1c7de] font-medium flex items-center gap-2"><User className="w-4 h-4 text-[#7de3ff]" /> Mitglieder-Autorole</h3>
              <p className="text-[#8a90ad] text-sm mt-1">Diese Rolle wird neuen Benutzern automatisch zugewiesen, wenn sie dem Server beitreten.</p>
            </div>
          }
        >
          <div className="space-y-3 mt-1.5">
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
              <h3 className="text-[#c1c7de] font-medium flex items-center gap-2"><Bot className="w-4 h-4 text-[#7de3ff]" /> Bot-Autorole</h3>
              <p className="text-[#8a90ad] text-sm mt-1">Diese Rolle wird neuen Bots automatisch zugewiesen.</p>
            </div>
          }
        >
          <div className="space-y-3 mt-1.5">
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

        {/* Info-Sidebar */}
        <div className="rounded-2xl border border-[#292e46] bg-[#111522] p-5 md:col-span-2 lg:col-span-1">
          <h4 className="text-[0.82rem] font-bold text-[#8b8fad] uppercase tracking-widest mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Hinweise
          </h4>
          <div className="space-y-3 text-[0.82rem] text-[#8b8fad] leading-relaxed">
            <p>Die Autorole wird nur bei <span className="text-[#c1c7de] font-medium">neuen</span> Mitgliedern oder Bots angewendet, die dem Server beitreten.</p>
            <p>Stelle sicher, dass die Rolle des Bots in der Discord-Rollenhierarchie <span className="text-[#c1c7de] font-medium">über</span> den hier gewählten Rollen liegt.</p>
            <p>Bereits vorhandene Mitglieder erhalten die Rolle nicht nachträglich.</p>
          </div>
        </div>
      </div>

      <SettingsSaveBar dirty={dirty} saving={saving} onSave={handleSave} onCancel={handleCancel} />
    </div>
  );
};
