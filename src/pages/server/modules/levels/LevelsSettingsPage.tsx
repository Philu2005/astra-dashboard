import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Check,
  MessageSquareText,
  Radio,
  Save,
  Sparkles,
  Zap,
} from 'lucide-react';

import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { levelsApi, type LevelsConfig } from '@/services/levels-api';
import {
  ModuleToggle,
  ModuleNumberInput,
  ModuleTextInput,
  ModuleActionButton,
} from '@/components/module-ui/controls';
import { useAuth } from '@/contexts/AuthContext';
import botAvatar from '@/assets/Idee_2_blau.jpg';

const FieldLabel: React.FC<{
  children: React.ReactNode;
  hint?: string;
}> = ({ children, hint }) => (
    <div className="mb-1.5">
      <label className="block text-[13px] font-medium text-[#dce1f5]">
        {children}
      </label>
      {hint && (
          <p className="mt-0.5 text-[11px] leading-snug text-[#7c83a8]">{hint}</p>
      )}
    </div>
);

const SectionHeading: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
}> = ({ icon, title, description }) => (
    <div className="mb-3 flex items-start gap-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#4b46c8]/30 bg-[#4b46c8]/15 text-[#aaa5ff]">
        {icon}
      </div>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <p className="mt-0.5 text-xs leading-snug text-[#8a90ad]">
          {description}
        </p>
      </div>
    </div>
);

type PreviewUser = {
  id?: string;
  username?: string | null;
  display_name?: string | null;
  avatar_url?: string | null;
};

const normalizeMention = (value: string) =>
    value.trim().replace(/^@/, '').toLocaleLowerCase();

function renderDiscordMessage(message: string, user: PreviewUser | null) {
  // Discord's raw user mention formats: <@123...> and <@!123...>
  // Also style readable @username mentions like Discord's mention chips.
  const mentionPattern = /<@!?(\d+)>|@([a-zA-Z0-9_.-]+)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = mentionPattern.exec(message)) !== null) {
    if (match.index > lastIndex) {
      parts.push(message.slice(lastIndex, match.index));
    }

    const mentionedId = match[1];
    const typedName = match[2];
    const currentUserId = user?.id ? String(user.id) : undefined;
    const isCurrentUser = Boolean(
        mentionedId && currentUserId && mentionedId === currentUserId,
    );

    const mentionLabel = mentionedId
        ? isCurrentUser
            ? user?.display_name || user?.username || 'Du'
            : 'Mitglied'
        : typedName;

    parts.push(
        <span
            key={`mention-${key++}`}
            className="inline rounded-[4px] bg-[#5865f2]/30 px-1 py-[2px] font-medium text-[#c9cdfb] transition-colors hover:bg-[#5865f2] hover:text-white"
        >
        @{mentionLabel}
      </span>,
    );

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < message.length) {
    parts.push(message.slice(lastIndex));
  }

  return parts.length > 0 ? parts : message;
}

const DiscordLevelPreview: React.FC<{
  message: string;
  username: string;
  avatarUrl?: string | null;
}> = ({ message, username, avatarUrl }) => {
  const hasMessage = message.length > 0;

  return (
      <div className="w-full max-w-[520px] overflow-hidden rounded-lg border border-[#3f4147] bg-[#313338] shadow-inner">
        <div className="flex gap-2.5 p-3">
          <img
              src={botAvatar}
              alt="Astra Bot"
              className="h-9 w-9 shrink-0 rounded-full border border-white/10 object-cover shadow-lg"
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

            <div className="mt-1.5 flex items-center gap-1.5">
              {avatarUrl ? (
                  <img
                      src={avatarUrl}
                      alt=""
                      className="h-4 w-4 rounded-full object-cover"
                  />
              ) : (
                  <div className="flex h-4 w-4 items-center justify-center rounded-full bg-[#5865f2] text-[10px] font-bold text-white">
                    {username.slice(0, 1).toUpperCase()}
                  </div>
              )}
              <span className="text-[11px] font-medium text-[#b5bac1]">
              {username}
            </span>
            </div>

            <div className="mt-1.5 overflow-hidden rounded-r-md border border-[#3f4149] bg-[#2b2d31]">
              <div className="border-l-[3px] border-[#3498db] px-3 py-2.5">
                <div className="text-sm font-semibold text-[#f2f3f5]">
                  Level-UP
                </div>
                <p className="mt-1.5 whitespace-pre-wrap break-words text-[13px] leading-snug text-[#dbdee1]">
                  {hasMessage ? (
                      renderDiscordMessage(message, { username, display_name: username })
                  ) : (
                      <span className="italic text-[#949ba4]">
                    Dein Nachrichtentext wird hier angezeigt …
                  </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/[0.04] bg-[#2b2d31]/70 px-3 py-1.5 text-[10px] text-[#949ba4] sm:pl-[3.25rem]">
          Vorschau · Discord-Darstellung mit Astra-Bot-Profilbild
        </div>
      </div>
  );
};

const LevelsSettingsPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const { user } = useAuth();

  const [enabled, setEnabled] = useState(false);
  const [xpBoost, setXpBoost] = useState(false);
  const [xpMultiplier, setXpMultiplier] = useState<number | ''>('');
  const [channelType, setChannelType] = useState('');
  const [levelMessage, setLevelMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const previewUsername =
      user?.display_name || user?.username || 'Discord-Nutzer';

  const payload = useMemo<LevelsConfig>(() => {
    const config: LevelsConfig = { xp_boost: xpBoost };
    if (xpMultiplier !== '') config.xp_multiplier = Number(xpMultiplier);
    if (channelType.trim()) config.channel_type = channelType.trim();
    config.level_message = levelMessage.trim() === '' ? null : levelMessage;
    return config;
  }, [xpBoost, xpMultiplier, channelType, levelMessage]);

  async function handleSave() {
    if (!guildId || saving) return;

    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      await levelsApi.putStatus(guildId, enabled);
      await levelsApi.putConfig(guildId, payload);
      setMessage('Deine Levelsystem-Einstellungen wurden gespeichert.');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Speichern fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  }

  return (
      <div className="w-full space-y-4 pb-6">
        <SettingsPageHeader
            heading="Levelsystem"
            description="Steuere den XP-Fortschritt deines Servers und passe Boosts sowie Level-Benachrichtigungen an."
            backTo={`/servers/${guildId}/modules/levels/overview`}
            backLabel="Zur Übersicht"
        />

        {(message || error) && (
            <div
                role="status"
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                    error
                        ? 'border-red-400/25 bg-red-400/[0.07] text-red-200'
                        : 'border-[#7de3ff]/25 bg-[#7de3ff]/[0.07] text-[#b8f0ff]'
                }`}
            >
              <span>{error ? '!' : <Check className="h-4 w-4" />}</span>
              <span>{error || message}</span>
            </div>
        )}

        {/* Overview cards, arranged like the AutoMod module */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <SettingsCard>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#4b46c8]/30 bg-[#4b46c8]/15 text-[#aaa5ff]">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#aeb4cc]">Levelsystem</p>
                <p className="mt-0.5 text-lg font-bold leading-tight text-white">
                  {enabled ? 'Aktiv' : 'Deaktiviert'}
                </p>
              </div>
            </div>
          </SettingsCard>

          <SettingsCard>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#4b46c8]/30 bg-[#4b46c8]/15 text-[#aaa5ff]">
                <Zap className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#aeb4cc]">XP-Boost</p>
                <p className="mt-0.5 text-lg font-bold leading-tight text-white">
                  {xpBoost ? `${xpMultiplier || 1}× aktiv` : 'Deaktiviert'}
                </p>
              </div>
            </div>
          </SettingsCard>

          <SettingsCard>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#4b46c8]/30 bg-[#4b46c8]/15 text-[#aaa5ff]">
                <Radio className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#aeb4cc]">Kanaltyp</p>
                <p className="mt-0.5 truncate text-base font-semibold leading-tight text-white">
                  {channelType.trim() || 'Standard'}
                </p>
              </div>
            </div>
          </SettingsCard>
        </div>

        <SettingsCard>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                  enabled
                      ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300'
                      : 'border-[#4b46c8]/30 bg-[#4b46c8]/15 text-[#aaa5ff]'
              }`}>
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-white">Levelsystem aktivieren</h3>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      enabled
                          ? 'bg-emerald-400/10 text-emerald-300'
                          : 'bg-white/[0.06] text-[#9299b5]'
                  }`}>
                  {enabled ? 'Aktiv' : 'Deaktiviert'}
                </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#8a90ad]">
                  {enabled
                      ? 'Mitglieder sammeln XP und können durch ihre Aktivität Level aufsteigen.'
                      : 'Aktiviere das Levelsystem, damit Mitglieder XP sammeln und Level erreichen können.'}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 rounded-xl border border-[#343956] bg-[#111424]/70 px-4 py-3 sm:min-w-[220px]">
              <div>
                <p className="text-xs font-medium text-[#cbd1e8]">Modulstatus</p>
                <p className={`mt-0.5 text-[11px] font-semibold ${enabled ? 'text-emerald-300' : 'text-[#9299b5]'}`}>
                  {enabled ? 'Eingeschaltet' : 'Ausgeschaltet'}
                </p>
              </div>
              <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label="Levelsystem aktivieren oder deaktivieren"
                  onClick={() => setEnabled((current) => !current)}
                  className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111424] ${
                      enabled
                          ? 'border-[#4b46c8] bg-[#4b46c8]'
                          : 'border-[#414761] bg-[#252a3d]'
                  }`}
              >
              <span
                  className={`inline-block h-6 w-6 rounded-full bg-white shadow-md transition-transform duration-200 ${
                      enabled ? 'translate-x-[26px]' : 'translate-x-1'
                  }`}
              />
              </button>
            </div>
          </div>
        </SettingsCard>

        <div className="grid grid-cols-1 items-start gap-3 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
          <div className="space-y-3">
            <SettingsCard>
              <SectionHeading
                  icon={<Zap className="h-4 w-4" />}
                  title="XP-Boost"
                  description="Passe den Erfahrungspunkte-Multiplikator für deinen Server an."
              />
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 rounded-lg border border-[#2a2f45] bg-[#171a2a]/60 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white">XP-Boost aktivieren</p>
                    <p className="mt-0.5 text-[11px] text-[#7c83a8]">
                      Verwendet den konfigurierten Multiplikator.
                    </p>
                  </div>
                  <ModuleToggle checked={xpBoost} onChange={setXpBoost} />
                </div>

                <div>
                  <FieldLabel hint="Beispiel: 1.5 entspricht 50 % mehr XP.">
                    XP-Multiplikator
                  </FieldLabel>
                  <ModuleNumberInput
                      min={0}
                      step={0.1}
                      value={xpMultiplier}
                      onChange={(e) =>
                          setXpMultiplier(
                              e.currentTarget.value === '' ? '' : Number(e.currentTarget.value),
                          )
                      }
                      placeholder="z. B. 1.5"
                  />
                  <p className="mt-1.5 text-[11px] text-[#697293]">
                    {xpBoost
                        ? 'Der Boost ist aktiviert.'
                        : 'Der Wert wird erst verwendet, wenn der XP-Boost aktiv ist.'}
                  </p>
                </div>
              </div>
            </SettingsCard>

            <SettingsCard>
              <SectionHeading
                  icon={<Radio className="h-4 w-4" />}
                  title="Kanal-Konfiguration"
                  description="Lege fest, welcher Kanaltyp für die Level-Funktion verwendet werden soll."
              />
              <FieldLabel hint="Trage den gewünschten Kanaltyp entsprechend deiner Bot-Konfiguration ein.">
                Kanaltyp
              </FieldLabel>
              <ModuleTextInput
                  value={channelType}
                  onChange={(e) => setChannelType(e.currentTarget.value)}
                  placeholder="z. B. Last Channel"
              />
              <p className="mt-2 rounded-lg border border-[#2a2f45] bg-[#171a2a]/50 px-3 py-2 text-[11px] leading-snug text-[#7c83a8]">
                Lass das Feld leer, wenn kein bestimmter Kanaltyp gesetzt werden soll.
              </p>
            </SettingsCard>
          </div>

          <div className="space-y-3">
            <SettingsCard>
              <div className="flex items-center justify-between gap-3">
                <SectionHeading
                    icon={<MessageSquareText className="h-4 w-4" />}
                    title="Level-Nachricht"
                    description="Passe die Nachricht an und prüfe die Darstellung."
                />
                <span className="shrink-0 rounded-full border border-[#7de3ff]/20 bg-[#7de3ff]/[0.07] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#7de3ff]">
                Live
              </span>
              </div>
              <FieldLabel hint="@Nutzer und Discord-Mentions werden in der Vorschau hervorgehoben.">
                Nachrichtentext
              </FieldLabel>
              <ModuleTextInput
                  value={levelMessage}
                  onChange={(e) => setLevelMessage(e.currentTarget.value)}
                  placeholder="Weiter so @Username! Du hast Level 1 erreicht"
              />
              <p className="mt-2 rounded-lg border border-[#2a2f45] bg-[#171a2a]/50 px-3 py-2 text-[11px] leading-snug text-[#7c83a8]">
                Ein leerer Text wird als <code className="text-[#b8f0ff]">null</code>{' '}
                gespeichert und entfernt die bisherige benutzerdefinierte Nachricht.
              </p>
            </SettingsCard>

            <SettingsCard>
              <div className="mb-2 flex max-w-[520px] items-center justify-between gap-3">
                <div>
                  <h4 className="text-[13px] font-semibold text-white">Discord-Vorschau</h4>
                  <p className="mt-0.5 text-[11px] text-[#7c83a8]">
                    So erscheint die Benachrichtigung
                  </p>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[#7de3ff]">
                Astra
              </span>
              </div>
              <DiscordLevelPreview
                  message={levelMessage}
                  username={previewUsername}
                  avatarUrl={user?.avatar_url}
              />
            </SettingsCard>

          </div>
        </div>

        <div className="sticky bottom-3 z-10 flex justify-end">
          <div className="flex items-center gap-2 rounded-xl border border-[#343956] bg-[#171a2a]/95 p-1.5 shadow-2xl shadow-black/30 backdrop-blur-xl">
          <span className="hidden pl-1.5 text-[11px] text-[#7c83a8] sm:inline">
            Änderungen übernehmen
          </span>
            <ModuleActionButton onClick={handleSave} disabled={saving || !guildId}>
            <span className="inline-flex items-center gap-2">
              <Save className="h-4 w-4" />
              {saving ? 'Speichern …' : 'Einstellungen speichern'}
            </span>
            </ModuleActionButton>
          </div>
        </div>
      </div>
  );
};

export default LevelsSettingsPage;
