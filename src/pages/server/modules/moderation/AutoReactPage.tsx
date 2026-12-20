import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, SmilePlus, Plus, Trash2, CheckCircle2, Hash } from 'lucide-react';
import { autoReactApi, type AutoReactRule } from '@/services/autoreact-api';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { useChannelResources } from '@/hooks/useChannelResources';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleEmptyState } from '@/components/module-ui/states';
import { ModuleChannelSelect } from '@/components/module-ui/ModuleChannelSelect';
import { ModuleTextInput } from '@/components/module-ui/controls';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import { StyledButton } from '@/components/ui/StyledButton';

const AutoReactPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [rules, setRules] = useState<AutoReactRule[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Add/Edit
  const [addOpen, setAddOpen] = useState(false);
  const [addChannelId, setAddChannelId] = useState('');
  const [addEmoji, setAddEmoji] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { textChannelResources } = useChannelResources(channels, categories);

  const loadRules = async () => {
    if (!guildId) return;
    try {
      setLoading(true);
      const [rulesData, channelsData, catsData] = await Promise.all([
        autoReactApi.getRules(guildId),
        serversApi.getChannels(guildId),
        serversApi.getCategories(guildId),
      ]);
      setRules(rulesData.rules || []);
      setChannels(channelsData.channels);
      setCategories(catsData.categories);
      setError(null);
    } catch {
      setError('AutoReact-Regeln konnten nicht geladen werden.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadRules(); }, [guildId]);

  const getChannelName = (id: string) => channels.find(c => c.id === id)?.name || id;

  const handleAdd = async () => {
    if (!guildId || !addChannelId || !addEmoji.trim()) return;
    try {
      setSaving(true);
      setFeedback(null);
      await autoReactApi.upsertRule(guildId, { channel_id: addChannelId, emoji: addEmoji.trim() });
      setAddOpen(false);
      setAddChannelId('');
      setAddEmoji('');
      await loadRules();
      setFeedback({ type: 'success', message: 'AutoReact-Regel gespeichert.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Fehler beim Speichern.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!guildId || !deleteTarget) return;
    try {
      setDeleting(true);
      await autoReactApi.deleteRule(guildId, deleteTarget);
      setDeleteTarget(null);
      await loadRules();
      setFeedback({ type: 'success', message: 'Regel gelöscht.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Fehler beim Löschen.' });
    } finally {
      setDeleting(false);
    }
  };

  const openEdit = (rule: AutoReactRule) => {
    setAddChannelId(rule.channel_id);
    setAddEmoji(rule.emoji);
    setAddOpen(true);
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
        <StyledButton variant="ghost" size="sm" onClick={loadRules}>Erneut versuchen</StyledButton>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="AutoReact"
        description="Konfiguriere automatische Emoji-Reaktionen auf Nachrichten in bestimmten Kanälen."
        backTo={`/servers/${guildId}/modules/moderation`}
        backLabel="Moderation"
        actions={
          <StyledButton variant="primary" size="sm" onClick={() => { setAddChannelId(''); setAddEmoji(''); setAddOpen(true); }} className="gap-1.5">
            <Plus className="w-4 h-4" /> Neue Regel
          </StyledButton>
        }
      />

      {feedback && (
        <div className={`flex items-center gap-3 p-4 rounded-xl border ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {feedback.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
          <span className="text-sm font-medium">{feedback.message}</span>
        </div>
      )}

      {rules.length === 0 ? (
        <ModuleEmptyState
          icon={<SmilePlus className="w-10 h-10" />}
          title="Keine AutoReact-Regeln"
          description="Erstelle eine Regel, damit der Bot automatisch mit Emojis auf Nachrichten in bestimmten Kanälen reagiert."
          action={
            <StyledButton variant="primary" size="sm" onClick={() => { setAddChannelId(''); setAddEmoji(''); setAddOpen(true); }} className="gap-1.5">
              <Plus className="w-4 h-4" /> Erste Regel erstellen
            </StyledButton>
          }
        />
      ) : (
        <div className="space-y-3">
          {rules.map(rule => (
            <SettingsCard key={rule.channel_id} size="sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#4b46c8]/15 flex items-center justify-center shrink-0">
                    <Hash className="w-4 h-4 text-[#7de3ff]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#c1c7de] truncate">#{getChannelName(rule.channel_id)}</p>
                    <p className="text-xs text-[#8a90ad] mt-0.5">Reagiert mit: <span className="text-base">{rule.emoji}</span></p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(rule)}
                    className="p-1.5 rounded-lg text-[#8a90ad] hover:text-[#7de3ff] hover:bg-[#1d2238] transition-colors"
                    title="Bearbeiten"
                  >
                    <SmilePlus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(rule.channel_id)}
                    className="p-1.5 rounded-lg text-[#8a90ad] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Löschen"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </SettingsCard>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => !saving && setAddOpen(false)} />
          <div className="relative z-10 w-[92%] max-w-md rounded-2xl border border-[#2a2f45] bg-[#131625] shadow-xl p-5">
            <h3 className="text-white font-semibold text-lg mb-4">AutoReact-Regel</h3>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Kanal</label>
                <ModuleChannelSelect
                  items={textChannelResources}
                  value={addChannelId}
                  onChange={setAddChannelId}
                  placeholder="Textkanal auswählen…"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Emoji</label>
                <ModuleTextInput
                  value={addEmoji}
                  onChange={e => setAddEmoji(e.target.value)}
                  placeholder="👋 oder Custom-Emoji"
                />
                <p className="text-[0.75rem] text-[#737b98]">Unicode-Emoji oder Custom-Emoji-Name eingeben.</p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-3">
              <StyledButton variant="ghost" size="sm" onClick={() => setAddOpen(false)} disabled={saving}>
                Abbrechen
              </StyledButton>
              <StyledButton
                variant="primary"
                size="sm"
                onClick={handleAdd}
                loading={saving}
                disabled={!addChannelId || !addEmoji.trim()}
              >
                Speichern
              </StyledButton>
            </div>
          </div>
        </div>
      )}

      <AstraConfirmDialog
        open={!!deleteTarget}
        title="AutoReact-Regel löschen"
        description="Möchtest du diese AutoReact-Regel wirklich entfernen?"
        confirmLabel="Löschen"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default AutoReactPage;
