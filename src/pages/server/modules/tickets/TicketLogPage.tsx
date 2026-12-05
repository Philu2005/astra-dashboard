import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ticketsApi } from '@/services/tickets-api';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { StyledInput } from '@/components/ui/StyledInput';
import { StyledButton } from '@/components/ui/StyledButton';
import SettingsSaveBar from '@/components/settings/SettingsSaveBar';
import { BookOpen, Hash, Info, Trash2 } from 'lucide-react';
import StyledSwitch from '@/components/ui/StyledSwitch';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { ModuleChannelSelect } from '@/components/module-ui';
import { useChannelResources } from '@/hooks/useChannelResources';

const TicketLogPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [channelId, setChannelId] = useState('');
  const [current, setCurrent] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [channelsLoading, setChannelsLoading] = useState(false);
  const [channelsError, setChannelsError] = useState<string | null>(null);
  const { textChannelResources } = useChannelResources(channels, categories);
  const [status, setStatus] = useState<0 | 1>(0);
  const [currentStatus, setCurrentStatus] = useState<0 | 1>(0);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!guildId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await ticketsApi.getLog(guildId);
        if (!active) return;
        setCurrent(res.channel_id ?? null);
        setChannelId(res.channel_id ?? '');
        const st = typeof res.status === 'number' ? (res.status === 1 ? 1 : 0) : (res.channel_id ? 1 : 0);
        setStatus(st);
        setCurrentStatus(st);
      } catch (e: any) {
        if (!active) return;
        setError(e?.message || 'Fehler beim Laden der Ticket-Log-Konfiguration.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [guildId]);

  // Ressourcen (Kanäle & Kategorien) laden für Dropdown
  useEffect(() => {
    let active = true;
    (async () => {
      if (!guildId) return;
      setChannelsLoading(true);
      setChannelsError(null);
      try {
        const [chRes, caRes] = await Promise.allSettled([
          serversApi.getChannels(guildId),
          serversApi.getCategories(guildId),
        ]);
        if (!active) return;
        
        if (chRes.status === 'fulfilled') setChannels(chRes.value.channels || []);
        if (caRes.status === 'fulfilled') setCategories(caRes.value.categories || []);
      } catch (e: any) {
        if (!active) return;
        setChannelsError(e?.message || 'Konnte Ressourcen nicht laden.');
      } finally {
        if (active) setChannelsLoading(false);
      }
    })();
    return () => { active = false; };
  }, [guildId]);

  const onSave = async () => {
    if (!guildId) return;
    setSaving(true);
    setError(null);
    setInfo(null);
    try {
      const trimmed = channelId.trim();
      const res = await ticketsApi.putLog(guildId, trimmed || undefined, status);
      setCurrent(res.channel_id ?? null);
      setInfo('Gespeichert.');
      setCurrentStatus(status);
    } catch (e: any) {
      setError(e?.message || 'Speichern fehlgeschlagen.');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!guildId) return;
    setDeleting(true);
    setError(null);
    setInfo(null);
    try {
      await ticketsApi.deleteLog(guildId);
      setCurrent(null);
      setChannelId('');
      setStatus(0);
      setCurrentStatus(0);
      setInfo('Ticket-Log-Konfiguration entfernt.');
    } catch (e: any) {
      setError(e?.message || 'Löschen fehlgeschlagen.');
    } finally {
      setDeleting(false);
    }
  };

  const dirty = (channelId.trim() !== (current ?? '')) || (status !== currentStatus);
  const isActive = status === 1;
  
  // Verbesserte Namensauflösung
  const currentChannel = channels.find(c => c.id === current);
  const currentChannelName = currentChannel 
    ? currentChannel.name 
    : (loading || channelsLoading ? 'Wird geladen...' : (current ? `Unbekannter Kanal (${current})` : 'Nicht konfiguriert'));

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Ticket-Log"
        description="Konfiguriere einen Kanal, in dem Ticket-Ereignisse automatisch protokolliert werden."
        backTo={`/servers/${guildId}/modules`}
        backLabel="Modulübersicht"
      />

      {loading && (
        <SettingsCard>
          <div className="flex items-center gap-3 text-[0.85rem] text-[#c1c7de]">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-astra-purple border-t-transparent" />
            Lade Konfiguration...
          </div>
        </SettingsCard>
      )}
      {error && (
        <SettingsCard>
          <div className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-[0.85rem] text-red-200">{error}</div>
        </SettingsCard>
      )}
      {info && !dirty && (
        <SettingsCard>
          <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-[0.85rem] text-emerald-200">{info}</div>
        </SettingsCard>
      )}

      {!loading && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 items-start">
          <div className="space-y-4 min-w-0">
            {/* Status & Konfiguration in einer Card für Kompaktheit oder eng zusammen */}
            <SettingsCard 
              header={
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-astra-accent" />
                    <span className="text-[#dbe3ff] font-medium">Konfiguration</span>
                  </div>
                  <div className="flex items-center gap-2 text-[0.85rem]">
                    <div className={`h-2.5 w-2.5 rounded-full shrink-0 ${isActive ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'bg-[#3a3d5a]'}`} />
                    <span className={isActive ? 'text-emerald-400' : 'text-[#8b8fad]'}>
                      {isActive ? 'Aktiv' : 'Inaktiv'}
                    </span>
                  </div>
                </div>
              }
            >
              <div className="space-y-4">
                {isActive && current && (
                  <div className="flex items-center gap-2 rounded-lg border border-[#2a2d4a] bg-[#13152a]/60 px-4 py-3 text-[0.82rem]">
                    <Hash className="h-4 w-4 text-astra-accent" />
                    <span className="text-[#8b8fad]">Aktuell konfiguriert: <span className="text-[#dbe3ff] font-medium">{currentChannelName}</span></span>
                  </div>
                )}

                <div className="space-y-3">
                  <ModuleChannelSelect
                    label="Log-Kanal auswählen"
                    items={textChannelResources}
                    loading={channelsLoading}
                    error={channelsError}
                    value={channelId}
                    onChange={(id) => setChannelId(id)}
                  />
                  <p className="text-[0.85rem] leading-relaxed text-[#8b8fad]">
                    Wähle den Discord-Kanal aus, in dem alle Ticket-Aktionen dokumentiert werden sollen.
                  </p>
                </div>

                <div className="pt-1">
                  <StyledSwitch
                    checked={status === 1}
                    onChange={(checked) => setStatus(checked ? 1 : 0)}
                    label="Ticket-Log aktivieren"
                    description="Steuert, ob der Ticket-Log aktiv ist. Ohne Kanal-ID wird nicht gepostet, die Einstellung bleibt aber gespeichert."
                  />
                </div>
                
                {isActive && (
                  <div className="pt-2 border-t border-[#2a2d4a]/50 flex justify-end">
                    <StyledButton 
                      onClick={onDelete} 
                      disabled={deleting} 
                      variant="danger"
                      leftIcon={<Trash2 className="h-4 w-4" />}
                      className="h-9 w-full sm:w-auto text-[0.85rem]"
                    >
                      {deleting ? 'Wird entfernt…' : 'Konfiguration zurücksetzen'}
                    </StyledButton>
                  </div>
                )}
              </div>
            </SettingsCard>
          </div>

          {/* Info-Card */}
          <div>
            <SettingsCard 
              header={
                <div className="flex items-center gap-2 text-[#8b8fad]">
                  <Info className="h-4 w-4" />
                  <span className="text-[0.85rem] font-medium uppercase tracking-wider">Information</span>
                </div>
              }
            >
              <div className="space-y-4 text-[0.82rem] leading-relaxed text-[#8b8fad]">
                <p>
                  Der Ticket-Log protokolliert automatisch wichtige Ereignisse für maximale Transparenz:
                </p>
                <ul className="grid grid-cols-1 gap-2 ml-1 text-[0.85rem]">
                  <li className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-astra-purple mt-1.5 shrink-0" />
                    <span>Ticket-Erstellung & Schließung</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-astra-purple mt-1.5 shrink-0" />
                    <span>Transkripte & Nachrichten-Logs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-astra-purple mt-1.5 shrink-0" />
                    <span>Administrative Eingriffe</span>
                  </li>
                </ul>
                <div className="rounded-lg bg-[#0f111d] p-3 border border-[#2a2d4a]/40 mt-4">
                  <p className="text-[0.8rem] italic leading-snug">
                    Hinweis: Stelle sicher, dass der Bot Schreibrechte in dem gewählten Kanal besitzt.
                  </p>
                </div>
              </div>
            </SettingsCard>
          </div>
        </div>
      )}

      <SettingsSaveBar
        dirty={dirty}
        saving={saving}
        onSave={onSave}
        onCancel={() => {
          setChannelId(current ?? '');
          setStatus(currentStatus);
        }}
      />
    </div>
  );
};

export default TicketLogPage;
