
import React, { useState, useEffect, useRef } from 'react';
import { rolesApi, type AutoroleConfig } from '@/services/roles-api';
import { serversApi, type GuildRole } from '@/services/servers-api';
import {
  Loader2,
  User,
  Bot,
  AlertTriangle,
  ShieldCheck,
  Users,
  Sparkles,
  Info,
  CheckCircle2,
  LockKeyhole,
  Zap,
  UserPlus,
  Shield,
} from 'lucide-react';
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
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const initialConfigRef = useRef<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);

        const [configData, rolesData] = await Promise.all([
          rolesApi.getAutorole(guildId, userId),
          serversApi.getRoles(guildId),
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
        bot_role_id: config.bot_role.role_id,
      });

      setConfig(updated);
      initialConfigRef.current = JSON.stringify(updated);

      setFeedback({
        type: 'success',
        message: 'Die Autorole-Konfiguration wurde aktualisiert.',
      });
    } catch (err) {
      console.error('Failed to save autorole:', err);

      setFeedback({
        type: 'error',
        message: 'Die Änderungen konnten nicht übernommen werden.',
      });
    } finally {
      setSaving(false);
    }
  };

  const roleEntities = React.useMemo(
      () =>
          roles
              .filter((r) => r.name !== '@everyone')
              .map((r) => ({
                id: r.id,
                name: r.name,
                type: 0,
                color: r.color,
              })),
      [roles]
  );

  const dirty =
      config !== null &&
      initialConfigRef.current !== null &&
      JSON.stringify(config) !== initialConfigRef.current;

  const handleCancel = () => {
    if (initialConfigRef.current) {
      setConfig(JSON.parse(initialConfigRef.current));
      setFeedback(null);
    }
  };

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
          <p className="text-[#c1c7de] text-center max-w-md">
            {error || 'Ein unbekannter Fehler ist aufgetreten.'}
          </p>
        </div>
    );
  }

  const selectedJoinRole = roles.find(
      (role) => role.id === config.join_role.role_id
  );

  const selectedBotRole = roles.find(
      (role) => role.id === config.bot_role.role_id
  );

  return (
      <div className="space-y-5">
        {/* Feedback */}
        {feedback && (
            <div
                className={`flex items-center gap-3 p-4 rounded-xl border ${
                    feedback.type === 'success'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                }`}
            >
              {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
              ) : (
                  <AlertTriangle className="w-5 h-5 shrink-0" />
              )}
              <span className="text-sm font-medium">{feedback.message}</span>
            </div>
        )}

        {/* Hauptlayout: Autorole links, Hinweise rechts */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-stretch">

          {/* Linke Spalte: Autorole Cards untereinander */}
          <div className="flex flex-col gap-5 min-w-0">

            {/* Mitglieder-Autorole */}
            <SettingsCard
                size="sm"
                header={
                  <div className="w-full">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-[#c1c7de] font-medium flex items-center gap-2">
                        <User className="w-4 h-4 text-[#7de3ff]" />
                        Mitglieder-Autorole
                      </h3>

                      <span
                          className={`flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full border ${
                              config.join_role.enabled
                                  ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20'
                                  : 'text-[#8a90ad] bg-[#20263a] border-[#30364d]'
                          }`}
                      >
                    <span
                        className={`w-1.5 h-1.5 rounded-full ${
                            config.join_role.enabled
                                ? 'bg-emerald-400'
                                : 'bg-[#737b98]'
                        }`}
                    />
                        {config.join_role.enabled ? 'Aktiv' : 'Inaktiv'}
                  </span>
                    </div>

                    <p className="text-[#8a90ad] text-sm mt-2 leading-relaxed">
                      Weise neuen Mitgliedern automatisch eine festgelegte
                      Serverrolle zu und vereinfache damit deinen Onboarding-Prozess.
                    </p>
                  </div>
                }
            >
              <div className="space-y-4 mt-1.5">
                <div className="flex items-start gap-3 rounded-xl bg-[#171d2d] border border-[#292e46] p-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[#4b46c8]/15 flex items-center justify-center shrink-0">
                    <UserPlus className="w-4 h-4 text-[#7de3ff]" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#c1c7de]">
                      Automatische Begrüßung
                    </p>
                    <p className="text-xs text-[#8a90ad] mt-1 leading-relaxed">
                      Neue Mitglieder erhalten die ausgewählte Rolle direkt
                      beim Beitritt zum Server.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 py-1">
                  <div>
                    <p className="text-sm font-medium text-[#c1c7de]">
                      Funktion aktivieren
                    </p>
                    <p className="text-xs text-[#737b98] mt-0.5">
                      Automatische Rollenzuweisung
                    </p>
                  </div>

                  <StyledSwitch
                      checked={config.join_role.enabled}
                      onChange={(checked) =>
                          setConfig({
                            ...config,
                            join_role: {
                              ...config.join_role,
                              enabled: checked,
                            },
                          })
                      }
                  />
                </div>

                <div className="h-px bg-[#292e46]" />

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider flex items-center gap-2">
                      <Shield className="w-3.5 h-3.5" />
                      Zugewiesene Rolle
                    </label>

                    {config.join_role.role_id && (
                        <span className="text-[10px] text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Ausgewählt
                    </span>
                    )}
                  </div>

                  <DiscordSelect
                      kind="role"
                      items={roleEntities}
                      value={config.join_role.role_id || ''}
                      onChange={(val) =>
                          setConfig({
                            ...config,
                            join_role: {
                              ...config.join_role,
                              role_id: val || null,
                            },
                          })
                      }
                      placeholder="Rolle suchen..."
                      disabled={!config.join_role.enabled}
                  />

                  {selectedJoinRole && (
                      <div className="flex items-center gap-2.5 rounded-lg bg-[#171d2d] border border-[#292e46] px-3 py-2.5">
                    <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: selectedJoinRole.color
                              ? `#${selectedJoinRole.color.toString(16).padStart(6, '0')}`
                              : '#8a90ad',
                        }}
                    />
                        <span className="text-xs text-[#c1c7de] truncate">
                      {selectedJoinRole.name}
                    </span>
                        <span className="ml-auto text-[10px] text-[#737b98]">
                      Aktuelle Auswahl
                    </span>
                      </div>
                  )}

                  {!config.join_role.enabled && (
                      <p className="text-xs text-[#737b98] flex items-center gap-1.5">
                        <LockKeyhole className="w-3.5 h-3.5" />
                        Aktiviere die Funktion, um eine Rolle auszuwählen.
                      </p>
                  )}

                  {config.join_role.enabled && !config.join_role.role_id && (
                      <p className="text-xs text-amber-300/80 flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 shrink-0" />
                        Wähle eine Rolle aus, damit die Funktion verwendet werden kann.
                      </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1 text-[11px] text-[#737b98]">
                  <Sparkles className="w-3.5 h-3.5 text-[#7de3ff]" />
                  <span>Gilt ausschließlich für neu beitretende Mitglieder.</span>
                </div>
              </div>
            </SettingsCard>

            {/* Bot-Autorole */}
            <SettingsCard
                size="sm"
                header={
                  <div className="w-full">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-[#c1c7de] font-medium flex items-center gap-2">
                        <Bot className="w-4 h-4 text-[#7de3ff]" />
                        Bot-Autorole
                      </h3>

                      <span
                          className={`flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full border ${
                              config.bot_role.enabled
                                  ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20'
                                  : 'text-[#8a90ad] bg-[#20263a] border-[#30364d]'
                          }`}
                      >
                    <span
                        className={`w-1.5 h-1.5 rounded-full ${
                            config.bot_role.enabled
                                ? 'bg-emerald-400'
                                : 'bg-[#737b98]'
                        }`}
                    />
                        {config.bot_role.enabled ? 'Aktiv' : 'Inaktiv'}
                  </span>
                    </div>

                    <p className="text-[#8a90ad] text-sm mt-2 leading-relaxed">
                      Verwalte neue Bots automatisch mit einer eigenen Rolle und
                      behalte die Übersicht über deine Serverintegrationen.
                    </p>
                  </div>
                }
            >
              <div className="space-y-4 mt-1.5">
                <div className="flex items-start gap-3 rounded-xl bg-[#171d2d] border border-[#292e46] p-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[#4b46c8]/15 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-[#7de3ff]" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#c1c7de]">
                      Automatische Bot-Verwaltung
                    </p>
                    <p className="text-xs text-[#8a90ad] mt-1 leading-relaxed">
                      Neue Bot-Accounts werden beim Serverbeitritt automatisch
                      mit der konfigurierten Rolle versehen.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 py-1">
                  <div>
                    <p className="text-sm font-medium text-[#c1c7de]">
                      Funktion aktivieren
                    </p>
                    <p className="text-xs text-[#737b98] mt-0.5">
                      Automatische Bot-Rollenzuweisung
                    </p>
                  </div>

                  <StyledSwitch
                      checked={config.bot_role.enabled}
                      onChange={(checked) =>
                          setConfig({
                            ...config,
                            bot_role: {
                              ...config.bot_role,
                              enabled: checked,
                            },
                          })
                      }
                  />
                </div>

                <div className="h-px bg-[#292e46]" />

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Zugewiesene Rolle
                    </label>

                    {config.bot_role.role_id && (
                        <span className="text-[10px] text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Ausgewählt
                    </span>
                    )}
                  </div>

                  <DiscordSelect
                      kind="role"
                      items={roleEntities}
                      value={config.bot_role.role_id || ''}
                      onChange={(val) =>
                          setConfig({
                            ...config,
                            bot_role: {
                              ...config.bot_role,
                              role_id: val || null,
                            },
                          })
                      }
                      placeholder="Rolle suchen..."
                      disabled={!config.bot_role.enabled}
                  />

                  {selectedBotRole && (
                      <div className="flex items-center gap-2.5 rounded-lg bg-[#171d2d] border border-[#292e46] px-3 py-2.5">
                    <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: selectedBotRole.color
                              ? `#${selectedBotRole.color.toString(16).padStart(6, '0')}`
                              : '#8a90ad',
                        }}
                    />
                        <span className="text-xs text-[#c1c7de] truncate">
                      {selectedBotRole.name}
                    </span>
                        <span className="ml-auto text-[10px] text-[#737b98]">
                      Aktuelle Auswahl
                    </span>
                      </div>
                  )}

                  {!config.bot_role.enabled && (
                      <p className="text-xs text-[#737b98] flex items-center gap-1.5">
                        <LockKeyhole className="w-3.5 h-3.5" />
                        Aktiviere die Funktion, um eine Rolle auszuwählen.
                      </p>
                  )}

                  {config.bot_role.enabled && !config.bot_role.role_id && (
                      <p className="text-xs text-amber-300/80 flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 shrink-0" />
                        Wähle eine Rolle aus, damit die Funktion verwendet werden kann.
                      </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1 text-[11px] text-[#737b98]">
                  <Zap className="w-3.5 h-3.5 text-[#7de3ff]" />
                  <span>Gilt ausschließlich für neu beitretende Bots.</span>
                </div>
              </div>
            </SettingsCard>
          </div>

          {/* Rechte Spalte: Größere Informations-Card */}
          <aside className="min-w-0 h-full">
            <div className="rounded-2xl border border-[#292e46] bg-[#111522] p-5 lg:p-6 h-full flex flex-col">

              {/* Header */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#4b46c8]/15 flex items-center justify-center shrink-0">
                  <Info className="w-5 h-5 text-[#7de3ff]" />
                </div>

                <div>
                  <h4 className="text-sm font-bold text-[#c1c7de]">
                    Gut zu wissen
                  </h4>
                  <p className="text-xs text-[#737b98] mt-1">
                    Wichtige Informationen zur Autorole
                  </p>
                </div>
              </div>

              <div className="space-y-5 flex-1">

                {/* Hinweis 1 */}
                <div className="flex gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-[#7de3ff]/10 flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4 text-[#7de3ff]" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#c1c7de]">
                      Nur neue Beitritte
                    </p>
                    <p className="text-xs text-[#8a90ad] mt-1.5 leading-relaxed">
                      Die Autorole wird ausschließlich bei neuen Mitgliedern
                      und Bots angewendet, sobald diese deinem Server beitreten.
                    </p>
                  </div>
                </div>

                <div className="h-px bg-[#292e46]" />

                {/* Hinweis 2 */}
                <div className="flex gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-400/10 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-amber-300" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#c1c7de]">
                      Rollen-Hierarchie beachten
                    </p>
                    <p className="text-xs text-[#8a90ad] mt-1.5 leading-relaxed">
                      Die höchste Rolle von Astra muss in den
                      Discord-Servereinstellungen über den zugewiesenen Rollen
                      liegen.
                    </p>
                  </div>
                </div>

                <div className="h-px bg-[#292e46]" />

                {/* Hinweis 3 */}
                <div className="flex gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-[#4b46c8]/15 flex items-center justify-center shrink-0">
                    <UserPlus className="w-4 h-4 text-[#aaa5ff]" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#c1c7de]">
                      Keine rückwirkende Zuweisung
                    </p>
                    <p className="text-xs text-[#8a90ad] mt-1.5 leading-relaxed">
                      Bereits vorhandene Mitglieder und Bots erhalten die
                      ausgewählte Rolle nicht nachträglich.
                    </p>
                  </div>
                </div>
              </div>

              {/* Astra-Tipp */}
              <div className="rounded-xl border border-[#292e46] bg-[#171d2d] p-4 mt-6">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-[#7de3ff]/10 flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5 text-[#7de3ff]" />
                  </div>

                  <span className="text-xs font-semibold text-[#c1c7de]">
                  Astra-Tipp
                </span>
                </div>

                <p className="text-xs text-[#8a90ad] leading-relaxed">
                  Verwende unterschiedliche Rollen für Mitglieder und Bots,
                  um Berechtigungen und Serverzugriffe sauber voneinander
                  zu trennen.
                </p>
              </div>
            </div>
          </aside>
        </div>

        <SettingsSaveBar
            dirty={dirty}
            saving={saving}
            onSave={handleSave}
            onCancel={handleCancel}
        />
      </div>
  );
};
