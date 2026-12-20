import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, Cake, CheckCircle2, Clock, Globe, MessageSquare } from 'lucide-react';
import { birthdayApi, type BirthdayConfig, type BirthdayUpdatePayload } from '@/services/birthday-api';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { useChannelResources } from '@/hooks/useChannelResources';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleChannelSelect } from '@/components/module-ui/ModuleChannelSelect';
import { ModuleTextarea, ModuleTextInput } from '@/components/module-ui/controls';
import { PlaceholderChips, PlaceholderPreview } from '@/components/module-ui/PlaceholderHelp';
import { StyledSwitch } from '@/components/ui/StyledSwitch';
import SettingsSaveBar from '@/components/settings/SettingsSaveBar';

const COMMON_TIMEZONES = [
  'Europe/Berlin', 'Europe/Vienna', 'Europe/Zurich', 'Europe/London',
  'Europe/Paris', 'Europe/Amsterdam', 'Europe/Rome', 'Europe/Madrid',
  'America/New_York', 'America/Chicago', 'America/Los_Angeles',
  'Asia/Tokyo', 'Asia/Shanghai', 'Australia/Sydney', 'UTC',
];

const BirthdayPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [config, setConfig] = useState<BirthdayConfig | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Editable fields
  const [channelId, setChannelId] = useState('');
  const [messageTemplate, setMessageTemplate] = useState('');
  const messageRef = useRef<HTMLTextAreaElement | null>(null);
  const [sendHour, setSendHour] = useState(9);
  const [sendMinute, setSendMinute] = useState(0);
  const [timeStr, setTimeStr] = useState('09:00');
  const [timeError, setTimeError] = useState<string | null>(null);
  const [tzName, setTzName] = useState('Europe/Berlin');
  const [useEmbed, setUseEmbed] = useState(true);

  const initialRef = useRef<string>('');

  const { textChannelResources } = useChannelResources(channels, categories);

  const buildSnapshot = () => JSON.stringify({
    enabled,
    channelId,
    messageTemplate,
    sendHour,
    sendMinute,
    tzName,
    useEmbed
  });

  useEffect(() => {
    if (!guildId) return;
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const [cfg, channelsData, catsData] = await Promise.all([
          birthdayApi.getConfig(guildId!),
          serversApi.getChannels(guildId!),
          serversApi.getCategories(guildId!),
        ]);
        if (cancelled) return;
        setConfig(cfg);
        setEnabled(cfg.enabled);
        setChannelId(cfg.channel_id || '');
        setMessageTemplate(cfg.message_template || '');
        setSendHour(cfg.send_hour ?? 9);
        setSendMinute(cfg.send_minute ?? 0);
        const hh = String(cfg.send_hour ?? 9).padStart(2, '0');
        const mm = String(cfg.send_minute ?? 0).padStart(2, '0');
        setTimeStr(`${hh}:${mm}`);
        setTzName(cfg.tz_name || 'Europe/Berlin');
        setUseEmbed(cfg.use_embed ?? true);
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

  // Set initial snapshot after config loaded
  useEffect(() => {
    if (config) {
      initialRef.current = JSON.stringify({
        enabled: config.enabled,
        channelId: config.channel_id || '',
        messageTemplate: config.message_template || '',
        sendHour: config.send_hour ?? 9,
        sendMinute: config.send_minute ?? 0,
        tzName: config.tz_name || 'Europe/Berlin',
        useEmbed: config.use_embed ?? true,
      });
    }
  }, [config]);

  const dirty = initialRef.current !== '' && buildSnapshot() !== initialRef.current;

  const handleSave = async () => {
    if (!guildId) return;
    try {
      setSaving(true);
      setFeedback(null);
      const payload: BirthdayUpdatePayload = {};
      if (enabled !== config?.enabled) {
        await birthdayApi.setEnabled(guildId, enabled);
      }
      if (channelId) payload.channel_id = channelId;
      if (messageTemplate) payload.message_template = messageTemplate;
      payload.send_hour = sendHour;
      payload.send_minute = sendMinute;
      payload.tz_name = tzName;
      payload.use_embed = useEmbed;
      await birthdayApi.updateConfig(guildId, payload);
      const cfg = await birthdayApi.getConfig(guildId);
      setConfig(cfg);
      setFeedback({ type: 'success', message: 'Konfiguration gespeichert.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Fehler beim Speichern.' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (enabled: boolean) => {
    if (!guildId) return;
    try {
      setToggling(true);
      setFeedback(null);
      await birthdayApi.setEnabled(guildId, enabled);
      const cfg = await birthdayApi.getConfig(guildId);
      setConfig(cfg);
      setFeedback({ type: 'success', message: enabled ? 'Birthday aktiviert.' : 'Birthday deaktiviert.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Fehler.' });
    } finally {
      setToggling(false);
    }
  };

  const handleCancel = () => {
    if (!config) return;

    setEnabled(config.enabled);
    setChannelId(config.channel_id || '');
    setMessageTemplate(config.message_template || '');
    setSendHour(config.send_hour ?? 9);
    setSendMinute(config.send_minute ?? 0);
    const hh = String(config.send_hour ?? 9).padStart(2, '0');
    const mm = String(config.send_minute ?? 0).padStart(2, '0');
    setTimeStr(`${hh}:${mm}`);
    setTimeError(null);
    setTzName(config.tz_name || 'Europe/Berlin');
    setUseEmbed(config.use_embed ?? true);
    setFeedback(null);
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

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Birthday"
        description="Konfiguriere automatische Geburtstagsnachrichten für deinen Server."
        backTo={`/servers/${guildId}/modules/birthday`}
        backLabel="Übersicht"
      />

      {feedback && (
        <div className={`flex items-center gap-3 p-4 rounded-xl border ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {feedback.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
          <span className="text-sm font-medium">{feedback.message}</span>
        </div>
      )}

      {/* Enable/Disable */}
      <SettingsCard
        size="sm"
        header={
          <div className="w-full">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[#c1c7de] font-medium flex items-center gap-2">
                <Cake className="w-4 h-4 text-[#7de3ff]" />
                Birthday-System
              </h3>
              <span className={`flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full border ${config.enabled ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20' : 'text-[#8a90ad] bg-[#20263a] border-[#30364d]'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${config.enabled ? 'bg-emerald-400' : 'bg-[#737b98]'}`} />
                {config.enabled ? 'Aktiv' : 'Inaktiv'}
              </span>
            </div>
          </div>
        }
      >
        <div className="flex items-center justify-between gap-3 mt-1">
          <div>
            <p className="text-sm font-medium text-[#c1c7de]">System aktivieren</p>
            <p className="text-xs text-[#737b98] mt-0.5">Automatische Geburtstagsnachrichten senden</p>
          </div>
          <StyledSwitch checked={enabled} onChange={setEnabled} />
        </div>
      </SettingsCard>

      {/* Channel */}
      <SettingsCard
        size="sm"
        header={
          <h3 className="text-[#c1c7de] font-medium flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#7de3ff]" />
            Zielkanal
          </h3>
        }
      >
        <div className="space-y-2 mt-1">
          <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Kanal</label>
          <ModuleChannelSelect
            items={textChannelResources}
            value={channelId}
            onChange={setChannelId}
            placeholder="Kanal auswählen…"
          />
        </div>
      </SettingsCard>

      {/* Message Template */}
      <SettingsCard
        size="sm"
        header={
          <h3 className="text-[#c1c7de] font-medium flex items-center gap-2">
            <Cake className="w-4 h-4 text-[#7de3ff]" />
            Nachrichtenvorlage
          </h3>
        }
      >
        <div className="space-y-3 mt-1">
          <ModuleTextarea
            ref={messageRef}
            value={messageTemplate}
            onChange={e => setMessageTemplate(e.target.value)}
            placeholder="Alles Gute zum Geburtstag!"
            rows={3}
          />
          <div className="space-y-2">
            <p className="text-[11px] text-[#8b8fad]">Verfügbare Platzhalter (werden wie bei Reaction-Roles als @ dargestellt):</p>
            <PlaceholderChips
              onInsert={(ph) => {
                const el = messageRef.current;
                const value = messageTemplate || '';
                if (!el) {
                  setMessageTemplate(value + ph);
                  return;
                }
                const start = el.selectionStart ?? value.length;
                const end = el.selectionEnd ?? start;
                const next = value.slice(0, start) + ph + value.slice(end);
                const caret = start + ph.length;
                setMessageTemplate(next);
                requestAnimationFrame(() => {
                  try {
                    el.setSelectionRange(caret, caret);
                    el.focus();
                  } catch {}
                });
              }}
            />
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-[#8b8fad]">Vorschau</p>
              <PlaceholderPreview value={messageTemplate} />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#c1c7de]">Als Embed senden</p>
              <p className="text-xs text-[#737b98] mt-0.5">Nachricht als Discord-Embed formatieren</p>
            </div>
            <StyledSwitch checked={useEmbed} onChange={setUseEmbed} />
          </div>
        </div>
      </SettingsCard>

      {/* Time & Timezone */}
      <SettingsCard
        size="sm"
        header={
          <h3 className="text-[#c1c7de] font-medium flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#7de3ff]" />
            Versandzeit
          </h3>
        }
      >
        <div className="space-y-4 mt-1">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Sendezeit</label>
            {/* Verwende type=time für klares HH:MM im 24h-Format */}
            <input
              type="time"
              step={60}
              value={timeStr}
              onChange={(e) => {
                const v = e.target.value;
                setTimeStr(v);
                // validiere HH:MM und übertrage in sendHour/sendMinute
                const m = /^([0-1]?\d|2[0-3]):([0-5]\d)$/.exec(v);
                if (!m) {
                  setTimeError('Bitte im Format HH:MM angeben (00–23:00–59).');
                  return;
                }
                const h = Number(m[1]);
                const min = Number(m[2]);
                setSendHour(h);
                setSendMinute(min);
                setTimeError(null);
              }}
              className="w-full h-10 rounded-md border border-[#2a2f45] bg-[#0f1220] px-3 text-sm text-white focus:outline-none focus:border-[#4b46c8]/40 transition-colors"
            />
            <p className="text-[11px] text-[#737b98]">Die Uhrzeit bezieht sich auf die ausgewählte Zeitzone.</p>
            {timeError && <p className="text-[11px] text-rose-300">{timeError}</p>}
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider flex items-center gap-2">
              <Globe className="w-3.5 h-3.5" />
              Zeitzone
            </label>
            <select
              value={tzName}
              onChange={e => setTzName(e.target.value)}
              className="w-full h-10 rounded-md border border-[#2a2f45] bg-[#0f1220] px-3 text-sm text-white focus:outline-none focus:border-[#4b46c8]/40 transition-colors"
            >
              {COMMON_TIMEZONES.map(tz => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
              {!COMMON_TIMEZONES.includes(tzName) && (
                <option value={tzName}>{tzName}</option>
              )}
            </select>
          </div>
        </div>
      </SettingsCard>

      <SettingsSaveBar dirty={dirty && !timeError} saving={saving} onSave={handleSave} onCancel={handleCancel} />
    </div>
  );
};

export default BirthdayPage;
