import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { moderationApi } from '@/services/moderation-api';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import SettingsSaveBar from '@/components/settings/SettingsSaveBar';
import { BookOpen, Hash, Info } from 'lucide-react';
import StyledSwitch from '@/components/ui/StyledSwitch';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { ModuleChannelSelect } from '@/components/module-ui';
import { useChannelResources } from '@/hooks/useChannelResources';

const ModlogPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [channelId, setChannelId] = useState<string>('');
  const [current, setCurrent] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [status, setStatus] = useState<0 | 1>(0);
  const [currentStatus, setCurrentStatus] = useState<0 | 1>(0);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [channelsLoading, setChannelsLoading] = useState(false);
  const [channelsError, setChannelsError] = useState<string | null>(null);
  const { textChannelResources } = useChannelResources(channels, categories);

  useEffect(() => {
    let active = true;
    async function loadResources() {
      if (!guildId) return;
      setChannelsLoading(true);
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
        setChannelsError(e?.message || 'Kanäle konnten nicht geladen werden.');
      } finally {
        if (active) setChannelsLoading(false);
      }
    }
    loadResources();
    return () => { active = false; };
  }, [guildId]);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!guildId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await moderationApi.getModlog(guildId);
        if (!active) return;
        setCurrent(res.channelId);
        setChannelId(res.channelId ?? '');
        const st = typeof res.status === 'number' ? (res.status === 1 ? 1 : 0) : (res.channelId ? 1 : 0);
        setStatus(st);
        setCurrentStatus(st);
      } catch (e: any) {
        if (!active) return;
        setError(e?.message || 'Fehler beim Laden der Modlog‑Konfiguration.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [guildId]);

  const onSave = async () => {
    if (!guildId) return;
    setSaving(true);
    setError(null);
    setInfo(null);
    try {
      const trimmed = channelId.trim();
      // Body gemäß Spec: channel_id optional, status optional (0/1)
      const res = await moderationApi.putModlog(guildId, trimmed || undefined, status);
      setCurrent(res.channelId);
      setInfo('Gespeichert.');
      // Aktualisiere Referenzwerte für Dirty-Tracking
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
      const res = await moderationApi.deleteModlog(guildId);
      setCurrent(res.channelId);
      setChannelId('');
      setStatus(0);
      setCurrentStatus(0);
      setInfo('Modlog‑Konfiguration entfernt.');
    } catch (e: any) {
      setError(e?.message || 'Löschen fehlgeschlagen.');
    } finally {
      setDeleting(false);
    }
  };

  const dirty = (channelId.trim() !== (current ?? '')) || (status !== currentStatus);
  const isActive = status === 1;
  const currentChannelName = channels.find(c => c.id === current)?.name || current;

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Modlog"
        description="Das Modlog protokolliert automatisch Moderationsereignisse in einem festgelegten Discord-Kanal. So behältst du den Überblick über alle Moderationsaktionen auf deinem Server."
        backTo={`/servers/${guildId}/modules`}
        backLabel="Modulübersicht"
      />

      {loading && (
        <SettingsCard>
          <div className="text-[0.85rem] text-[#c1c7de]">Wird geladen…</div>
        </SettingsCard>
      )}
      {error && (
        <SettingsCard>
          <div className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-[0.85rem] text-red-200">{error}</div>
        </SettingsCard>
      )}
      {info && (
        <SettingsCard>
          <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-[0.85rem] text-emerald-200">{info}</div>
        </SettingsCard>
      )}

      {!loading && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]">
          {/* Linke Spalte: Status + Konfiguration */}
          <div className="space-y-4">
            {/* Status-Card */}
            <SettingsCard>
              <div className="flex items-start gap-4">
                <div className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center border ${isActive ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-[#1d2238] border-[#353c56] text-[#9b95ff]'} transition-colors`}>
                  <BookOpen className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-[1rem] font-semibold text-white">Modlog-Status</h3>
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[0.75rem] font-semibold ${isActive ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-[#1d2238] text-[#9ca2be] border border-[#353c56]'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-400' : 'bg-[#6b7194]'}`} />
                      {isActive ? 'Aktiv' : 'Inaktiv'}
                    </span>
                  </div>
                  {isActive ? (
                    <div className="flex items-center gap-2 text-[0.88rem] text-muted-foreground">
                      <Hash className="w-4 h-4 text-[#7de3ff]" />
                      <span>Zielkanal: <span className="text-white font-medium">{currentChannelName}</span></span>
                    </div>
                  ) : (
                    <p className="text-[0.88rem] text-muted-foreground">
                      Kein Zielkanal konfiguriert. Richte einen Kanal ein, um Moderationsereignisse automatisch zu protokollieren.
                    </p>
                  )}
                  <div className="mt-3">
                    <StyledSwitch
                      checked={status === 1}
                      onChange={(checked) => setStatus(checked ? 1 : 0)}
                      label="Modlog aktivieren"
                      description="Steuert, ob das Modlog aktiv ist. Ohne Kanal-ID wird nichts gepostet, die Einstellung bleibt aber gespeichert."
                    />
                  </div>
                </div>
              </div>
            </SettingsCard>

            {/* Konfiguration */}
            <SettingsCard header={
              <div>
                <span className="text-[#dbe3ff] font-medium">Kanal-Konfiguration</span>
                <p className="text-[0.85rem] text-muted-foreground mt-0.5">Lege den Discord-Kanal fest, in dem Moderationsereignisse protokolliert werden sollen. Alle automatischen und manuellen Moderationsaktionen werden dort als Nachrichten gesendet.</p>
              </div>
            }>
              <div className="space-y-3">
                <div>
                  <ModuleChannelSelect
                    label="Zielkanal"
                    items={textChannelResources}
                    loading={channelsLoading}
                    error={channelsError}
                    value={channelId}
                    onChange={(id) => setChannelId(id)}
                  />
                  <p className="mt-1.5 text-[0.82rem] text-[#7f89aa]">
                    Wähle den Textkanal aus, in dem Astra die Moderationsprotokolle senden soll.
                  </p>
                </div>
                {isActive && (
                  <div className="pt-2">
                    <StyledButton onClick={onDelete} disabled={deleting} variant="ghost" size="sm" className="text-red-400 hover:text-red-300 hover:bg-red-400/10">
                      {deleting ? 'Entfernen…' : 'Konfiguration entfernen'}
                    </StyledButton>
                  </div>
                )}
              </div>
            </SettingsCard>
          </div>

          {/* Rechte Spalte: Informationsbereich */}
          <div className="space-y-4">
            <SettingsCard header={
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-[#7de3ff]" />
                <span className="text-[#dbe3ff] font-medium">Informationen</span>
              </div>
            }>
              <div className="space-y-4">
                <div>
                  <h4 className="text-[0.82rem] font-medium text-white mb-1">Was wird protokolliert?</h4>
                  <p className="text-[0.85rem] text-muted-foreground">
                    Das Modlog zeichnet Moderationsereignisse auf, die durch Astra oder Moderatoren ausgelöst werden. Dazu gehören insbesondere:
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="rounded-md border border-border bg-background/40 p-2.5">
                    <div className="text-[0.85rem] font-medium text-foreground">Verwarnungen</div>
                    <div className="text-[0.82rem] text-muted-foreground">Wenn ein Benutzer eine Verwarnung erhält oder eine Verwarnung entfernt wird.</div>
                  </div>
                  <div className="rounded-md border border-border bg-background/40 p-2.5">
                    <div className="text-[0.85rem] font-medium text-foreground">AutoMod-Aktionen</div>
                    <div className="text-[0.82rem] text-muted-foreground">Automatische Timeouts, Kicks oder Bans, die durch konfigurierte Moderationsregeln ausgelöst werden.</div>
                  </div>
                  <div className="rounded-md border border-border bg-background/40 p-2.5">
                    <div className="text-[0.85rem] font-medium text-foreground">Beleidigungsfilter</div>
                    <div className="text-[0.82rem] text-muted-foreground">Erkannte Beleidigungen und die daraus resultierenden Moderationsmaßnahmen.</div>
                  </div>
                </div>
                <div className="rounded-md border border-[#2d3246] bg-[#141728]/60 p-3">
                  <p className="text-[0.82rem] text-[#9ca2be]">
                    <span className="font-medium text-[#dbe3ff]">Hinweis:</span> Das Modlog dient ausschließlich der Protokollierung. Die eigentlichen Moderationsaktionen werden durch die AutoMod-Regeln und den Beleidigungsfilter gesteuert.
                  </p>
                </div>
              </div>
            </SettingsCard>
          </div>
        </div>
      )}

      <SettingsSaveBar
        dirty={dirty}
        saving={saving || deleting}
        onSave={onSave}
        onCancel={() => {
          setChannelId(current ?? '');
          setStatus(currentStatus);
        }}
      />
    </div>
  );
};

export default ModlogPage;
