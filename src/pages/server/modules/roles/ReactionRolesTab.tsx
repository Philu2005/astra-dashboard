import React, { useState, useEffect } from 'react';
import { rolesApi, type ReactionRolePanel } from '@/services/roles-api';
import { serversApi, type GuildRole, type GuildChannel, type ServerEmoji } from '@/services/servers-api';
import { Loader2, Plus, Trash2, LayoutPanelTop, AlertTriangle, Send, X, Hash, MessageSquare, List, ChevronDown } from 'lucide-react';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledInput } from '@/components/ui/StyledInput';
import { StyledTextarea } from '@/components/ui/StyledTextarea';
import DiscordSelect from '@/components/ui/DiscordSelect';
import AstraConfirmDialog from '@/components/ui/AstraConfirmDialog';
import { cn } from '@/lib/utils';
import { StyledSelect } from '@/components/ui/StyledSelect';
import { EmojiPicker } from '@/components/ui/EmojiPicker';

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

  // Create Form State
  const [formData, setFormData] = useState({
    channel_id: '',
    style: 'buttons' as 'buttons' | 'select',
    embed_title: '',
    embed_description: '',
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
      await rolesApi.createReactionRole(guildId, userId, {
        ...formData,
        embed_description: formData.embed_description || null,
        entries: formData.entries.map(e => ({ ...e, emoji: e.emoji || null }))
      });
      // Neu laden
      const res = await rolesApi.getReactionRoles(guildId, userId);
      setPanels(res.panels);
      setShowCreate(false);
      setFormData({
        channel_id: '',
        style: 'buttons',
        embed_title: '',
        embed_description: '',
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
    <div className="space-y-4">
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
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <SettingsCard
              header={
                <div>
                  <h3 className="text-[#c1c7de] font-medium">Panel Konfiguration</h3>
                  <p className="text-[#8a90ad] text-sm mt-1">Lege die grundlegenden Einstellungen für dein Panel fest.</p>
                </div>
              }
            >
              <div className="space-y-4 mt-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-2">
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
                  <div className="space-y-2">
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

                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#8a90ad] uppercase tracking-widest">Embed Titel</label>
                  <StyledInput
                    value={formData.embed_title}
                    onChange={(e) => setFormData({ ...formData, embed_title: e.target.value })}
                    placeholder="z.B. Wähle deine Rollen"
                    className="bg-[#0a0d1a]"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#8a90ad] uppercase tracking-widest">Beschreibung (Optional)</label>
                  <StyledTextarea
                    value={formData.embed_description}
                    onChange={(e) => setFormData({ ...formData, embed_description: e.target.value })}
                    placeholder="Ein erklärender Text für die Benutzer..."
                    className="bg-[#0a0d1a] min-h-[100px]"
                  />
                </div>
              </div>
            </SettingsCard>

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
              <h3 className="text-xs font-bold text-[#8a90ad] uppercase tracking-widest mb-4 flex items-center gap-2">
                <MessageSquare className="w-3 h-3" /> Vorschau
              </h3>
              <div className="rounded-xl border border-[#2a2f45] bg-[#0f1225] overflow-hidden shadow-2xl">
                <div className="p-4 border-l-4 border-astra-purple">
                  <h4 className="text-white font-semibold mb-2">{formData.embed_title || 'Panel Titel'}</h4>
                  <p className="text-sm text-[#9fa8c8] whitespace-pre-wrap">{formData.embed_description || 'Hier wird die Beschreibung deines Panels stehen...'}</p>
                </div>
                
                <div className="p-4 bg-[#0a0d1a]/50 border-t border-[#2a2f45] space-y-3">
                  {formData.style === 'buttons' ? (
                    <div className="flex flex-wrap gap-2">
                      {formData.entries.map((e, i) => {
                        const render = () => {
                          if (!e.emoji) return null;
                          if (e.emoji.startsWith(':')) {
                            const [, name, id] = e.emoji.split(':');
                            const ce = serverEmojis.find(se => se.id === id);
                            if (ce) {
                              return <img src={ce.url} alt={name} className="w-5 h-5 object-contain" />;
                            }
                            return <span className="text-sm">:{name}:</span>;
                          }
                          return <span className="text-base">{e.emoji}</span>;
                        };
                        return (
                          <div key={i} className="px-3 py-1.5 rounded bg-[#2a2f45] text-white text-xs flex items-center gap-2 border border-white/5">
                            {render()}
                            <span>{e.label || 'Rolle'}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="w-full p-2 rounded bg-[#0d1025] border border-[#2a2f45] text-[#6b7194] text-sm flex justify-between items-center">
                      Wähle eine Rolle...
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  )}
                </div>
              </div>
              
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
        </div>
      ) : (
        <div className="grid gap-4">
          {panels.map(panel => (
            <div key={panel.message_id} className="p-4 rounded-xl border border-[#2a2f45] bg-[#111326] flex items-center justify-between group hover:border-[#4b46c8]/40 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#4b46c8]/10 flex items-center justify-center">
                  <LayoutPanelTop className="w-5 h-5 text-[#7de3ff]" />
                </div>
                <div>
                  <h3 className="font-medium text-white">{panel.embed_title}</h3>
                  <div className="flex items-center gap-3 text-[0.8rem] text-[#6b7194] mt-1">
                    <span className="flex items-center gap-1">
                      <Hash className="w-3 h-3" />
                      {channels.find(c => c.id === panel.channel_id)?.name || panel.channel_id}
                    </span>
                    <span>•</span>
                    <span>{panel.style === 'buttons' ? 'Buttons' : 'Select'}</span>
                    {panel.created_at && (
                      <>
                        <span>•</span>
                        <span>{new Date(panel.created_at).toLocaleDateString()}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setDeletePanel(panel)}
                className="p-2 text-[#6b7194] hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-5 h-5" />
              </button>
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
