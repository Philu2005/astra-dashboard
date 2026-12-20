
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Mic,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react';

import {
  tempVoiceApi,
  type TempVoiceConfig,
  type TempVoiceUpdatePayload,
} from '@/services/tempvoice-api';
import {
  serversApi,
  type GuildRole,
} from '@/services/servers-api';

import { ModuleSettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { SettingsSaveBar } from '@/components/settings/SettingsSaveBar';
import DiscordSelect from '@/components/ui/DiscordSelect';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import { StyledButton } from '@/components/ui/StyledButton';
import { cn } from '@/lib/utils';

const VISIBILITY_OPTIONS = [
  {
    value: 'jeder',
    label: 'Jeder',
    description: 'Alle Mitglieder können die temporären Kanäle nutzen.',
    icon: <Users className="h-4 w-4" />,
  },
  {
    value: 'rolle',
    label: 'Bestimmte Rolle',
    description: 'Der Zugriff wird an eine Discord-Rolle gebunden.',
    icon: <Shield className="h-4 w-4" />,
  },
  {
    value: 'privat',
    label: 'Privat',
    description: 'Die temporären Kanäle werden privat behandelt.',
    icon: <EyeOff className="h-4 w-4" />,
  },
] as const;

type Visibility = 'jeder' | 'rolle' | 'privat';

interface Feedback {
  type: 'success' | 'error';
  message: string;
}

interface ConfigSnapshot {
  visibility: Visibility;
  roleId: string;
}

const getConfigRoleId = (config: TempVoiceConfig | null): string => {
  return (
      (config as (TempVoiceConfig & { role_id?: string }) | null)?.role_id ||
      ''
  );
};

const normalizeVisibility = (
    visibility: string | undefined,
): Visibility => {
  if (
      visibility === 'rolle' ||
      visibility === 'privat' ||
      visibility === 'jeder'
  ) {
    return visibility;
  }

  return 'jeder';
};

const createSnapshot = (
    visibility: Visibility,
    roleId: string,
): string => {
  return JSON.stringify({
    visibility,
    roleId: visibility === 'rolle' ? roleId : '',
  } satisfies ConfigSnapshot);
};

const TempVoicePage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();

  const requestId = useRef(0);
  const initialRef = useRef<string>('');

  const [config, setConfig] = useState<TempVoiceConfig | null>(null);
  const [roles, setRoles] = useState<GuildRole[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const [visibility, setVisibility] = useState<Visibility>('jeder');
  const [roleId, setRoleId] = useState('');

  const [deleteOpen, setDeleteOpen] = useState(false);

  /**
   * Lädt Konfiguration und Rollen des aktuell ausgewählten Servers.
   * Verspätete Antworten vorheriger Requests werden ignoriert.
   */
  const loadData = useCallback(async () => {
    const currentRequest = ++requestId.current;

    if (!guildId) {
      setError('Es konnte kein Server ausgewählt werden.');
      setLoading(false);
      return false;
    }

    setLoading(true);
    setError(null);
    setFeedback(null);

    setConfig(null);
    setRoles([]);
    setVisibility('jeder');
    setRoleId('');
    initialRef.current = '';

    try {
      const [configResponse, rolesResponse] = await Promise.all([
        tempVoiceApi.getConfig(guildId),
        serversApi.getRoles(guildId),
      ]);

      if (currentRequest !== requestId.current) return false;

      const currentConfig = configResponse ?? null;
      const currentVisibility = normalizeVisibility(
          currentConfig?.visibility,
      );
      const currentRoleId = getConfigRoleId(currentConfig);

      setConfig(currentConfig);
      setRoles(rolesResponse.roles || []);
      setVisibility(currentVisibility);
      setRoleId(currentRoleId);

      initialRef.current = createSnapshot(
          currentVisibility,
          currentRoleId,
      );

      return true;
    } catch (err: unknown) {
      if (currentRequest !== requestId.current) return false;

      setError(
          err instanceof Error
              ? err.message
              : 'Die Temporary-Voice-Konfiguration konnte nicht geladen werden.',
      );

      return false;
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, [guildId]);

  useEffect(() => {
    void loadData();

    return () => {
      requestId.current += 1;
    };
  }, [loadData]);

  const roleEntities = useMemo(
      () =>
          roles
              .filter((role) => role.name !== '@everyone')
              .map((role) => ({
                id: role.id,
                name: role.name,
                type: 0,
                color: role.color,
              })),
      [roles],
  );

  const dirty = useMemo(() => {
    if (!config || !initialRef.current) return false;

    return (
        createSnapshot(visibility, roleId) !== initialRef.current
    );
  }, [config, visibility, roleId]);

  const handleCancel = () => {
    if (!config) return;

    const savedVisibility = normalizeVisibility(config.visibility);
    const savedRoleId = getConfigRoleId(config);

    setVisibility(savedVisibility);
    setRoleId(savedRoleId);
    setFeedback(null);

    initialRef.current = createSnapshot(
        savedVisibility,
        savedRoleId,
    );
  };

  const handleSave = async () => {
    if (!guildId || !config || saving) return;

    if (visibility === 'rolle' && !roleId) {
      setFeedback({
        type: 'error',
        message: 'Bitte wähle zuerst eine Discord-Rolle aus.',
      });
      return;
    }

    try {
      setSaving(true);
      setFeedback(null);

      const payload: TempVoiceUpdatePayload = {
        visibility,
      };

      if (visibility === 'rolle') {
        payload.role_id = roleId;
      }

      await tempVoiceApi.updateConfig(guildId, payload);

      // Nach dem Speichern den tatsächlichen Backend-Zustand abrufen.
      const refreshedConfig = await tempVoiceApi.getConfig(guildId);

      const currentConfig = refreshedConfig ?? null;
      const currentVisibility = normalizeVisibility(
          currentConfig?.visibility,
      );
      const currentRoleId = getConfigRoleId(currentConfig);

      setConfig(currentConfig);
      setVisibility(currentVisibility);
      setRoleId(currentRoleId);

      initialRef.current = createSnapshot(
          currentVisibility,
          currentRoleId,
      );

      setFeedback({
        type: 'success',
        message: 'Die Temporary-Voice-Konfiguration wurde erfolgreich gespeichert.',
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
            err instanceof Error
                ? err.message
                : 'Beim Speichern der Konfiguration ist ein Fehler aufgetreten.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!guildId || deleting) return;

    try {
      setDeleting(true);
      setFeedback(null);

      await tempVoiceApi.deleteConfig(guildId);

      const refreshedConfig = await tempVoiceApi.getConfig(guildId);
      const currentConfig = refreshedConfig ?? null;
      const currentVisibility = normalizeVisibility(
          currentConfig?.visibility,
      );
      const currentRoleId = getConfigRoleId(currentConfig);

      setConfig(currentConfig);
      setVisibility(currentVisibility);
      setRoleId(currentRoleId);

      initialRef.current = createSnapshot(
          currentVisibility,
          currentRoleId,
      );

      setDeleteOpen(false);

      setFeedback({
        type: 'success',
        message: 'Temporary Voice wurde deaktiviert.',
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
            err instanceof Error
                ? err.message
                : 'Temporary Voice konnte nicht deaktiviert werden.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const enabled = !!config?.enabled;

  return (
      <div className="space-y-4 pb-8">
        <SettingsPageHeader
            heading="Temporary Voice"
            description="Konfiguriere Sichtbarkeit und Zugriffsberechtigungen deiner temporären Sprachkanäle."
            backTo={`/servers/${guildId}/modules/tempvoice`}
            backLabel="Zur Übersicht"
        />

        {/* Loading */}
        {loading && (
            <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-2xl border border-[#2d3246] bg-[#141728]">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-astra-purple border-t-transparent" />
              <span className="text-xs text-[#8b8fad]">
            Aktuelle Einstellungen werden geladen ...
          </span>
            </div>
        )}

        {/* Error */}
        {!loading && error && (
            <ModuleSettingsCard size="md">
              <div className="flex flex-col items-center gap-3 py-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-400">
                  <AlertCircle className="h-6 w-6" />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Einstellungen konnten nicht geladen werden
                  </h3>
                  <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#8b8fad]">
                    {error}
                  </p>
                </div>

                <StyledButton
                    variant="secondary"
                    size="sm"
                    onClick={() => void loadData()}
                >
                  Erneut versuchen
                </StyledButton>
              </div>
            </ModuleSettingsCard>
        )}

        {!loading && !error && config && (
            <>
              {/* Feedback */}
              {feedback && (
                  <div
                      role="status"
                      className={cn(
                          'flex items-start gap-3 rounded-xl border p-3.5',
                          feedback.type === 'success'
                              ? 'border-emerald-500/25 bg-emerald-500/[0.07] text-emerald-300'
                              : 'border-rose-500/25 bg-rose-500/[0.07] text-rose-300',
                      )}
                  >
                    {feedback.type === 'success' ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}

                    <p className="min-w-0 flex-1 text-sm leading-relaxed">
                      {feedback.message}
                    </p>

                    <button
                        type="button"
                        onClick={() => setFeedback(null)}
                        aria-label="Meldung schließen"
                        className="shrink-0 rounded-md p-1 text-current/70 transition-colors hover:bg-white/5 hover:text-current"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
              )}

              {/* Status */}
              <ModuleSettingsCard
                  size="md"
                  header={
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan">
                          <Mic className="h-4 w-4" />
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-[#dbe3ff]">
                            Modulstatus
                          </h3>
                          <p className="text-xs text-[#8b8fad]">
                            Aktueller Zustand von Temporary Voice
                          </p>
                        </div>
                      </div>

                      <span
                          className={cn(
                              'inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-wider',
                              enabled
                                  ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                                  : 'border-[#343a53] bg-[#20263a] text-[#8b8fad]',
                          )}
                      >
                  <span
                      className={cn(
                          'h-1.5 w-1.5 rounded-full',
                          enabled ? 'bg-emerald-400' : 'bg-[#737b98]',
                      )}
                  />
                        {enabled ? 'Aktiv' : 'Inaktiv'}
                </span>
                    </div>
                  }
              >
                <div className="flex items-start gap-3 rounded-xl border border-[#2d3246] bg-[#101321]/80 p-3.5">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-astra-cyan" />

                  <div>
                    <p className="text-sm font-medium text-[#dbe3ff]">
                      {enabled
                          ? 'Temporary Voice ist eingerichtet.'
                          : 'Temporary Voice ist derzeit nicht aktiv.'}
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-[#8b8fad]">
                      {enabled
                          ? 'Du kannst die Zugriffsberechtigungen und Sichtbarkeit weiter unten anpassen.'
                          : 'Die Konfiguration kann derzeit nicht über diese Seite aktiviert werden. Verwende den vorgesehenen Bot-Befehl zur Einrichtung.'}
                    </p>
                  </div>
                </div>
              </ModuleSettingsCard>

              {enabled && (
                  <>
                    {/* Visibility */}
                    <ModuleSettingsCard
                        size="md"
                        header={
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-astra-purple/20 bg-astra-purple/10 text-astra-purple">
                              {visibility === 'privat' ? (
                                  <EyeOff className="h-4 w-4" />
                              ) : (
                                  <Eye className="h-4 w-4" />
                              )}
                            </div>

                            <div>
                              <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                Sichtbarkeit & Zugriff
                              </h3>
                              <p className="text-xs text-[#8b8fad]">
                                Bestimme, wer temporäre Kanäle nutzen darf.
                              </p>
                            </div>
                          </div>
                        }
                    >
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          {VISIBILITY_OPTIONS.map((option) => {
                            const selected = visibility === option.value;

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => {
                                      setVisibility(option.value);
                                      setFeedback(null);
                                    }}
                                    className={cn(
                                        'group flex min-w-0 flex-col items-start rounded-xl border p-3.5 text-left transition-colors duration-200',
                                        selected
                                            ? 'border-astra-purple/60 bg-astra-purple/10'
                                            : 'border-[#2d3246] bg-[#101321]/80 hover:border-[#414866] hover:bg-[#141728]',
                                    )}
                                >
                                  <div className="flex w-full items-center justify-between gap-2">
                                    <div
                                        className={cn(
                                            'flex h-9 w-9 items-center justify-center rounded-lg border transition-colors',
                                            selected
                                                ? 'border-astra-purple/30 bg-astra-purple/15 text-astra-purple'
                                                : 'border-[#343a53] bg-[#1a1f33] text-[#8b8fad]',
                                        )}
                                    >
                                      {option.icon}
                                    </div>

                                    <span
                                        className={cn(
                                            'h-4 w-4 rounded-full border-2 transition-colors',
                                            selected
                                                ? 'border-astra-purple bg-astra-purple shadow-[inset_0_0_0_3px_#141728]'
                                                : 'border-[#515873]',
                                        )}
                                    />
                                  </div>

                                  <span
                                      className={cn(
                                          'mt-3 text-sm font-semibold',
                                          selected ? 'text-white' : 'text-[#c1c7de]',
                                      )}
                                  >
                            {option.label}
                          </span>

                                  <span className="mt-1 text-xs leading-relaxed text-[#8b8fad]">
                            {option.description}
                          </span>
                                </button>
                            );
                          })}
                        </div>

                        {/* Role selection */}
                        {visibility === 'rolle' && (
                            <div className="space-y-3 rounded-xl border border-astra-purple/20 bg-astra-purple/[0.05] p-4">
                              <div className="flex items-center gap-2">
                                <Shield className="h-4 w-4 text-astra-cyan" />
                                <label className="text-sm font-semibold text-[#dbe3ff]">
                                  Erforderliche Discord-Rolle
                                </label>
                              </div>

                              <p className="text-xs leading-relaxed text-[#8b8fad]">
                                Wähle die Rolle aus, die für den Zugriff auf die
                                temporären Sprachkanäle erforderlich sein soll.
                              </p>

                              <DiscordSelect
                                  kind="role"
                                  items={roleEntities}
                                  value={roleId}
                                  onChange={(value) => {
                                    setRoleId(value);
                                    setFeedback(null);
                                  }}
                                  placeholder="Discord-Rolle auswählen ..."
                              />

                              {!roleId && (
                                  <p className="flex items-center gap-1.5 text-xs text-amber-400">
                                    <AlertCircle className="h-3.5 w-3.5" />
                                    Bitte wähle eine Rolle aus.
                                  </p>
                              )}
                            </div>
                        )}
                      </div>
                    </ModuleSettingsCard>

                    {/* Configuration info */}
                    <ModuleSettingsCard
                        size="md"
                        header={
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan">
                              <Info className="h-4 w-4" />
                            </div>

                            <div>
                              <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                Aktuelle Zugriffskonfiguration
                              </h3>
                              <p className="text-xs text-[#8b8fad]">
                                Übersicht deiner ausgewählten Einstellungen
                              </p>
                            </div>
                          </div>
                        }
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-3 rounded-lg border border-[#2d3246] bg-[#101321]/80 px-3.5 py-3">
                    <span className="text-xs text-[#8b8fad]">
                      Sichtbarkeit
                    </span>
                          <span className="text-xs font-semibold text-[#dbe3ff]">
                      {VISIBILITY_OPTIONS.find(
                          (option) => option.value === visibility,
                      )?.label}
                    </span>
                        </div>

                        {visibility === 'rolle' && (
                            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#2d3246] bg-[#101321]/80 px-3.5 py-3">
                      <span className="text-xs text-[#8b8fad]">
                        Rollenbindung
                      </span>
                              <span className="max-w-[60%] truncate text-xs font-semibold text-[#dbe3ff]">
                        {roles.find((role) => role.id === roleId)?.name ||
                            'Keine Rolle ausgewählt'}
                      </span>
                            </div>
                        )}
                      </div>
                    </ModuleSettingsCard>

                    {/* Danger zone */}
                    <ModuleSettingsCard
                        size="md"
                        header={
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-400">
                              <Trash2 className="h-4 w-4" />
                            </div>

                            <div>
                              <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                Gefahrenzone
                              </h3>
                              <p className="text-xs text-[#8b8fad]">
                                Irreversible Modulaktion
                              </p>
                            </div>
                          </div>
                        }
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#dbe3ff]">
                            Temporary Voice deaktivieren
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#8b8fad]">
                            Entfernt die bestehende Einrichtung und deaktiviert
                            das System auf diesem Server.
                          </p>
                        </div>

                        <StyledButton
                            variant="danger"
                            size="sm"
                            leftIcon={<Trash2 />}
                            onClick={() => setDeleteOpen(true)}
                        >
                          Deaktivieren
                        </StyledButton>
                      </div>
                    </ModuleSettingsCard>

                    {/* Save bar */}
                    <SettingsSaveBar
                        dirty={dirty}
                        saving={saving}
                        onSave={() => void handleSave()}
                        onCancel={handleCancel}
                    />
                  </>
              )}
            </>
        )}

        <AstraConfirmDialog
            open={deleteOpen}
            title="Temporary Voice deaktivieren"
            description="Möchtest du Temporary Voice wirklich deaktivieren? Die bestehende Einrichtung wird entfernt."
            confirmLabel="Deaktivieren"
            loading={deleting}
            onConfirm={() => void handleDelete()}
            onCancel={() => {
              if (!deleting) setDeleteOpen(false);
            }}
        />
      </div>
  );
};

export default TempVoicePage;
