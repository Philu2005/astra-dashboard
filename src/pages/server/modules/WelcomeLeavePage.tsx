import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, DoorOpen, DoorClosed, Save } from 'lucide-react';
import { welcomeApi, WelcomeApiError, type WelcomeConfig, type LeaveConfig } from '@/services/welcome-api';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { useChannelResources } from '@/hooks/useChannelResources';
import { ModulePageLayout } from '@/components/module-ui/ModulePageLayout';
import { ModulePageHeader } from '@/components/module-ui/ModulePageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { ModuleChannelSelect } from '@/components/module-ui/ModuleChannelSelect';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledTextarea } from '@/components/ui/StyledTextarea';
import { CustomSwitch } from '@/components/ui/CustomSwitch';

interface SectionState<T> {
  config: T | null;
  saving: boolean;
  feedback: { type: 'success' | 'error'; message: string } | null;
  channelId: string;
  message: string;
  useEmbed: boolean;
  enabled: boolean;
  toggling: boolean;
}

function makeInitial<T>(): SectionState<T> {
  return { config: null, saving: false, feedback: null, channelId: '', message: '', useEmbed: false, enabled: false, toggling: false };
}

const WelcomeLeavePage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);

  const [welcome, setWelcome] = useState<SectionState<WelcomeConfig>>(makeInitial());
  const [leave, setLeave] = useState<SectionState<LeaveConfig>>(makeInitial());

  const activeGuildRef = useRef(guildId);
  const { textChannelResources } = useChannelResources(channels, categories);

  const loadData = async (gid: string) => {
    setLoading(true);
    setError(null);
    try {
      const [wCfg, lCfg, chData, catData] = await Promise.all([
        welcomeApi.getWelcome(gid),
        welcomeApi.getLeave(gid),
        serversApi.getChannels(gid),
        serversApi.getCategories(gid),
      ]);
      if (activeGuildRef.current !== gid) return;
      setChannels(chData.channels);
      setCategories(catData.categories);
      setWelcome(prev => ({
        ...prev,
        config: wCfg,
        channelId: wCfg.channel_id || '',
        message: wCfg.message || '',
        useEmbed: wCfg.use_embed,
        enabled: wCfg.enabled,
        feedback: null,
      }));
      setLeave(prev => ({
        ...prev,
        config: lCfg,
        channelId: lCfg.channel_id || '',
        message: lCfg.message || '',
        useEmbed: lCfg.use_embed,
        enabled: lCfg.enabled,
        feedback: null,
      }));
    } catch (err) {
      if (activeGuildRef.current !== gid) return;
      const msg = err instanceof WelcomeApiError ? err.message : 'Konfiguration konnte nicht geladen werden.';
      setError(msg);
    } finally {
      if (activeGuildRef.current === gid) setLoading(false);
    }
  };

  useEffect(() => {
    if (!guildId) return;
    activeGuildRef.current = guildId;
    loadData(guildId);
  }, [guildId]);

  const handleWelcomeSave = async () => {
    if (!guildId || welcome.saving) return;
    setWelcome(prev => ({ ...prev, saving: true, feedback: null }));
    try {
      await welcomeApi.updateWelcome(guildId, {
        channel_id: welcome.channelId || null,
        message: welcome.message || null,
        use_embed: welcome.useEmbed,
      });
      setWelcome(prev => ({ ...prev, saving: false, feedback: { type: 'success', message: 'Welcome-Einstellungen gespeichert.' } }));
    } catch (err) {
      const msg = err instanceof WelcomeApiError ? err.message : 'Fehler beim Speichern.';
      setWelcome(prev => ({ ...prev, saving: false, feedback: { type: 'error', message: msg } }));
    }
  };

  const handleLeaveSave = async () => {
    if (!guildId || leave.saving) return;
    setLeave(prev => ({ ...prev, saving: true, feedback: null }));
    try {
      await welcomeApi.updateLeave(guildId, {
        channel_id: leave.channelId || null,
        message: leave.message || null,
        use_embed: leave.useEmbed,
      });
      setLeave(prev => ({ ...prev, saving: false, feedback: { type: 'success', message: 'Leave-Einstellungen gespeichert.' } }));
    } catch (err) {
      const msg = err instanceof WelcomeApiError ? err.message : 'Fehler beim Speichern.';
      setLeave(prev => ({ ...prev, saving: false, feedback: { type: 'error', message: msg } }));
    }
  };

  const toggleWelcome = async () => {
    if (!guildId || welcome.toggling) return;
    setWelcome(prev => ({ ...prev, toggling: true }));
    try {
      await welcomeApi.setWelcomeEnabled(guildId, !welcome.enabled);
      setWelcome(prev => ({ ...prev, enabled: !prev.enabled, toggling: false, feedback: { type: 'success', message: prev.enabled ? 'Welcome deaktiviert.' : 'Welcome aktiviert.' } }));
    } catch (err) {
      const msg = err instanceof WelcomeApiError ? err.message : 'Fehler beim Umschalten.';
      setWelcome(prev => ({ ...prev, toggling: false, feedback: { type: 'error', message: msg } }));
    }
  };

  const toggleLeave = async () => {
    if (!guildId || leave.toggling) return;
    setLeave(prev => ({ ...prev, toggling: true }));
    try {
      await welcomeApi.setLeaveEnabled(guildId, !leave.enabled);
      setLeave(prev => ({ ...prev, enabled: !prev.enabled, toggling: false, feedback: { type: 'success', message: prev.enabled ? 'Leave deaktiviert.' : 'Leave aktiviert.' } }));
    } catch (err) {
      const msg = err instanceof WelcomeApiError ? err.message : 'Fehler beim Umschalten.';
      setLeave(prev => ({ ...prev, toggling: false, feedback: { type: 'error', message: msg } }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#7de3ff]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <AlertTriangle className="h-8 w-8 text-rose-400" />
        <p className="text-[#c1c7de] text-center max-w-md">{error}</p>
        <StyledButton variant="secondary" onClick={() => guildId && loadData(guildId)}>Erneut versuchen</StyledButton>
      </div>
    );
  }

  const renderSection = (
    label: string,
    icon: React.ReactNode,
    description: string,
    state: SectionState<WelcomeConfig | LeaveConfig>,
    setState: React.Dispatch<React.SetStateAction<SectionState<WelcomeConfig | LeaveConfig>>>,
    onSave: () => void,
    onToggle: () => void,
  ) => (
    <SettingsCard
      header={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            {icon}
            <div>
              <h3 className="text-[#dbe3ff] font-medium">{label}</h3>
              <p className="text-[#9fa8c8] mt-0.5 text-[0.82rem]">{description}</p>
            </div>
          </div>
          <CustomSwitch
            checked={state.enabled}
            onChange={onToggle}
            disabled={state.toggling}
          />
        </div>
      }
    >
      {state.feedback && (
        <div className={`rounded-xl border px-4 py-3 text-[0.88rem] mb-4 ${state.feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {state.feedback.message}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Kanal</label>
          <ModuleChannelSelect
            resources={textChannelResources}
            value={state.channelId}
            onChange={(v) => setState(prev => ({ ...prev, channelId: v }))}
            placeholder="Kanal auswählen…"
          />
        </div>

        <div>
          <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Nachricht</label>
          <StyledTextarea
            value={state.message}
            onChange={(e) => setState(prev => ({ ...prev, message: e.target.value }))}
            placeholder="Nachrichtenvorlage eingeben…"
            rows={4}
          />
          <p className="text-[0.75rem] text-[#6b7194] mt-1">Platzhalter wie {'{user}'}, {'{server}'} werden vom Bot ersetzt, sofern unterstützt.</p>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-[0.88rem] font-medium text-[#c1c7de]">Als Embed senden</p>
            <p className="text-[0.75rem] text-[#6b7194]">Nachricht als Discord-Embed formatieren.</p>
          </div>
          <CustomSwitch
            checked={state.useEmbed}
            onChange={() => setState(prev => ({ ...prev, useEmbed: !prev.useEmbed }))}
          />
        </div>

        <div className="flex justify-end pt-2">
          <StyledButton
            onClick={onSave}
            disabled={state.saving}
            leftIcon={state.saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          >
            {state.saving ? 'Speichern…' : 'Speichern'}
          </StyledButton>
        </div>
      </div>
    </SettingsCard>
  );

  return (
    <ModulePageLayout>
      <ModulePageHeader
        icon={DoorOpen}
        title="Welcome & Leave"
        description="Konfiguriere automatische Begrüßungs- und Verabschiedungsnachrichten."
      />

      <div className="space-y-6">
        {renderSection(
          'Welcome',
          <DoorOpen className="h-5 w-5 text-emerald-400" />,
          'Begrüße neue Mitglieder automatisch.',
          welcome as SectionState<WelcomeConfig | LeaveConfig>,
          setWelcome as React.Dispatch<React.SetStateAction<SectionState<WelcomeConfig | LeaveConfig>>>,
          handleWelcomeSave,
          toggleWelcome,
        )}

        {renderSection(
          'Leave',
          <DoorClosed className="h-5 w-5 text-rose-400" />,
          'Verabschiede Mitglieder, die den Server verlassen.',
          leave as SectionState<WelcomeConfig | LeaveConfig>,
          setLeave as React.Dispatch<React.SetStateAction<SectionState<WelcomeConfig | LeaveConfig>>>,
          handleLeaveSave,
          toggleLeave,
        )}
      </div>
    </ModulePageLayout>
  );
};

export default WelcomeLeavePage;
