import React, { useState, useEffect } from 'react';
import { rolesApi, type ReactionRolePanel } from '@/services/roles-api';
import { serversApi, type GuildRole, type GuildChannel } from '@/services/servers-api';
import { Loader2, Plus, Trash2, LayoutPanelTop, AlertTriangle, Send, X, Hash } from 'lucide-react';
import { SettingsCard } from '@/components/ui/SettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledInput } from '@/components/ui/StyledInput';
import { StyledTextarea } from '@/components/ui/StyledTextarea';
import DiscordSelect from '@/components/ui/DiscordSelect';
import AstraConfirmDialog from '@/components/ui/AstraConfirmDialog';
import { cn } from '@/lib/utils';
import { StyledSelect } from '@/components/ui/StyledSelect';

interface ReactionRolesTabProps {
  guildId: string;
  userId: string;
}

export const ReactionRolesTab: React.FC<ReactionRolesTabProps> = ({ guildId, userId }) => {
  const [panels, setPanels] = useState<ReactionRolePanel[]>([]);
  const [roles, setRoles] = useState<GuildRole[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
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
    async function loadData() {
      try {
        setLoading(true);
        const [panelsData, rolesData, channelsData] = await Promise.all([
          rolesApi.getReactionRoles(guildId, userId),
          serversApi.getRoles(guildId),
          serversApi.getChannels(guildId)
        ]);
        setPanels(panelsData.panels);
        setRoles(rolesData.roles);
        setChannels(channelsData.channels.filter(c => c.type === 0 || c.type === 5)); // Text oder Announcement
      } catch (err) {
        console.error('Failed to load reaction roles:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-[#7de3ff]" />
      </div>
    );
  }

  const roleEntities = roles
    .filter(r => r.name !== '@everyone')
    .map(r => ({ id: r.id, name: r.name, type: 0 }));

  const channelEntities = channels.map(c => ({ id: c.id, name: c.name, type: c.type }));

  return (
    <div className="space-y-6">
      {feedback && (
        <div className={`p-4 rounded-xl border ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {feedback.message}
        </div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-white">Bestehende Panels</h2>
        <StyledButton
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setShowCreate(true)}
          disabled={showCreate}
        >
          Neues Panel
        </StyledButton>
      </div>

      {showCreate && (
        <SettingsCard
          title="Neues Panel erstellen"
          description="Erstelle eine Nachricht mit Rollen-Zuweisungen."
        >
          <div className="space-y-6 mt-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Zielkanal</label>
                <DiscordSelect
                  entities={channelEntities}
                  value={formData.channel_id}
                  onChange={(val) => setFormData({ ...formData, channel_id: val })}
                  placeholder="Kanal auswählen..."
                  variant="channel"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Stil</label>
                <StyledSelect
                  options={[
                    { value: 'buttons', label: 'Buttons' },
                    { value: 'select', label: 'Auswahlmenü (Select)' }
                  ]}
                  value={formData.style}
                  onChange={(val: any) => setFormData({ ...formData, style: val })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Embed Titel</label>
              <StyledInput
                value={formData.embed_title}
                onChange={(e) => setFormData({ ...formData, embed_title: e.target.value })}
                placeholder="z.B. Wähle deine Rollen"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Beschreibung (Optional)</label>
              <StyledTextarea
                value={formData.embed_description}
                onChange={(e) => setFormData({ ...formData, embed_description: e.target.value })}
                placeholder="Ein erklärender Text..."
              />
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Einträge</label>
                <StyledButton variant="secondary" size="sm" onClick={addEntry} leftIcon={<Plus className="w-3 h-3" />}>
                  Hinzufügen
                </StyledButton>
              </div>
              
              {formData.entries.map((entry, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-[#2a2f45] bg-[#0a0d1a] space-y-4 relative">
                  <button onClick={() => removeEntry(idx)} className="absolute top-2 right-2 text-rose-400 hover:text-rose-300">
                    <X className="w-4 h-4" />
                  </button>
                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="space-y-1">
                      <label className="text-[0.7rem] text-[#6b7194]">Rolle</label>
                      <DiscordSelect
                        entities={roleEntities}
                        value={entry.role_id}
                        onChange={(val) => updateEntry(idx, 'role_id', val)}
                        placeholder="Rolle..."
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[0.7rem] text-[#6b7194]">Label</label>
                      <StyledInput
                        value={entry.label}
                        onChange={(e) => updateEntry(idx, 'label', e.target.value)}
                        placeholder="Anzeigename..."
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[0.7rem] text-[#6b7194]">Emoji (Optional)</label>
                      <StyledInput
                        value={entry.emoji}
                        onChange={(e) => updateEntry(idx, 'emoji', e.target.value)}
                        placeholder="😄 oder :name:id"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#2a2f45]">
              <StyledButton variant="secondary" onClick={() => setShowCreate(false)}>Abbrechen</StyledButton>
              <StyledButton variant="primary" onClick={handleCreate} loading={creating} leftIcon={<Send className="w-4 h-4" />}>
                Veröffentlichen
              </StyledButton>
            </div>
          </div>
        </SettingsCard>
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
        confirmVariant="danger"
        loading={deleting}
      />
    </div>
  );
};
