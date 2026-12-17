import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Hash,
  Info,
  Loader2,
  MessageSquareText,
  Radio,
  Send,
  Sparkles,
  Zap,
} from 'lucide-react';

import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { levelsApi, type LevelsConfig } from '@/services/levels-api';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { ModuleToggle, ModuleNumberInput, ModuleTextInput } from '@/components/module-ui/controls';
import { StyledSwitch } from '@/components/ui/StyledSwitch';
import DiscordSelect from '@/components/ui/DiscordSelect';
import { useChannelResources } from '@/hooks/useChannelResources';
import SettingsSaveBar from '@/components/settings/SettingsSaveBar';
import { useAuth } from '@/contexts/AuthContext';
import botAvatar from '@/assets/Idee_2_blau.jpg';

/* ── Kanal-Typ Optionen ─────────────────────────────────── */
type ChannelMode = 'last' | 'dm' | 'custom';

function channelModeFromType(type: string | null | undefined): ChannelMode {
  if (!type || type === 'Last Channel') return 'last';
  if (type === 'DM') return 'dm';
  return 'custom';
}

function channelTypeFromMode(mode: ChannelMode, customId: string): string {
  if (mode === 'last') return 'Last Channel';
  if (mode === 'dm') return 'DM';
  return customId || 'Last Channel';
}

/* ── Discord-Vorschau ────────────────────────────────────── */

function renderPreviewMessage(message: string, username: string, level: number = 5) {
  // Replace @member and @level placeholders for preview
  const parts: React.ReactNode[] = [];
  // Split by @member and @level tokens
  const tokenPattern = /@member|@level/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenPattern.exec(message)) !== null) {
    if (match.index > lastIndex) parts.push(message.slice(lastIndex, match.index));

    if (match[0] === '@member') {
      parts.push(
        <span
          key={`mention-${key++}`}
          className="inline rounded-[4px] bg-[#5865f2]/30 px-1 py-[2px] font-medium text-[#c9cdfb]"
        >
          @{username}
        </span>,
      );
    } else if (match[0] === '@level') {
      parts.push(
        <span key={`level-${key++}`} className="font-semibold text-white">
          {level}
        </span>,
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < message.length) parts.push(message.slice(lastIndex));
  return parts.length > 0 ? parts : message;
}

const DiscordLevelPreview: React.FC<{
  message: string;
  username: string;
}> = ({ message, username }) => {
  const hasMessage = message.length > 0;

  return (
    <div className="w-full overflow-hidden rounded-lg border border-[#3f4147] bg-[#313338]">
      {/* Ping über dem Embed */}
      <div className="flex gap-2.5 px-3 pt-3 pb-1">
        <img
          src={botAvatar}
          alt="Astra Bot"
          className="h-10 w-10 shrink-0 rounded-full border border-white/10 object-cover shadow-lg"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-white">Astra</span>
            <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#5865f2] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
              <Check className="h-3 w-3 stroke-[3]" />
              APP
            </span>
            <span className="text-xs text-[#949ba4]">Heute um 13:43</span>
          </div>
          {/* Ping als echte Mention */}
          <p className="mt-1 text-sm text-[#dbdee1]">
            <span className="inline rounded-[4px] bg-[#5865f2]/30 px-1 py-[2px] font-medium text-[#c9cdfb]">@{username}</span>
          </p>
          {/* Embed */}
          <div className="mt-2 overflow-hidden rounded-r-md border border-[#3f4149] bg-[#2b2d31]">
            <div className="border-l-[3px] border-[#3498db] px-3.5 py-3">
              <div className="text-[15px] font-semibold text-[#f2f3f5]">Level-UP</div>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#dbdee1]">
                {hasMessage ? (
                  renderPreviewMessage(message, username)
                ) : (
                  <span className="italic text-[#949ba4]">Dein Nachrichtentext wird hier angezeigt …</span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Hauptseite ──────────────────────────────────────────── */
const LevelsSettingsPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const { user } = useAuth();

  /* State */
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [enabled, setEnabled] = useState(false);
  const [xpBoost, setXpBoost] = useState(false);
  const [xpMultiplier, setXpMultiplier] = useState<number | ''>('');
  const [channelMode, setChannelMode] = useState<ChannelMode>('last');
  const [customChannelId, setCustomChannelId] = useState('');
  const [levelMessage, setLevelMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  /* Channels */
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const { textChannelResources } = useChannelResources(channels, categories);

  /* Dirty tracking */
  const initialRef = useRef<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const previewUsername = user?.display_name || user?.username || 'Discord-Nutzer';

  /* ── Laden ──────────────────────────────────────────────── */
  useEffect(() => {
    let active = true;
    async function load() {
      if (!guildId || !user?.id) return;
      setLoading(true);
      setLoadError(null);
      try {
        const [statusRes, configRes, channelsRes, catsRes] = await Promise.all([
          levelsApi.getStatus(guildId, String(user.id)),
          levelsApi.getConfig(guildId, String(user.id)),
          serversApi.getChannels(guildId),
          serversApi.getCategories(guildId),
        ]);
        if (!active) return;

        const cfg = configRes.config ?? {
          xp_boost: false,
          xp_multiplier: 1.0,
          channel_type: 'Last Channel',
          level_message: null,
        };

        const nextEnabled = !!statusRes.enabled;
        const mode = channelModeFromType(cfg.channel_type);

        setEnabled(nextEnabled);
        setXpBoost(cfg.xp_boost);
        setXpMultiplier(cfg.xp_multiplier ?? 1.0);
        setChannelMode(mode);
        setCustomChannelId(mode === 'custom' ? (cfg.channel_type ?? '') : '');
        setLevelMessage((cfg.level_message ?? '').replace(/%member/g, '@member').replace(/%level/g, '@level'));
        setChannels(channelsRes.channels || []);
        setCategories(catsRes.categories || []);

        initialRef.current = JSON.stringify({
          enabled: nextEnabled,
          xpBoost: cfg.xp_boost,
          xpMultiplier: cfg.xp_multiplier ?? 1.0,
          channelMode: mode,
          customChannelId: mode === 'custom' ? (cfg.channel_type ?? '') : '',
          levelMessage: cfg.level_message ?? '',
        });
        setDirty(false);
      } catch (e: unknown) {
        if (!active) return;
        setLoadError(e instanceof Error ? e.message : 'Einstellungen konnten nicht geladen werden.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [guildId, user?.id]);

  /* Dirty-Tracking */
  useEffect(() => {
    const snap = JSON.stringify({
      enabled,
      xpBoost,
      xpMultiplier: xpMultiplier === '' ? '' : Number(xpMultiplier),
      channelMode,
      customChannelId,
      levelMessage,
    });
    setDirty(!!initialRef.current && initialRef.current !== snap);
  }, [enabled, xpBoost, xpMultiplier, channelMode, customChannelId, levelMessage]);

  /* ── Speichern ──────────────────────────────────────────── */
  async function handleSave() {
    if (!guildId || saving) return;
    setSaving(true);
    setFeedback(null);

    const channelType = channelTypeFromMode(channelMode, customChannelId);
    const payload: LevelsConfig = {
      xp_boost: xpBoost,
      xp_multiplier: xpMultiplier === '' ? 1.0 : Number(xpMultiplier),
      channel_type: channelType,
      level_message: levelMessage.trim() === '' ? null : levelMessage.replace(/@member/g, '%member').replace(/@level/g, '%level'),
    };

    try {
      await levelsApi.putStatus(guildId, enabled);
      await levelsApi.putConfig(guildId, payload);
      setFeedback({ type: 'success', message: 'Die Levelsystem-Einstellungen wurden gespeichert.' });
      initialRef.current = JSON.stringify({
        enabled,
        xpBoost: payload.xp_boost ?? false,
        xpMultiplier: payload.xp_multiplier ?? 1.0,
        channelMode,
        customChannelId,
        levelMessage,
      });
      setDirty(false);
    } catch (e: unknown) {
      setFeedback({ type: 'error', message: e instanceof Error ? e.message : 'Speichern fehlgeschlagen.' });
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    if (!initialRef.current) return;
    try {
      const p = JSON.parse(initialRef.current);
      setEnabled(p.enabled);
      setXpBoost(p.xpBoost);
      setXpMultiplier(p.xpMultiplier);
      setChannelMode(p.channelMode);
      setCustomChannelId(p.customChannelId);
      setLevelMessage(p.levelMessage);
      setDirty(false);
      setFeedback(null);
    } catch { /* ignore */ }
  }

  /* ── Loading / Error ────────────────────────────────────── */
  if (loading) {
    return (
      <div className="space-y-5 pb-10">
        <SettingsPageHeader
          heading="Levelsystem – Einstellungen"
          description="Steuere den XP-Fortschritt deines Servers."
          backTo={`/servers/${guildId}/modules/levels/overview`}
          backLabel="Zur Übersicht"
        />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#7de3ff]" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-5 pb-10">
        <SettingsPageHeader
          heading="Levelsystem – Einstellungen"
          description="Steuere den XP-Fortschritt deines Servers."
          backTo={`/servers/${guildId}/modules/levels/overview`}
          backLabel="Zur Übersicht"
        />
        <div className="flex flex-col items-center justify-center gap-4 py-20">
          <AlertTriangle className="h-8 w-8 text-rose-400" />
          <p className="max-w-md text-center text-[#c1c7de]">{loadError}</p>
        </div>
      </div>
    );
  }

  /* ── Render ─────────────────────────────────────────────── */
  return (
    <div className="space-y-5 pb-10">
      <SettingsPageHeader
        heading="Levelsystem – Einstellungen"
        description="Steuere den XP-Fortschritt deines Servers und passe Boosts sowie Level-Benachrichtigungen an."
        backTo={`/servers/${guildId}/modules/levels/overview`}
        backLabel="Zur Übersicht"
      />

      {/* Feedback */}
      {feedback && (
        <div
          className={`flex items-center gap-3 rounded-xl border p-4 ${
            feedback.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <AlertTriangle className="h-5 w-5 shrink-0" />
          )}
          <span className="text-sm font-medium">{feedback.message}</span>
        </div>
      )}

      {/* Hauptlayout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] items-stretch">

        {/* Linke Spalte */}
        <div className="flex flex-col gap-5 min-w-0">

          {/* Levelsystem aktivieren */}
          <SettingsCard
            size="sm"
            header={
              <div className="w-full">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 font-medium text-[#c1c7de]">
                    <Sparkles className="h-4 w-4 text-[#7de3ff]" />
                    Levelsystem
                  </h3>
                  <span
                    className={`flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                      enabled
                        ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
                        : 'border-[#30364d] bg-[#20263a] text-[#8a90ad]'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${enabled ? 'bg-emerald-400' : 'bg-[#737b98]'}`} />
                    {enabled ? 'Aktiv' : 'Inaktiv'}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#8a90ad]">
                  Aktiviere das Levelsystem, damit Mitglieder XP sammeln und Level erreichen können.
                </p>
              </div>
            }
          >
            <div className="mt-1.5 space-y-4">
              <div className="flex items-center justify-between gap-3 py-1">
                <div>
                  <p className="text-sm font-medium text-[#c1c7de]">Levelsystem aktivieren</p>
                  <p className="mt-0.5 text-xs text-[#737b98]">
                    {enabled
                      ? 'Mitglieder sammeln XP und können Level aufsteigen.'
                      : 'Schalte das Levelsystem ein, um XP-Tracking zu starten.'}
                  </p>
                </div>
                <StyledSwitch checked={enabled} onChange={setEnabled} />
              </div>
            </div>
          </SettingsCard>

          {/* XP-Boost */}
          <SettingsCard
            size="sm"
            header={
              <div className="w-full">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 font-medium text-[#c1c7de]">
                    <Zap className="h-4 w-4 text-[#7de3ff]" />
                    XP-Boost
                  </h3>
                  <span
                    className={`flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                      xpBoost
                        ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
                        : 'border-[#30364d] bg-[#20263a] text-[#8a90ad]'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${xpBoost ? 'bg-emerald-400' : 'bg-[#737b98]'}`} />
                    {xpBoost ? `${xpMultiplier || 1}× aktiv` : 'Inaktiv'}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#8a90ad]">
                  Aktiviere einen XP-Boost, um die XP-Vergabe zu beschleunigen. Ohne Boost erhalten Mitglieder die normale Menge (×1).
                </p>
              </div>
            }
          >
            <div className="mt-1.5 space-y-4">
              <div className="flex items-center justify-between gap-3 py-1">
                <div>
                  <p className="text-sm font-medium text-[#c1c7de]">XP-Boost aktivieren</p>
                  <p className="mt-0.5 text-xs text-[#737b98]">
                    Erhöht die XP-Vergabe pro Nachricht um den eingestellten Multiplikator. Standard ist ×1 (kein Boost).
                  </p>
                </div>
                <StyledSwitch
                  checked={xpBoost}
                  onChange={(val) => {
                    setXpBoost(val);
                    if (!val) setXpMultiplier(1);
                  }}
                />
              </div>

              {xpBoost && (
                <>
                  <div className="h-px bg-[#292e46]" />

                  <div className="space-y-2.5">
                    <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8a90ad]">
                      <Zap className="h-3.5 w-3.5" />
                      XP-Multiplikator
                    </label>
                    <ModuleNumberInput
                      min={0}
                      step={0.1}
                      value={xpMultiplier}
                      onChange={(e) =>
                        setXpMultiplier(e.currentTarget.value === '' ? '' : Number(e.currentTarget.value))
                      }
                      placeholder="z. B. 1.5"
                    />
                    <p className="flex items-center gap-1.5 text-xs text-emerald-300/80">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mitglieder erhalten ×{xpMultiplier || 1} XP pro Nachricht.
                    </p>
                  </div>
                </>
              )}
            </div>
          </SettingsCard>

          {/* Kanal-Konfiguration */}
          <SettingsCard
            size="sm"
            header={
              <div className="w-full">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 font-medium text-[#c1c7de]">
                    <Radio className="h-4 w-4 text-[#7de3ff]" />
                    Benachrichtigung
                  </h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#8a90ad]">
                  Lege fest, wo Level-Up-Nachrichten gesendet werden sollen.
                </p>
              </div>
            }
          >
            <div className="mt-1.5 space-y-4">
              <div className="space-y-2.5">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8a90ad]">
                  <Send className="h-3.5 w-3.5" />
                  Benachrichtigungskanal
                </label>

                <div className="space-y-2">
                  {/* Option: Letzter Kanal */}
                  <button
                    type="button"
                    onClick={() => setChannelMode('last')}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      channelMode === 'last'
                        ? 'border-[#4b46c8]/50 bg-[#4b46c8]/10'
                        : 'border-[#292e46] bg-[#171d2d] hover:border-[#3a3f5a]'
                    }`}
                  >
                    <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      channelMode === 'last' ? 'bg-[#4b46c8]/20 text-[#aaa5ff]' : 'bg-[#20263a] text-[#737b98]'
                    }`}>
                      <Hash className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium ${channelMode === 'last' ? 'text-white' : 'text-[#c1c7de]'}`}>
                        Letzter Kanal
                      </p>
                      <p className="text-xs text-[#737b98]">Nachricht im Kanal der letzten Aktivität senden.</p>
                    </div>
                    <div className="ml-auto">
                      <div className={`h-4 w-4 rounded-full border-2 ${
                        channelMode === 'last' ? 'border-[#4b46c8] bg-[#4b46c8]' : 'border-[#414761]'
                      }`}>
                        {channelMode === 'last' && (
                          <div className="flex h-full w-full items-center justify-center">
                            <div className="h-1.5 w-1.5 rounded-full bg-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Option: DM */}
                  <button
                    type="button"
                    onClick={() => setChannelMode('dm')}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      channelMode === 'dm'
                        ? 'border-[#4b46c8]/50 bg-[#4b46c8]/10'
                        : 'border-[#292e46] bg-[#171d2d] hover:border-[#3a3f5a]'
                    }`}
                  >
                    <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      channelMode === 'dm' ? 'bg-[#4b46c8]/20 text-[#aaa5ff]' : 'bg-[#20263a] text-[#737b98]'
                    }`}>
                      <MessageSquareText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium ${channelMode === 'dm' ? 'text-white' : 'text-[#c1c7de]'}`}>
                        Direktnachricht
                      </p>
                      <p className="text-xs text-[#737b98]">Level-Up per DM an den Nutzer senden.</p>
                    </div>
                    <div className="ml-auto">
                      <div className={`h-4 w-4 rounded-full border-2 ${
                        channelMode === 'dm' ? 'border-[#4b46c8] bg-[#4b46c8]' : 'border-[#414761]'
                      }`}>
                        {channelMode === 'dm' && (
                          <div className="flex h-full w-full items-center justify-center">
                            <div className="h-1.5 w-1.5 rounded-full bg-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Option: Custom Kanal */}
                  <button
                    type="button"
                    onClick={() => setChannelMode('custom')}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                      channelMode === 'custom'
                        ? 'border-[#4b46c8]/50 bg-[#4b46c8]/10'
                        : 'border-[#292e46] bg-[#171d2d] hover:border-[#3a3f5a]'
                    }`}
                  >
                    <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      channelMode === 'custom' ? 'bg-[#4b46c8]/20 text-[#aaa5ff]' : 'bg-[#20263a] text-[#737b98]'
                    }`}>
                      <Radio className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium ${channelMode === 'custom' ? 'text-white' : 'text-[#c1c7de]'}`}>
                        Bestimmter Kanal
                      </p>
                      <p className="text-xs text-[#737b98]">Einen festen Kanal für alle Level-Up-Nachrichten wählen.</p>
                    </div>
                    <div className="ml-auto">
                      <div className={`h-4 w-4 rounded-full border-2 ${
                        channelMode === 'custom' ? 'border-[#4b46c8] bg-[#4b46c8]' : 'border-[#414761]'
                      }`}>
                        {channelMode === 'custom' && (
                          <div className="flex h-full w-full items-center justify-center">
                            <div className="h-1.5 w-1.5 rounded-full bg-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                </div>

                {/* Channel-Select bei Custom */}
                {channelMode === 'custom' && (
                  <div className="space-y-2.5 pt-2">
                    <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8a90ad]">
                      <Hash className="h-3.5 w-3.5" />
                      Kanal auswählen
                    </label>
                    <DiscordSelect
                      kind="channel"
                      items={textChannelResources}
                      value={customChannelId}
                      onChange={(val) => setCustomChannelId(val || '')}
                      placeholder="Kanal suchen..."
                    />
                    {!customChannelId && (
                      <p className="flex items-center gap-1.5 text-xs text-amber-300/80">
                        <Info className="h-3.5 w-3.5 shrink-0" />
                        Wähle einen Kanal aus, damit die Einstellung wirksam wird.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </SettingsCard>
        </div>

        {/* Rechte Spalte: Level-Nachricht + Vorschau */}
        <div className="flex flex-col gap-5 min-w-0">
          <SettingsCard
            size="sm"
            header={
              <div className="w-full">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 font-medium text-[#c1c7de]">
                    <MessageSquareText className="h-4 w-4 text-[#7de3ff]" />
                    Level-Nachricht
                  </h3>
                  <span className="rounded-full border border-[#7de3ff]/20 bg-[#7de3ff]/[0.07] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#7de3ff]">
                    Live
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#8a90ad]">
                  Passe die Nachricht an, die beim Level-Up gesendet wird.
                </p>
              </div>
            }
          >
            <div className="mt-1.5 space-y-4">
              <div className="space-y-2.5">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8a90ad]">
                  <MessageSquareText className="h-3.5 w-3.5" />
                  Nachrichtentext
                </label>
                <textarea
                  value={levelMessage}
                  onChange={(e) => setLevelMessage(e.currentTarget.value)}
                  placeholder="Weiter so @member! Du hast Level @level erreicht 🎉"
                  rows={4}
                  className="w-full resize-none rounded-xl border border-[#292e46] bg-[#171d2d] px-4 py-3 text-sm text-[#c1c7de] placeholder-[#4e5578] outline-none transition-colors focus:border-[#4b46c8]/50 focus:ring-1 focus:ring-[#4b46c8]/30"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLevelMessage((prev) => prev + '@member');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#292e46] bg-[#171d2d] px-2.5 py-1.5 text-xs font-medium text-[#c1c7de] transition-colors hover:border-[#4b46c8]/40 hover:bg-[#4b46c8]/10 hover:text-white"
                  >
                    <span className="text-[#7de3ff]">@</span>member
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLevelMessage((prev) => prev + '@level');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#292e46] bg-[#171d2d] px-2.5 py-1.5 text-xs font-medium text-[#c1c7de] transition-colors hover:border-[#4b46c8]/40 hover:bg-[#4b46c8]/10 hover:text-white"
                  >
                    <span className="text-[#7de3ff]">@</span>level
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-[#737b98]">
                  <span className="font-medium text-[#8a90ad]">@member</span> = Nutzer-Ping · <span className="font-medium text-[#8a90ad]">@level</span> = erreichtes Level. Emojis und Custom-Emojis werden unterstützt.
                </p>
              </div>
            </div>
          </SettingsCard>

          <SettingsCard size="sm">
            <DiscordLevelPreview
              message={levelMessage}
              username={previewUsername}
            />
          </SettingsCard>
        </div>
      </div>

      {/* Floating Save Bar */}
      <SettingsSaveBar
        dirty={dirty}
        saving={saving}
        onSave={handleSave}
        onCancel={handleCancel}
        saveLabel="Einstellungen speichern"
      />
    </div>
  );
};

export default LevelsSettingsPage;
