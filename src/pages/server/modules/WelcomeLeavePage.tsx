import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, DoorOpen, DoorClosed, Send, Trash2 } from 'lucide-react';
import { welcomeApi, WelcomeApiError, type WelcomeConfig, type LeaveConfig } from '@/services/welcome-api';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { useChannelResources } from '@/hooks/useChannelResources';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { ModuleChannelSelect } from '@/components/module-ui/ModuleChannelSelect';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledTextarea } from '@/components/ui/StyledTextarea';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { PlaceholderChips, PlaceholderPreview } from '@/components/module-ui/PlaceholderHelp';
import { SettingsSaveBar } from '@/components/settings/SettingsSaveBar';

const WelcomeLeavePage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);

  // Welcome state
  const [welcomeCfg, setWelcomeCfg] = useState<WelcomeConfig | null>(null);
  const [wChannelId, setWChannelId] = useState('');
  const [wMessage, setWMessage] = useState('');
  const wMsgRef = useRef<HTMLTextAreaElement | null>(null);
  const [wMode, setWMode] = useState<'banner' | 'embed'>('embed');
  const [wSaving, setWSaving] = useState(false);
  const [wTesting, setWTesting] = useState(false);
  const [wDeleting, setWDeleting] = useState(false);
  const [wDeleteOpen, setWDeleteOpen] = useState(false);
  const [wFeedback, setWFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Leave state
  const [leaveCfg, setLeaveCfg] = useState<LeaveConfig | null>(null);
  const [lChannelId, setLChannelId] = useState('');
  const [lMessage, setLMessage] = useState('');
  const lMsgRef = useRef<HTMLTextAreaElement | null>(null);
  const [lSaving, setLSaving] = useState(false);
  const [lTesting, setLTesting] = useState(false);
  const [lDeleting, setLDeleting] = useState(false);
  const [lDeleteOpen, setLDeleteOpen] = useState(false);
  const [lFeedback, setLFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const activeGuildRef = useRef(guildId);
  const { textChannelResources } = useChannelResources(channels, categories);

  const loadData = async (gid: string) => {
    setLoading(true);
    setError(null);
    try {
      const [wCfg, lCfg, chData, catData] = await Promise.all([
        welcomeApi.getWelcome(gid).catch(() => null),
        welcomeApi.getLeave(gid).catch(() => null),
        serversApi.getChannels(gid),
        serversApi.getCategories(gid),
      ]);
      if (activeGuildRef.current !== gid) return;
      setChannels(chData.channels);
      setCategories(catData.categories);
      setWelcomeCfg(wCfg);
      if (wCfg) {
        setWChannelId(wCfg.channel_id || '');
        setWMessage(wCfg.message || '');
        setWMode(wCfg.mode || 'embed');
      }
      setLeaveCfg(lCfg);
      if (lCfg) {
        setLChannelId(lCfg.channel_id || '');
        setLMessage(lCfg.message || '');
      }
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
    if (!guildId || wSaving) return;
    setWSaving(true);
    setWFeedback(null);
    try {
      await welcomeApi.updateWelcome(guildId, {
        channel_id: wChannelId || undefined,
        message: wMessage || undefined,
        mode: wMode,
      });
      setWFeedback({ type: 'success', message: 'Welcome-Einstellungen gespeichert.' });
      await loadData(guildId);
    } catch (err) {
      setWFeedback({ type: 'error', message: err instanceof WelcomeApiError ? err.message : 'Fehler beim Speichern.' });
    } finally {
      setWSaving(false);
    }
  };

  const handleWelcomeDelete = async () => {
    if (!guildId || wDeleting) return;
    setWDeleting(true);
    setWFeedback(null);
    try {
      await welcomeApi.deleteWelcome(guildId);
      setWFeedback({ type: 'success', message: 'Welcome-Konfiguration entfernt.' });
      setWelcomeCfg(null);
      setWChannelId('');
      setWMessage('');
      setWMode('embed');
    } catch (err) {
      setWFeedback({ type: 'error', message: err instanceof WelcomeApiError ? err.message : 'Fehler beim Entfernen.' });
    } finally {
      setWDeleting(false);
      setWDeleteOpen(false);
    }
  };

  const handleWelcomeTest = async () => {
    if (!guildId || wTesting) return;
    setWTesting(true);
    setWFeedback(null);
    try {
      await welcomeApi.testWelcome(guildId, {
        channel_id: wChannelId || undefined,
        message: wMessage || undefined,
        mode: wMode,
      });
      setWFeedback({ type: 'success', message: 'Testnachricht gesendet.' });
    } catch (err) {
      setWFeedback({ type: 'error', message: err instanceof WelcomeApiError ? err.message : 'Fehler beim Senden der Testnachricht.' });
    } finally {
      setWTesting(false);
    }
  };

  const handleLeaveSave = async () => {
    if (!guildId || lSaving) return;
    setLSaving(true);
    setLFeedback(null);
    try {
      await welcomeApi.updateLeave(guildId, {
        channel_id: lChannelId || undefined,
        message: lMessage || undefined,
      });
      setLFeedback({ type: 'success', message: 'Leave-Einstellungen gespeichert.' });
      await loadData(guildId);
    } catch (err) {
      setLFeedback({ type: 'error', message: err instanceof WelcomeApiError ? err.message : 'Fehler beim Speichern.' });
    } finally {
      setLSaving(false);
    }
  };

  const handleLeaveDelete = async () => {
    if (!guildId || lDeleting) return;
    setLDeleting(true);
    setLFeedback(null);
    try {
      await welcomeApi.deleteLeave(guildId);
      setLFeedback({ type: 'success', message: 'Leave-Konfiguration entfernt.' });
      setLeaveCfg(null);
      setLChannelId('');
      setLMessage('');
    } catch (err) {
      setLFeedback({ type: 'error', message: err instanceof WelcomeApiError ? err.message : 'Fehler beim Entfernen.' });
    } finally {
      setLDeleting(false);
      setLDeleteOpen(false);
    }
  };

  // Dirty-state tracking for Floating Save Bar
  const welcomeDirty = Boolean(
    (welcomeCfg ? wChannelId !== (welcomeCfg.channel_id || '') : wChannelId !== '') ||
    (welcomeCfg ? wMessage !== (welcomeCfg.message || '') : wMessage !== '') ||
    (welcomeCfg ? wMode !== (welcomeCfg.mode || 'embed') : wMode !== 'embed')
  );
  const leaveDirty = Boolean(
    (leaveCfg ? lChannelId !== (leaveCfg.channel_id || '') : lChannelId !== '') ||
    (leaveCfg ? lMessage !== (leaveCfg.message || '') : lMessage !== '')
  );

  const handleLeaveTest = async () => {
    if (!guildId || lTesting) return;
    setLTesting(true);
    setLFeedback(null);
    try {
      await welcomeApi.testLeave(guildId, {
        channel_id: lChannelId || undefined,
        message: lMessage || undefined,
      });
      setLFeedback({ type: 'success', message: 'Testnachricht gesendet.' });
    } catch (err) {
      setLFeedback({ type: 'error', message: err instanceof WelcomeApiError ? err.message : 'Fehler beim Senden der Testnachricht.' });
    } finally {
      setLTesting(false);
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

  const renderFeedback = (fb: { type: 'success' | 'error'; message: string } | null) =>
    fb ? (
      <div className={`rounded-xl border px-4 py-3 text-[0.88rem] mb-4 ${fb.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
        {fb.message}
      </div>
    ) : null;

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Welcome & Leave"
        description="Konfiguriere automatische Begrüßungs- und Verabschiedungsnachrichten."
        backTo={`/servers/${guildId}/modules/welcome`}
        backLabel="Übersicht"
      />

      <div className="space-y-6">
        {/* Welcome */}
        <SettingsCard
          header={
            <div className="flex items-center gap-3">
              <DoorOpen className="h-5 w-5 text-emerald-400" />
              <div>
                <h3 className="text-[#dbe3ff] font-medium">Welcome</h3>
                <p className="text-[#9fa8c8] mt-0.5 text-[0.82rem]">Begrüße neue Mitglieder automatisch.</p>
              </div>
            </div>
          }
        >
          {renderFeedback(wFeedback)}
          <div className="space-y-4">
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Kanal</label>
              <ModuleChannelSelect
                items={textChannelResources}
                value={wChannelId}
                onChange={(v) => setWChannelId(v)}
                placeholder="Kanal auswählen…"
              />
            </div>
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Nachricht</label>
              <StyledTextarea
                ref={wMsgRef}
                value={wMessage}
                onChange={(e) => setWMessage(e.target.value)}
                placeholder="Nachrichtenvorlage eingeben…"
                rows={4}
              />
              <div className="mt-2 space-y-2">
                <p className="text-[0.75rem] text-[#8b8fad]">Verfügbare Platzhalter (werden wie bei Reaction-Roles als @ dargestellt):</p>
                <PlaceholderChips
                  onInsert={(ph) => {
                    const el = wMsgRef.current;
                    const value = wMessage || '';
                    if (!el) {
                      setWMessage(value + ph);
                      return;
                    }
                    const start = el.selectionStart ?? value.length;
                    const end = el.selectionEnd ?? start;
                    const next = value.slice(0, start) + ph + value.slice(end);
                    const caret = start + ph.length;
                    setWMessage(next);
                    requestAnimationFrame(() => {
                      try {
                        el.setSelectionRange(caret, caret);
                        el.focus();
                      } catch {}
                    });
                  }}
                />
                <PlaceholderPreview value={wMessage} />
              </div>
            </div>
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Modus</label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setWMode('embed')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${wMode === 'embed' ? 'bg-[#4b46c8] text-white' : 'bg-[#1a1a2e] text-[#9fa8c8] hover:text-[#c1c7de]'}`}
                >
                  Embed
                </button>
                <button
                  type="button"
                  onClick={() => setWMode('banner')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${wMode === 'banner' ? 'bg-[#4b46c8] text-white' : 'bg-[#1a1a2e] text-[#9fa8c8] hover:text-[#c1c7de]'}`}
                >
                  Banner
                </button>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              {welcomeCfg && (
                <StyledButton variant="danger" onClick={() => setWDeleteOpen(true)} disabled={wDeleting} leftIcon={<Trash2 className="h-4 w-4" />}>
                  Entfernen
                </StyledButton>
              )}
              <StyledButton variant="secondary" onClick={handleWelcomeTest} disabled={wTesting || !wChannelId} leftIcon={wTesting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}>
                {wTesting ? 'Sende…' : 'Testen'}
              </StyledButton>
            </div>
          </div>
        </SettingsCard>

        {/* Leave */}
        <SettingsCard
          header={
            <div className="flex items-center gap-3">
              <DoorClosed className="h-5 w-5 text-rose-400" />
              <div>
                <h3 className="text-[#dbe3ff] font-medium">Leave</h3>
                <p className="text-[#9fa8c8] mt-0.5 text-[0.82rem]">Verabschiede Mitglieder, die den Server verlassen.</p>
              </div>
            </div>
          }
        >
          {renderFeedback(lFeedback)}
          <div className="space-y-4">
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Kanal</label>
              <ModuleChannelSelect
                items={textChannelResources}
                value={lChannelId}
                onChange={(v) => setLChannelId(v)}
                placeholder="Kanal auswählen…"
              />
            </div>
            <div>
              <label className="text-[0.88rem] font-medium text-[#c1c7de] mb-1.5 block">Nachricht</label>
              <StyledTextarea
                ref={lMsgRef}
                value={lMessage}
                onChange={(e) => setLMessage(e.target.value)}
                placeholder="Nachrichtenvorlage eingeben…"
                rows={4}
              />
              <div className="mt-2 space-y-2">
                <p className="text-[0.75rem] text-[#8b8fad]">Verfügbare Platzhalter (werden wie bei Reaction-Roles als @ dargestellt):</p>
                <PlaceholderChips
                  onInsert={(ph) => {
                    const el = lMsgRef.current;
                    const value = lMessage || '';
                    if (!el) {
                      setLMessage(value + ph);
                      return;
                    }
                    const start = el.selectionStart ?? value.length;
                    const end = el.selectionEnd ?? start;
                    const next = value.slice(0, start) + ph + value.slice(end);
                    const caret = start + ph.length;
                    setLMessage(next);
                    requestAnimationFrame(() => {
                      try {
                        el.setSelectionRange(caret, caret);
                        el.focus();
                      } catch {}
                    });
                  }}
                />
                <PlaceholderPreview value={lMessage} />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              {leaveCfg && (
                <StyledButton variant="danger" onClick={() => setLDeleteOpen(true)} disabled={lDeleting} leftIcon={<Trash2 className="h-4 w-4" />}>
                  Entfernen
                </StyledButton>
              )}
              <StyledButton variant="secondary" onClick={handleLeaveTest} disabled={lTesting || !lChannelId} leftIcon={lTesting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}>
                {lTesting ? 'Sende…' : 'Testen'}
              </StyledButton>
            </div>
          </div>
        </SettingsCard>
      </div>

      <AstraConfirmDialog
        open={wDeleteOpen}
        title="Welcome entfernen"
        description="Möchtest du die Welcome-Konfiguration wirklich entfernen? Diese Aktion kann nicht rückgängig gemacht werden."
        confirmLabel="Entfernen"
        loading={wDeleting}
        onConfirm={handleWelcomeDelete}
        onCancel={() => !wDeleting && setWDeleteOpen(false)}
      />

      <AstraConfirmDialog
        open={lDeleteOpen}
        title="Leave entfernen"
        description="Möchtest du die Leave-Konfiguration wirklich entfernen? Diese Aktion kann nicht rückgängig gemacht werden."
        confirmLabel="Entfernen"
        loading={lDeleting}
        onConfirm={handleLeaveDelete}
        onCancel={() => !lDeleting && setLDeleteOpen(false)}
      />
      {/* Floating Save Bar for unsaved changes */}
      <SettingsSaveBar
        dirty={welcomeDirty || leaveDirty}
        saving={wSaving || lSaving}
        onSave={async () => {
          if (welcomeDirty) await handleWelcomeSave();
          if (leaveDirty) await handleLeaveSave();
        }}
        onCancel={() => loadData(guildId!)}
        saveLabel="Änderungen übernehmen"
        cancelLabel="Verwerfen"
      />
    </div>
  );
};

export default WelcomeLeavePage;
