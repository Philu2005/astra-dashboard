import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, Tag, Plus, Pencil, Trash2, Search, CheckCircle2 } from 'lucide-react';
import { tagsApi, type Tag as TagType } from '@/services/tags-api';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { ModulePageLayout } from '@/components/module-ui/ModulePageLayout';
import { ModulePageHeader } from '@/components/module-ui/ModulePageHeader';
import { ModuleEmptyState } from '@/components/module-ui/states';
import { ModuleTextInput, ModuleTextarea } from '@/components/module-ui/controls';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import { StyledButton } from '@/components/ui/StyledButton';

const TagsPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [tags, setTags] = useState<TagType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [search, setSearch] = useState('');

  // Editor state
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editOriginalName, setEditOriginalName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadTags = async () => {
    if (!guildId) return;
    try {
      setLoading(true);
      const data = await tagsApi.getTags(guildId);
      setTags(data.tags || []);
      setError(null);
    } catch {
      setError('Tags konnten nicht geladen werden.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTags(); }, [guildId]);

  const filtered = useMemo(() => {
    if (!search.trim()) return tags;
    const q = search.toLowerCase();
    return tags.filter(t => t.name.toLowerCase().includes(q) || t.content.toLowerCase().includes(q));
  }, [tags, search]);

  const openCreate = () => {
    setEditOriginalName(null);
    setEditName('');
    setEditContent('');
    setEditOpen(true);
  };

  const openEdit = (tag: TagType) => {
    setEditOriginalName(tag.name);
    setEditName(tag.name);
    setEditContent(tag.content);
    setEditOpen(true);
  };

  const handleSave = async () => {
    if (!guildId || !editName.trim() || !editContent.trim()) return;
    try {
      setSaving(true);
      setFeedback(null);
      await tagsApi.upsertTag(guildId, { name: editName.trim(), content: editContent.trim() });
      setEditOpen(false);
      await loadTags();
      setFeedback({ type: 'success', message: editOriginalName ? 'Tag aktualisiert.' : 'Tag erstellt.' });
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
      await tagsApi.deleteTag(guildId, deleteTarget);
      setDeleteTarget(null);
      await loadTags();
      setFeedback({ type: 'success', message: 'Tag gelöscht.' });
    } catch (err: unknown) {
      setFeedback({ type: 'error', message: err instanceof Error ? err.message : 'Fehler beim Löschen.' });
    } finally {
      setDeleting(false);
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
        <StyledButton variant="ghost" size="sm" onClick={loadTags}>Erneut versuchen</StyledButton>
      </div>
    );
  }

  return (
    <ModulePageLayout width="wide">
      <ModulePageHeader
        heading="Tags / Custom Commands"
        description="Erstelle und verwalte benutzerdefinierte Textantworten für deinen Server."
        actions={
          <StyledButton variant="primary" size="sm" onClick={openCreate} className="gap-1.5">
            <Plus className="w-4 h-4" /> Neuer Tag
          </StyledButton>
        }
      />

      {feedback && (
        <div className={`flex items-center gap-3 p-4 rounded-xl border ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {feedback.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
          <span className="text-sm font-medium">{feedback.message}</span>
        </div>
      )}

      {tags.length > 0 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7f86a8]" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Tags durchsuchen…"
            className="w-full h-10 rounded-lg border border-[#2a2f45] bg-[#0f1220] pl-10 pr-3 text-sm text-white placeholder:text-[#7f86a8] focus:outline-none focus:border-[#4b46c8]/40 transition-colors"
          />
        </div>
      )}

      {tags.length === 0 ? (
        <ModuleEmptyState
          icon={<Tag className="w-10 h-10" />}
          title="Keine Tags vorhanden"
          description="Erstelle deinen ersten Tag, um benutzerdefinierte Textantworten zu nutzen."
          action={
            <StyledButton variant="primary" size="sm" onClick={openCreate} className="gap-1.5">
              <Plus className="w-4 h-4" /> Ersten Tag erstellen
            </StyledButton>
          }
        />
      ) : filtered.length === 0 ? (
        <ModuleEmptyState
          title="Keine Treffer"
          description="Kein Tag entspricht deiner Suche."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map(tag => (
            <SettingsCard key={tag.name} size="sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5 text-[#7de3ff] shrink-0" />
                    <span className="text-sm font-semibold text-white truncate">{tag.name}</span>
                  </div>
                  <p className="text-xs text-[#8a90ad] mt-1.5 line-clamp-3 leading-relaxed">{tag.content}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(tag)}
                    className="p-1.5 rounded-lg text-[#8a90ad] hover:text-[#7de3ff] hover:bg-[#1d2238] transition-colors"
                    title="Bearbeiten"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(tag.name)}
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

      {/* Edit/Create Dialog */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => !saving && setEditOpen(false)} />
          <div className="relative z-10 w-[92%] max-w-lg rounded-2xl border border-[#2a2f45] bg-[#131625] shadow-xl p-5">
            <h3 className="text-white font-semibold text-lg mb-4">
              {editOriginalName ? 'Tag bearbeiten' : 'Neuer Tag'}
            </h3>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Name</label>
                <ModuleTextInput
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  placeholder="z.B. regeln"
                  disabled={saving || !!editOriginalName}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#8a90ad] uppercase tracking-wider">Inhalt</label>
                <ModuleTextarea
                  value={editContent}
                  onChange={e => setEditContent(e.target.value)}
                  placeholder="Antworttext eingeben…"
                  disabled={saving}
                  rows={5}
                />
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-3">
              <StyledButton variant="ghost" size="sm" onClick={() => setEditOpen(false)} disabled={saving}>
                Abbrechen
              </StyledButton>
              <StyledButton
                variant="primary"
                size="sm"
                onClick={handleSave}
                loading={saving}
                disabled={!editName.trim() || !editContent.trim()}
              >
                {editOriginalName ? 'Aktualisieren' : 'Erstellen'}
              </StyledButton>
            </div>
          </div>
        </div>
      )}

      <AstraConfirmDialog
        open={!!deleteTarget}
        title="Tag löschen"
        description={`Möchtest du den Tag „${deleteTarget}" wirklich löschen?`}
        confirmLabel="Löschen"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </ModulePageLayout>
  );
};

export default TagsPage;
