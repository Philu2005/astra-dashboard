import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, Hash, CheckCircle2, Trash2 } from 'lucide-react';
import { countingApi, type CountingConfig } from '@/services/counting-api';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { useChannelResources } from '@/hooks/useChannelResources';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleChannelSelect } from '@/components/module-ui/ModuleChannelSelect';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import SettingsSaveBar from '@/components/settings/SettingsSaveBar';
import { ModuleStatusBadge, deriveModuleState } from '@/components/module-ui/ModuleStatusBadge';

const CountingPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [config, setConfig] = useState<CountingConfig | null>(null);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [selectedChannel, setSelectedChannel] = useState<string>('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const initialChannelRef = useRef<string>('');

  const { textChannelResources } = useChannelResources(channels, categories);

  useEffect(() => {
    if (!guildId) return;
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const [cfg, channelsData, catsData] = await Promise.all([
          countingApi.getConfig(guildId!),
          serversApi.getChannels(guildId!),
          serversApi.getCategories(guildId!),
        ]);
        if (cancelled) return;
        setConfig(cfg);
        setSelectedChannel(cfg.channel_id || '');
        initialChannelRef.current = cfg.channel_id || '';
        setChannels(channelsData.channels);
        setCategories(catsData.categories);
        setError(null);
      } catch {
        if (!cancelled) setError('Die Konfiguration konnte nicht geladen werden.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [guildId]);

  const dirty = initialChannelRef.current !== selectedChannel;

  const handleSave = async () => {
    if (!guildId || !selectedChannel) return;
    try {
      setSaving(true);
      setFeedback(null);
      await countingApi.setChannel(guildId, selectedChannel);
      const cfg = await countingApi.getConfig(guildId);
      setConfig(cfg);
      setSelectedChannel(cfg.channel_id || '');
      initialChannelRef.current = cfg.channel_id || '';
      setFeedback({ type: 'success', message: 'Zählkanal gespeichert.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Fehler beim Speichern.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDisable = async () => {
    if (!guildId) return;
    try {
      setDeleting(true);
      await countingApi.disable(guildId);
      const cfg = await countingApi.getConfig(guildId);
      setConfig(cfg);
      setSelectedChannel(cfg.channel_id || '');
      initialChannelRef.current = cfg.channel_id || '';
      setDeleteOpen(false);
      setFeedback({ type: 'success', message: 'Counting wurde deaktiviert.' });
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

  const currentChannelName = channels.find(c => c.id === config.channel_id)?.name;

  const configured = !!config.channel_id;
  const state = deriveModuleState(!!config.enabled, configured);

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Counting"
        description="Verwalte den Zählkanal deines Servers."
        backTo={`/servers/${guildId}/modules/counting`}
        backLabel="Übersicht"
      />

      {/* Globaler Statushinweis */}
      <div className="-mt-2">
        <ModuleStatusBadge state={state} />
      </div>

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
                <Hash className="w-4 h-4 text-[#7de3ff]" />
                Status
              </h3>
              <ModuleStatusBadge state={state} />
            </div>
          </div>
        }
      >
        <div className="space-y-3 mt-1">
          {state !== 'disabled' && (
            <>
              <div className="flex items-center gap-2.5 rounded-lg bg-[#171d2d] border border-[#292e46] px-3 py-2.5">
                <Hash className="w-4 h-4 text-[#7de3ff] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-[#8a90ad]">Aktueller Kanal</p>
                  <p className="text-sm text-[#c1c7de] truncate">{currentChannelName || config.channel_id || '–'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg bg-[#171d2d] border border-[#292e46] px-3 py-2.5">
                <span className="text-lg">🔢</span>
                <div className="min-w-0">
                  <p className="text-xs text-[#8a90ad]">Aktueller Zählerstand</p>
                  <p className="text-sm text-[#c1c7de] font-semibold">{config.current}</p>
                </div>
              </div>
              {state === 'unconfigured' && (
                <div className="flex items-center gap-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-amber-300/90">Hinweis</p>
                    <p className="text-sm text-amber-200">Modul ist aktiv, aber kein Zähl‑Kanal ist gesetzt.</p>
                  </div>
                </div>
              )}
            </>
          )}
          {state === 'disabled' && (
            <p className="text-sm text-[#8a90ad]">Counting ist derzeit nicht aktiv.</p>
          )}
        </div>
      </SettingsCard>

      <SettingsCard
        size="sm"
        header={
          <h3 className="text-[#c1c7de] font-medium flex items-center gap-2">
            <Hash className="w-4 h-4 text-[#7de3ff]" />
            Zählkanal
          </h3>
        }
      >
        <div className="space-y-2 mt-1">
          <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Kanal auswählen</label>
          <ModuleChannelSelect
            items={textChannelResources}
            value={selectedChannel}
            onChange={(val) => setSelectedChannel(val)}
            placeholder="Textkanal auswählen…"
          />
        </div>
      </SettingsCard>

      {config.enabled && (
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
              <p className="text-sm font-medium text-[#c1c7de]">Counting deaktivieren</p>
              <p className="text-xs text-[#737b98] mt-0.5">Deaktiviert das Zählsystem.</p>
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
      )}

      <SettingsSaveBar dirty={dirty} saving={saving} onSave={handleSave} onCancel={() => { setSelectedChannel(initialChannelRef.current); setFeedback(null); }} />

      <AstraConfirmDialog
        open={deleteOpen}
        title="Counting deaktivieren"
        description="Möchtest du Counting wirklich deaktivieren?"
        confirmLabel="Deaktivieren"
        loading={deleting}
        onConfirm={handleDisable}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
};

export default CountingPage;
