import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, Mic, Eye, Trash2, CheckCircle2, Info, Shield } from 'lucide-react';
import { tempVoiceApi, type TempVoiceConfig, type TempVoiceUpdatePayload } from '@/services/tempvoice-api';
import { serversApi, type GuildRole, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { useChannelResources } from '@/hooks/useChannelResources';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { StyledSwitch } from '@/components/ui/StyledSwitch';
import DiscordSelect from '@/components/ui/DiscordSelect';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import SettingsSaveBar from '@/components/settings/SettingsSaveBar';

const VISIBILITY_OPTIONS = [
  { value: 'jeder', label: 'Jeder' },
  { value: 'rolle', label: 'Nur bestimmte Rolle' },
  { value: 'privat', label: 'Privat' },
] as const;

const TempVoicePage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [config, setConfig] = useState<TempVoiceConfig | null>(null);
  const [roles, setRoles] = useState<GuildRole[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [visibility, setVisibility] = useState<'jeder' | 'rolle' | 'privat'>('jeder');
  const [roleId, setRoleId] = useState<string>('');

  const initialRef = useRef<string>('');

  const { channelResources } = useChannelResources(channels, categories);
  const voiceChannelResources = useMemo(
    () => channelResources.filter(ch => ch.type === 2),
    [channelResources],
  );

  useEffect(() => {
    if (!guildId) return;
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const [cfg, rolesData, channelsData, catsData] = await Promise.all([
          tempVoiceApi.getConfig(guildId!),
          serversApi.getRoles(guildId!),
          serversApi.getChannels(guildId!),
          serversApi.getCategories(guildId!),
        ]);
        if (cancelled) return;
        setConfig(cfg);
        setVisibility(cfg.visibility || 'jeder');
        // Falls Backend eine Rollenbindung liefert, hier übernehmen (optional)
        // @ts-expect-error: role_id ist ggf. Teil der API-Antwort, aber im Typ optional
        if ((cfg as any).role_id) setRoleId((cfg as any).role_id as string);
        setRoles(rolesData.roles);
        setChannels(channelsData.channels);
        setCategories(catsData.categories);
        initialRef.current = JSON.stringify({ visibility: cfg.visibility || 'jeder', roleId: (cfg as any)?.role_id || '' });
        setError(null);
      } catch (err) {
        if (!cancelled) setError('Die Konfiguration konnte nicht geladen werden.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [guildId]);

  // Änderungen gelten, wenn entweder Sichtbarkeit oder (bei Modus "rolle") die ausgewählte Rolle abweicht
  const dirty = initialRef.current !== '' && JSON.stringify({ visibility, roleId: visibility === 'rolle' ? roleId : '' }) !== initialRef.current;

  const roleEntities = useMemo(
    () => roles.filter(r => r.name !== '@everyone').map(r => ({ id: r.id, name: r.name, type: 0, color: r.color })),
    [roles],
  );

  const handleSave = async () => {
    if (!guildId) return;
    try {
      setSaving(true);
      setFeedback(null);
      const payload: TempVoiceUpdatePayload = { visibility };
      if (visibility === 'rolle' && roleId) payload.role_id = roleId;
      await tempVoiceApi.updateConfig(guildId, payload);
      const cfg = await tempVoiceApi.getConfig(guildId);
      setConfig(cfg);
      setVisibility(cfg.visibility);
      // Snapshot nach Speichern aktualisieren
      // @ts-expect-error siehe oben: role_id optional akzeptieren
      initialRef.current = JSON.stringify({ visibility: cfg.visibility, roleId: (cfg as any)?.role_id || (visibility === 'rolle' ? roleId : '') });
      setFeedback({ type: 'success', message: 'Konfiguration gespeichert.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Fehler beim Speichern.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!guildId) return;
    try {
      setDeleting(true);
      await tempVoiceApi.deleteConfig(guildId);
      const cfg = await tempVoiceApi.getConfig(guildId);
      setConfig(cfg);
      setVisibility(cfg.visibility || 'jeder');
      // Nach Deaktivierung Snapshot zurücksetzen
      // @ts-expect-error optionales Feld role_id tolerieren
      initialRef.current = JSON.stringify({ visibility: cfg.visibility || 'jeder', roleId: '' });
      setDeleteOpen(false);
      setFeedback({ type: 'success', message: 'Temporary Voice wurde deaktiviert.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Fehler beim Deaktivieren.' });
    } finally {
      setDeleting(false);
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
        <p className="text-[#c1c7de] text-center max-w-md">{error || 'Ein unbekannter Fehler ist aufgetreten.'}</p>
      </div>
    );
  }

  const hubChannel = channels.find(c => c.id === config.hub_channel_id);
  const categoryName = categories.find(c => c.id === config.category_id)?.name;

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Temporary Voice"
        description="Konfiguriere automatisch erstellte temporäre Sprachkanäle über einen Join-Hub."
        backTo={`/servers/${guildId}/modules/tempvoice`}
        backLabel="Übersicht"
      />

      {feedback && (
        <div className={`flex items-center gap-3 p-4 rounded-xl border ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {feedback.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
          <span className="text-sm font-medium">{feedback.message}</span>
        </div>
      )}

      <SettingsCard
        size="sm"
        header={
          <div className="w-full">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[#c1c7de] font-medium flex items-center gap-2">
                <Mic className="w-4 h-4 text-[#7de3ff]" />
                Status
              </h3>
              <span className={`flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full border ${config.enabled ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20' : 'text-[#8a90ad] bg-[#20263a] border-[#30364d]'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${config.enabled ? 'bg-emerald-400' : 'bg-[#737b98]'}`} />
                {config.enabled ? 'Aktiv' : 'Inaktiv'}
              </span>
            </div>
          </div>
        }
      >
        <div className="space-y-3 mt-1">
          {config.enabled && (
            <>
              <div className="flex items-center gap-2.5 rounded-lg bg-[#171d2d] border border-[#292e46] px-3 py-2.5">
                <Mic className="w-4 h-4 text-[#7de3ff] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-[#8a90ad]">Join-Hub</p>
                  <p className="text-sm text-[#c1c7de] truncate">{hubChannel?.name || config.hub_channel_id || '–'}</p>
                </div>
              </div>
              {categoryName && (
                <div className="flex items-center gap-2.5 rounded-lg bg-[#171d2d] border border-[#292e46] px-3 py-2.5">
                  <Info className="w-4 h-4 text-[#7de3ff] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-[#8a90ad]">Kategorie</p>
                    <p className="text-sm text-[#c1c7de] truncate">{categoryName}</p>
                  </div>
                </div>
              )}
            </>
          )}
          {!config.enabled && (
            <p className="text-sm text-[#8a90ad]">Temporary Voice ist derzeit nicht eingerichtet. Verwende den Bot-Befehl, um es zu aktivieren.</p>
          )}
        </div>
      </SettingsCard>

      {config.enabled && (
        <>
          <SettingsCard
            size="sm"
            header={
              <h3 className="text-[#c1c7de] font-medium flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#7de3ff]" />
                Sichtbarkeit
              </h3>
            }
          >
            <div className="space-y-4 mt-1">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Sichtbarkeit</label>
                <div className="flex flex-wrap gap-2">
                  {VISIBILITY_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setVisibility(opt.value)}
                      className={`px-3 py-2 rounded-lg border text-sm font-medium transition-all duration-150 ${visibility === opt.value ? 'border-[#5f58d8] bg-[#4b46c8]/20 text-white' : 'border-[#2a2f45] bg-[#0f1220] text-[#8a90ad] hover:border-[#3d4260] hover:text-[#c1c7de]'}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {visibility === 'rolle' && (
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5" />
                    Rolle
                  </label>
                  <DiscordSelect
                    kind="role"
                    items={roleEntities}
                    value={roleId}
                    onChange={(val) => setRoleId(val)}
                    placeholder="Rolle auswählen…"
                  />
                </div>
              )}
            </div>
          </SettingsCard>

          <SettingsCard
            size="sm"
            header={
              <h3 className="text-[#c1c7de] font-medium flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-rose-400" />
                Gefahrenzone
              </h3>
            }
          >
            <div className="flex items-center justify-between gap-3 mt-1">
              <div>
                <p className="text-sm font-medium text-[#c1c7de]">Temporary Voice deaktivieren</p>
                <p className="text-xs text-[#737b98] mt-0.5">Entfernt die Einrichtung und deaktiviert das System.</p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="px-3 py-2 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-300 text-sm font-semibold hover:bg-rose-500/20 transition-colors"
              >
                Deaktivieren
              </button>
            </div>
          </SettingsCard>
        </>
      )}

      <SettingsSaveBar dirty={dirty} saving={saving} onSave={handleSave} onCancel={() => { setVisibility(config.visibility); setFeedback(null); }} />

      <AstraConfirmDialog
        open={deleteOpen}
        title="Temporary Voice deaktivieren"
        description="Möchtest du Temporary Voice wirklich deaktivieren? Die Einrichtung wird entfernt."
        confirmLabel="Deaktivieren"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
};

export default TempVoicePage;
