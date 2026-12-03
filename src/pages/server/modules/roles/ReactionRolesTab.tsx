import React, { useState, useEffect } from 'react';
import { rolesApi, type ReactionRolePanel } from '@/services/roles-api';
import { serversApi, type GuildRole, type GuildChannel, type ServerEmoji } from '@/services/servers-api';
import { Loader2, Plus, Trash2, LayoutPanelTop, AlertTriangle, Send, X, Hash, MessageSquare, List, ChevronDown, RefreshCw, Share2 } from 'lucide-react';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledInput } from '@/components/ui/StyledInput';
import { StyledTextarea } from '@/components/ui/StyledTextarea';
import DiscordSelect from '@/components/ui/DiscordSelect';
import AstraConfirmDialog from '@/components/ui/AstraConfirmDialog';
import { cn } from '@/lib/utils';
import { StyledSelect } from '@/components/ui/StyledSelect';
import { EmojiPicker } from '@/components/ui/EmojiPicker';
import ReactionRolesEmbedPreview from '@/components/roles/ReactionRolesEmbedPreview';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { uploadsApi } from '@/services/uploads-api';

interface ReactionRolesTabProps {
  guildId: string;
  userId: string;
}

export const ReactionRolesTab: React.FC<ReactionRolesTabProps> = ({ guildId, userId }) => {
  const [panels, setPanels] = useState<ReactionRolePanel[]>([]);
  const [roles, setRoles] = useState<GuildRole[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [serverEmojis, setServerEmojis] = useState<ServerEmoji[]>([]);
  // Emojis werden direkt im EmojiPicker geladen (vollständiger Katalog)
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [deletePanel, setDeletePanel] = useState<ReactionRolePanel | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [creating, setCreating] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [republishingId, setRepublishingId] = useState<string | null>(null);

  // Create Form State
  const [formData, setFormData] = useState({
    channel_id: '',
    style: 'buttons' as 'buttons' | 'select',
    embed_title: '',
    embed_description: '',
    embed_color: '' as string | number | '',
    embed_image: '' as string,
    embed_thumbnail: '' as string,
    entries: [{ role_id: '', label: '', emoji: '' }]
  });

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        setLoading(true);
        const [panelsRes, rolesRes, channelsRes, categoriesRes, serverEmojisRes] = await Promise.allSettled([
          rolesApi.getReactionRoles(guildId, userId),
          serversApi.getRoles(guildId),
          serversApi.getChannels(guildId),
          serversApi.getCategories(guildId),
          serversApi.getServerEmojis(guildId)
        ]);

        if (!active) return;

        if (panelsRes.status === 'fulfilled') {
          setPanels(panelsRes.value.panels || []);
        } else {
          console.warn('Panels konnten nicht geladen werden:', panelsRes.reason);
          setPanels([]);
        }

        if (rolesRes.status === 'fulfilled') setRoles(rolesRes.value.roles || []);
        else console.warn('Rollen konnten nicht geladen werden:', rolesRes.reason);

        if (channelsRes.status === 'fulfilled') setChannels(channelsRes.value.channels || []);
        else console.warn('Kanäle konnten nicht geladen werden:', channelsRes.reason);

        if (categoriesRes.status === 'fulfilled') setCategories(categoriesRes.value.categories || []);
        else console.warn('Kategorien konnten nicht geladen werden:', categoriesRes.reason);

        if (serverEmojisRes.status === 'fulfilled') setServerEmojis(serverEmojisRes.value.server_emojis || []);
        else console.warn('Server-Emojis konnten nicht geladen werden:', serverEmojisRes.reason);

        // Emoji-Katalog wird im EmojiPicker separat geladen (inkl. standard_emojis_full)
      } catch (err) {
        console.error('Failed to load reaction roles resources:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => { active = false; };
  }, [guildId, userId]);

  const handleDelete = async () => {
    if (!deletePanel) return;
    try {
      setDeleting(true);
      await rolesApi.deleteReactionRole(guildId, deletePanel.message_id, userId);
      setPanels(panels.filter(p => p.message_id !== deletePanel.message_id));
      setDeletePanel(null);
      setFeedback({ type: 'success', message: 'Panel wurde erfolgreich gelöscht.' });
    } catch (err) {
      setFeedback({ type: 'error', message: 'Fehler beim Löschen des Panels.' });
    } finally {
      setDeleting(false);
    }
  };

  const handleCreate = async () => {
    if (!formData.channel_id || !formData.embed_title || formData.entries.length === 0) {
      setFeedback({ type: 'error', message: 'Bitte fülle alle Pflichtfelder aus.' });
      return;
    }
    try {
      setCreating(true);
      setFeedback(null);
      const payload: any = {
        channel_id: formData.channel_id,
        style: formData.style,
        embed_title: formData.embed_title,
        embed_description: formData.embed_description || null,
        entries: formData.entries.map(e => ({ role_id: e.role_id, label: e.label, emoji: e.emoji || null }))
      };
      if (formData.embed_color !== '' && formData.embed_color !== null && formData.embed_color !== undefined) {
        payload.embed_color = formData.embed_color;
      }
      if (formData.embed_image) payload.embed_image = formData.embed_image;
      if (formData.embed_thumbnail) payload.embed_thumbnail = formData.embed_thumbnail;
      await rolesApi.createReactionRole(guildId, userId, payload);
      // Neu laden
      const res = await rolesApi.getReactionRoles(guildId, userId);
      setPanels(res.panels);
      setShowCreate(false);
      setFormData({
        channel_id: '',
        style: 'buttons',
        embed_title: '',
        embed_description: '',
        embed_color: '',
        embed_image: '',
        embed_thumbnail: '',
        entries: [{ role_id: '', label: '', emoji: '' }]
      });
      setFeedback({ type: 'success', message: 'Reaction-Role Panel wurde erstellt und veröffentlicht.' });
    } catch (err) {
      setFeedback({ type: 'error', message: 'Fehler beim Erstellen des Panels.' });
    } finally {
      setCreating(false);
    }
  };

  const addEntry = () => {
    setFormData({
      ...formData,
      entries: [...formData.entries, { role_id: '', label: '', emoji: '' }]
    });
  };

  const handleRefreshPanel = async (panel: ReactionRolePanel) => {
    try {
      setRefreshingId(panel.message_id);
      await rolesApi.refreshReactionRole(guildId, panel.message_id, userId);
      setFeedback({ type: 'success', message: 'Panel erfolgreich neu angewendet (Resync).' });
    } catch (e) {
      setFeedback({ type: 'error', message: 'Refresh fehlgeschlagen.' });
    } finally {
      setRefreshingId(null);
    }
  };

  const handleRepublishPanel = async (panel: ReactionRolePanel) => {
    const channelId = window.prompt('In welchen Kanal (ID) neu veröffentlichen?');
    if (!channelId) return;
    try {
      setRepublishingId(panel.message_id);
      await rolesApi.republishReactionRole(guildId, panel.message_id, userId, channelId);
      const res = await rolesApi.getReactionRoles(guildId, userId);
      setPanels(res.panels || []);
      setFeedback({ type: 'success', message: 'Panel wurde neu veröffentlicht.' });
    } catch (e) {
      setFeedback({ type: 'error', message: 'Republish fehlgeschlagen.' });
    } finally {
      setRepublishingId(null);
    }
  };

  const removeEntry = (index: number) => {
    setFormData({
      ...formData,
      entries: formData.entries.filter((_, i) => i !== index)
    });
  };

  const updateEntry = (index: number, field: string, value: string) => {
    const newEntries = [...formData.entries];
    (newEntries[index] as any)[field] = value;
    setFormData({ ...formData, entries: newEntries });
  };

  const roleEntities = React.useMemo(() => roles
    .filter(r => r.name !== '@everyone')
    .map(r => ({ 
      id: r.id, 
      name: r.name, 
      type: 0,
      color: r.color
    })), [roles]);

  const categoryMap = React.useMemo(() => {
    const map = new Map();
    categories.forEach(cat => map.set(cat.id, cat));
    return map;
  }, [categories]);

  const channelEntities = React.useMemo(() => {
    // Filtere zuerst die relevanten Kanäle (Text & Announcement)
    const filteredChannels = channels.filter(c => c.type === 0 || c.type === 5);
    
    const transformed = filteredChannels.map(ch => {
      const category = ch.parent_id ? categoryMap.get(ch.parent_id) : undefined;
      return {
        id: ch.id,
        name: ch.name || ch.id,
        type: ch.type,
        parent_id: ch.parent_id ?? null,
        parent_name: category ? category.name : (ch.parent_id ? `Kategorie ${ch.parent_id}` : null),
        position: ch.position,
        categoryPosition: category ? category.position : 1000000,
      };
    });

    // Füge Kategorie-Platzhalter hinzu, damit DiscordSelect alle Kategorien kennt
    const catPlaceholders = categories.map(cat => ({
      id: `cat-${cat.id}`,
      name: cat.name,
      type: 4,
      parent_id: cat.id,
      parent_name: cat.name,
      position: -1,
      categoryPosition: cat.position,
      isCategoryOnly: true
    }));

    return [...transformed, ...catPlaceholders];
  }, [channels, categories, categoryMap]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#7de3ff]" />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      {feedback && (
        <div className={`p-4 rounded-xl border ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {feedback.message}
        </div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-base font-semibold text-white">Bestehende Panels</h2>
        <StyledButton
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setShowCreate(true)}
          disabled={showCreate}
        >
          Neues Panel
        </StyledButton>
      </div>

      {showCreate && (
        <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-3">
            {/* Zeile 1: Grundeinstellungen + Embed-Gestaltung nebeneinander */}
            <div className="grid gap-3 md:grid-cols-2">
              {/* Card 1: Grundeinstellungen */}
              <SettingsCard
                size="sm"
                header={
                  <div>
                    <h3 className="text-[#c1c7de] font-medium">Grundeinstellungen</h3>
                    <p className="text-[#8a90ad] text-sm mt-1">Zielkanal und Darstellungsstil für das Panel.</p>
                  </div>
                }
              >
                <div className="space-y-2.5 mt-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#8a90ad] uppercase tracking-widest flex items-center gap-2">
                      <Hash className="w-3 h-3" /> Zielkanal
                    </label>
                    <DiscordSelect
                      kind="channel"
                      items={channelEntities}
                      value={formData.channel_id}
                      onChange={(val) => setFormData({ ...formData, channel_id: val })}
                      placeholder="Kanal auswählen..."
                      groupByCategory
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#8a90ad] uppercase tracking-widest flex items-center gap-2">
                      <List className="w-3 h-3" /> Stil
                    </label>
                    <StyledSelect
                      options={[
                        { value: 'buttons', label: 'Buttons (Knöpfe)' },
                        { value: 'select', label: 'Auswahlmenü (Select)' }
                      ]}
                      value={formData.style}
                      onChange={(val: any) => setFormData({ ...formData, style: val })}
                    />
                  </div>
                </div>
              </SettingsCard>

              {/* Card 3: Embed-Gestaltung */}
              <SettingsCard
                size="sm"
                header={
                  <div>
                    <h3 className="text-[#c1c7de] font-medium">Embed-Gestaltung</h3>
                    <p className="text-[#8a90ad] text-sm mt-1">Farbe, Bild und Thumbnail für das Embed.</p>
                  </div>
                }
              >
              <div className="space-y-3 mt-2">
                <ColorPicker
                  label="Embed-Farbe"
                  value={typeof formData.embed_color === 'string' ? (formData.embed_color?.toString() || '#3498db') : (typeof formData.embed_color === 'number' ? `#${Number(formData.embed_color).toString(16).padStart(6, '0')}` : '#3498db')}
                  onChange={(hex) => setFormData({ ...formData, embed_color: (hex || '').replace('#','') })}
                />
                <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
                  <ImageUpload
                    label="Embed Bild"
                    value={formData.embed_image || null}
                    aspect="banner"
                    hint="PNG, JPG, WEBP, GIF (max 10MB)"
                    onChange={async (url, file) => {
                      if (file) {
                        try {
                          const res = await uploadsApi.uploadReactionRoleImage(guildId, file, 'image');
                          setFormData({ ...formData, embed_image: res.url });
                        } catch (e) {
                          console.error(e);
                        }
                      } else {
                        setFormData({ ...formData, embed_image: url || '' });
                      }
                    }}
                  />
                  <ImageUpload
                    label="Embed Thumbnail"
                    value={formData.embed_thumbnail || null}
                    aspect="square"
                    maxHeight="140px"
                    hint="Quadratisch"
                    onChange={async (url, file) => {
                      if (file) {
                        try {
                          const res = await uploadsApi.uploadReactionRoleImage(guildId, file, 'thumbnail');
                          setFormData({ ...formData, embed_thumbnail: res.url });
                        } catch (e) {
                          console.error(e);
                        }
                      } else {
                        setFormData({ ...formData, embed_thumbnail: url || '' });
                      }
                    }}
                  />
                </div>
              </div>
            </SettingsCard>
            </div>

            {/* Card 2: Embed-Inhalt */}
            <SettingsCard
              size="sm"
              header={
                <div>
                  <h3 className="text-[#c1c7de] font-medium">Embed-Inhalt</h3>
                  <p className="text-[#8a90ad] text-sm mt-1">Titel und Beschreibung des Embed-Panels.</p>
                </div>
              }
            >
              <div className="space-y-2.5 mt-2">
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#8a90ad] uppercase tracking-widest">Embed Titel</label>
                    <StyledInput
                      value={formData.embed_title}
                      onChange={(e) => setFormData({ ...formData, embed_title: e.target.value })}
                      placeholder="z.B. Wähle deine Rollen"
                      className="bg-[#0a0d1a]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#8a90ad] uppercase tracking-widest">Beschreibung (Optional)</label>
                    <StyledTextarea
                      value={formData.embed_description}
                      onChange={(e) => setFormData({ ...formData, embed_description: e.target.value })}
                      placeholder="Ein erklärender Text für die Benutzer..."
                      className="bg-[#0a0d1a] min-h-[80px]"
                    />
                  </div>
                </div>
              </div>
            </SettingsCard>

            {/* Card 4: Rollen-Einträge */}
            <SettingsCard
              header={
                <div>
                  <h3 className="text-[#c1c7de] font-medium">Rollen-Einträge</h3>
                  <p className="text-[#8a90ad] text-sm mt-1">Füge Rollen hinzu, die Benutzer über dieses Panel wählen können.</p>
                </div>
              }
            >
              <div className="space-y-3 mt-4">
                {formData.entries.map((entry, idx) => (
                  <div key={idx} className="group p-3 rounded-xl border border-[#2a2f45] bg-[#0a0d1a]/50 hover:border-astra-purple/30 transition-all space-y-3 relative">
                    <button 
                      onClick={() => removeEntry(idx)} 
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-10"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    
                    <div className="grid gap-3 md:grid-cols-12">
                      <div className="md:col-span-5 space-y-1.5">
                        <label className="text-[0.7rem] font-bold text-[#6b7194] uppercase tracking-wider">Rolle</label>
                        <DiscordSelect
                          kind="role"
                          items={roleEntities}
                          value={entry.role_id}
                          onChange={(val) => {
                            const role = roles.find(r => r.id === val);
                            const newEntries = [...formData.entries];
                            newEntries[idx].role_id = val;
                            if (!newEntries[idx].label && role) newEntries[idx].label = role.name;
                            setFormData({ ...formData, entries: newEntries });
                          }}
                          placeholder="Rolle wählen..."
                        />
                      </div>
                      <div className="md:col-span-4 space-y-1.5">
                        <label className="text-[0.7rem] font-bold text-[#6b7194] uppercase tracking-wider">Anzeigename</label>
                        <StyledInput
                          value={entry.label}
                          onChange={(e) => updateEntry(idx, 'label', e.target.value)}
                          placeholder="Label..."
                          className="bg-[#0d1025]"
                        />
                      </div>
                      <div className="md:col-span-3 space-y-1.5">
                        <label className="text-[0.7rem] font-bold text-[#6b7194] uppercase tracking-wider">Emoji</label>
                        <EmojiPicker
                          guildId={guildId}
                          value={entry.emoji}
                          onChange={(val) => updateEntry(idx, 'emoji', val)}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  onClick={addEntry}
                  className="w-full py-2.5 rounded-xl border-2 border-dashed border-[#2a2f45] text-[#6b7194] hover:text-astra-purple hover:border-astra-purple/50 transition-all flex items-center justify-center gap-2 font-medium text-sm"
                >
                  <Plus className="w-4 h-4" /> Weiteren Eintrag hinzufügen
                </button>
              </div>
            </SettingsCard>

            <div className="flex justify-end gap-3 pt-2">
              <StyledButton variant="secondary" size="sm" onClick={() => setShowCreate(false)}>Abbrechen</StyledButton>
              <StyledButton 
                variant="primary" 
                size="sm"
                onClick={handleCreate} 
                loading={creating} 
                leftIcon={<Send className="w-4 h-4" />}
                className="px-6"
              >
                Panel Veröffentlichen
              </StyledButton>
            </div>
          </div>

          <div className="space-y-4">
            <div className="sticky top-6">
              <ReactionRolesEmbedPreview
                title={formData.embed_title || 'Wähle deine Rollen'}
                description={formData.embed_description || ''}
                style={formData.style}
                entries={formData.entries.map(e => ({ label: e.label || 'Rolle', emoji: e.emoji || null }))}
                serverEmojis={serverEmojis}
                colorHex={formData.embed_color as any}
                imageUrl={formData.embed_image || null}
                thumbnailUrl={formData.embed_thumbnail || null}
              />

              <div className="mt-6 p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 flex gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                <p className="text-[0.8rem] text-amber-200/70 leading-relaxed">
                  Stelle sicher, dass die Rolle des Bots in der Discord-Rollenhierarchie über den hier gewählten Rollen liegt, damit er sie vergeben kann.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {panels.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-[#2a2f45] rounded-2xl">
          <LayoutPanelTop className="w-12 h-12 text-[#6b7194] mx-auto mb-4" />
          <p className="text-[#9fa8c8]">Noch keine Panels vorhanden.</p>
          <p className="text-[0.8rem] text-[#6b7194] mt-1">Erstelle dein erstes Reaction-Role-Panel über den Button oben.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {panels.map(panel => (
            <div key={panel.message_id} className="rounded-2xl border border-[#2a2f45] bg-[#111326] p-5 group hover:border-[#4b46c8]/40 transition-colors flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#4b46c8]/10 flex items-center justify-center shrink-0">
                    <LayoutPanelTop className="w-5 h-5 text-[#7de3ff]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-white truncate">{panel.embed_title || 'Unbenanntes Panel'}</h3>
                    <span className="flex items-center gap-1 text-[0.78rem] text-[#6b7194]">
                      <Hash className="w-3 h-3" />
                      {channels.find(c => c.id === panel.channel_id)?.name || panel.channel_id}
                    </span>
                  </div>
                </div>
              </div>

              {panel.embed_description && (
                <p className="text-[0.8rem] text-[#8b8fad] leading-relaxed mb-3 line-clamp-2">{panel.embed_description}</p>
              )}

              <div className="flex flex-wrap gap-2 mb-4">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[0.72rem] font-medium bg-[#1a1d35] text-[#8b8fad] border border-[#2a2f45]">
                  {panel.style === 'buttons' ? 'Buttons' : 'Select-Menü'}
                </span>
                {(panel as any).entries?.length > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[0.72rem] font-medium bg-violet-500/10 text-violet-400 border border-violet-500/20">
                    {(panel as any).entries.length} {(panel as any).entries.length === 1 ? 'Rolle' : 'Rollen'}
                  </span>
                )}
                {panel.created_at && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[0.72rem] font-medium bg-[#1a1d35] text-[#6b7194] border border-[#2a2f45]">
                    {new Date(panel.created_at).toLocaleDateString('de-DE')}
                  </span>
                )}
              </div>

              <div className="mt-auto pt-3 border-t border-[#2a2f45]/50 flex items-center justify-end gap-1">
                <button
                  onClick={() => handleRefreshPanel(panel)}
                  className={cn('p-2 rounded-lg text-[#6b7194] hover:text-[#7de3ff] hover:bg-white/5 transition-colors', refreshingId === panel.message_id && 'animate-pulse')}
                  title="Aktualisieren"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleRepublishPanel(panel)}
                  className={cn('p-2 rounded-lg text-[#6b7194] hover:text-astra-purple hover:bg-white/5 transition-colors', republishingId === panel.message_id && 'animate-pulse')}
                  title="Erneut veröffentlichen"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeletePanel(panel)}
                  className="p-2 rounded-lg text-[#6b7194] hover:text-rose-400 hover:bg-white/5 transition-colors"
                  title="Löschen"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AstraConfirmDialog
        open={!!deletePanel}
        onConfirm={handleDelete}
        onCancel={() => setDeletePanel(null)}
        title="Panel löschen?"
        description="Dies löscht die Nachricht in Discord und alle zugehörigen Daten in der Datenbank. Dieser Vorgang kann nicht rückgängig gemacht werden."
        confirmLabel="Löschen"
        loading={deleting}
      />
    </div>
  );
};
