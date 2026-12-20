
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  FileText,
  Hash,
  ListChecks,
  Pencil,
  Plus,
  Search,
  Tag,
  Tags,
  Trash2,
  X,
} from 'lucide-react';

import { tagsApi, type Tag as TagType } from '@/services/tags-api';
import { ModuleSettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import {
  ModuleEmptyState,
  ModuleErrorState,
  ModuleLoadingState,
} from '@/components/module-ui/states';
import {
  ModuleTextInput,
  ModuleTextarea,
} from '@/components/module-ui/controls';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import { StyledButton } from '@/components/ui/StyledButton';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  accent?: 'purple' | 'cyan' | 'green';
}

const StatCard: React.FC<StatCardProps> = ({
                                             label,
                                             value,
                                             description,
                                             icon,
                                             accent = 'purple',
                                           }) => {
  const accentClasses = {
    purple:
        'border-astra-purple/20 bg-astra-purple/10 text-astra-purple',
    cyan:
        'border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan',
    green:
        'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
  };

  return (
      <div className="relative min-w-0 overflow-hidden rounded-2xl border border-[#2d3246] bg-[#141728] p-4 sm:p-5 shadow-sm transition-colors duration-200 hover:border-astra-purple/40">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.75rem] font-semibold uppercase tracking-wider text-[#8b8fad]">
              {label}
            </p>

            <p className="mt-2 truncate text-xl font-bold leading-tight text-white sm:text-2xl">
              {value}
            </p>

            <p className="mt-1.5 text-xs leading-relaxed text-[#8b8fad]">
              {description}
            </p>
          </div>

          <div
              className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
                  accentClasses[accent],
              )}
          >
            {icon}
          </div>
        </div>
      </div>
  );
};

const TagsPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const navigate = useNavigate();

  const requestId = useRef(0);

  const [tags, setTags] = useState<TagType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [search, setSearch] = useState('');

  // Editor
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editOriginalName, setEditOriginalName] = useState<string | null>(
      null,
  );
  const [saving, setSaving] = useState(false);

  // Delete
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  /**
   * Lädt immer die aktuelle Tag-Konfiguration des ausgewählten Servers.
   * Der Request-Zähler verhindert, dass verspätete Antworten eines
   * vorherigen Servers den aktuellen Zustand überschreiben.
   */
  const loadTags = useCallback(
      async (showLoading = true): Promise<boolean> => {
        const currentRequest = ++requestId.current;

        if (!guildId) {
          setError('Es konnte kein Server ausgewählt werden.');
          setLoading(false);
          return false;
        }

        if (showLoading) {
          setLoading(true);
          setTags([]);
        }

        setError(null);

        try {
          const response = await tagsApi.getTags(guildId);

          if (currentRequest !== requestId.current) {
            return false;
          }

          setTags(response.tags || []);
          setError(null);

          return true;
        } catch (err: unknown) {
          if (currentRequest !== requestId.current) {
            return false;
          }

          setError(
              err instanceof Error
                  ? err.message
                  : 'Tags konnten nicht geladen werden.',
          );

          return false;
        } finally {
          if (currentRequest === requestId.current) {
            setLoading(false);
          }
        }
      },
      [guildId],
  );

  useEffect(() => {
    setSearch('');
    setFeedback(null);
    setEditOpen(false);
    setDeleteTarget(null);

    void loadTags();

    return () => {
      requestId.current += 1;
    };
  }, [loadTags]);

  const filteredTags = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return tags;

    return tags.filter(
        (tag) =>
            tag.name.toLowerCase().includes(query) ||
            tag.content.toLowerCase().includes(query),
    );
  }, [tags, search]);

  const openCreate = () => {
    setEditOriginalName(null);
    setEditName('');
    setEditContent('');
    setEditOpen(true);
    setFeedback(null);
  };

  const openEdit = (tag: TagType) => {
    setEditOriginalName(tag.name);
    setEditName(tag.name);
    setEditContent(tag.content);
    setEditOpen(true);
    setFeedback(null);
  };

  const closeEditor = () => {
    if (saving) return;

    setEditOpen(false);
    setEditName('');
    setEditContent('');
    setEditOriginalName(null);
  };

  const handleSave = async () => {
    if (
        !guildId ||
        !editName.trim() ||
        !editContent.trim() ||
        saving
    ) {
      return;
    }

    try {
      setSaving(true);
      setFeedback(null);

      await tagsApi.upsertTag(guildId, {
        name: editName.trim(),
        content: editContent.trim(),
      });

      setEditOpen(false);
      setEditName('');
      setEditContent('');
      setEditOriginalName(null);

      const refreshed = await loadTags(false);

      setFeedback({
        type: refreshed ? 'success' : 'error',
        message: refreshed
            ? editOriginalName
                ? 'Der Tag wurde erfolgreich aktualisiert.'
                : 'Der neue Tag wurde erfolgreich erstellt.'
            : 'Der Tag wurde gespeichert, aber die aktualisierte Liste konnte nicht geladen werden.',
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message:
            err instanceof Error
                ? err.message
                : 'Beim Speichern des Tags ist ein Fehler aufgetreten.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!guildId || !deleteTarget || deleting) return;

    try {
      setDeleting(true);
      setDeleteError(null);
      setFeedback(null);

      await tagsApi.deleteTag(guildId, deleteTarget);

      setDeleteTarget(null);

      const refreshed = await loadTags(false);

      setFeedback({
        type: refreshed ? 'success' : 'error',
        message: refreshed
            ? 'Der Tag wurde erfolgreich gelöscht.'
            : 'Der Tag wurde gelöscht, aber die aktualisierte Liste konnte nicht geladen werden.',
      });
    } catch (err: unknown) {
      const message =
          err instanceof Error
              ? err.message
              : 'Beim Löschen des Tags ist ein Fehler aufgetreten.';

      setDeleteError(message);
    } finally {
      setDeleting(false);
    }
  };

  const total = tags.length;
  const visible = filteredTags.length;

  return (
      <div className="space-y-4 pb-8">
        <SettingsPageHeader
            heading="Tags verwalten"
            description="Erstelle, bearbeite und verwalte die benutzerdefinierten Textantworten deines Servers."
            backTo={`/servers/${guildId}/modules/tags`}
            backLabel="Zur Übersicht"
            actions={
              <StyledButton
                  variant="primary"
                  size="sm"
                  leftIcon={<Plus />}
                  onClick={openCreate}
              >
                Neuer Tag
              </StyledButton>
            }
        />

        {loading ? (
            <ModuleLoadingState lines={6} />
        ) : (
            <div className="space-y-4">
              {/* Statistics */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                    label="Tags insgesamt"
                    value={total}
                    description="Gespeicherte Tags auf diesem Server."
                    icon={<Tags className="h-5 w-5" />}
                    accent="purple"
                />

                <StatCard
                    label="Suchergebnisse"
                    value={visible}
                    description={
                      search.trim()
                          ? 'Passende Einträge für deine Suche.'
                          : 'Alle vorhandenen Tags werden angezeigt.'
                    }
                    icon={<Search className="h-5 w-5" />}
                    accent="cyan"
                />

                <StatCard
                    label="Verwaltungsstatus"
                    value={error ? 'Prüfen' : 'Bereit'}
                    description={
                      error
                          ? 'Die aktuellen Daten konnten nicht vollständig geladen werden.'
                          : 'Die Tag-Verwaltung ist einsatzbereit.'
                    }
                    icon={
                      error ? (
                          <AlertCircle className="h-5 w-5" />
                      ) : (
                          <CheckCircle2 className="h-5 w-5" />
                      )
                    }
                    accent={error ? 'purple' : 'green'}
                />
              </div>

              {/* Feedback */}
              {feedback && (
                  <div
                      role="status"
                      className={cn(
                          'flex items-start gap-3 rounded-xl border p-3.5',
                          feedback.type === 'success'
                              ? 'border-emerald-500/25 bg-emerald-500/[0.07] text-emerald-300'
                              : 'border-rose-500/25 bg-rose-500/[0.07] text-rose-300',
                      )}
                  >
                    {feedback.type === 'success' ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}

                    <p className="min-w-0 flex-1 text-sm leading-relaxed">
                      {feedback.message}
                    </p>

                    <button
                        type="button"
                        onClick={() => setFeedback(null)}
                        aria-label="Meldung schließen"
                        className="shrink-0 rounded-md p-1 text-current/70 transition-colors hover:bg-white/5 hover:text-current"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
              )}

              {/* Loading error */}
              {error && (
                  <ModuleErrorState
                      message={error}
                      retry={
                        <StyledButton
                            variant="secondary"
                            size="sm"
                            onClick={() => void loadTags()}
                        >
                          Erneut versuchen
                        </StyledButton>
                      }
                  />
              )}

              {/* Search and list */}
              <ModuleSettingsCard
                  size="md"
                  header={
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan">
                          <ListChecks className="h-4 w-4" />
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[#dbe3ff]">
                            Deine Tags
                          </h3>
                          <p className="text-xs text-[#8b8fad]">
                            Alle gespeicherten Textantworten
                          </p>
                        </div>
                      </div>

                      <span className="w-fit rounded-lg border border-[#2d3246] bg-[#0f1220] px-2.5 py-1 text-xs font-medium text-[#aeb6d2]">
                  {visible} von {total}
                </span>
                    </div>
                  }
              >
                {/* Search */}
                <div className="mb-4">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#7f86a8]" />

                    <ModuleTextInput
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Tags nach Name oder Inhalt durchsuchen ..."
                        aria-label="Tags durchsuchen"
                        className="h-10 pl-10 pr-10"
                    />

                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch('')}
                            aria-label="Suche zurücksetzen"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7f86a8] transition-colors hover:text-white"
                        >
                          <X className="h-4 w-4" />
                        </button>
                    )}
                  </div>
                </div>

                {/* Tag list */}
                {tags.length === 0 ? (
                    <ModuleEmptyState
                        icon={<Tag className="h-10 w-10" />}
                        title="Noch keine Tags vorhanden"
                        description="Erstelle deinen ersten Tag, um benutzerdefinierte Textantworten zu verwenden."
                        action={
                          <StyledButton
                              variant="primary"
                              size="sm"
                              leftIcon={<Plus />}
                              onClick={openCreate}
                          >
                            Ersten Tag erstellen
                          </StyledButton>
                        }
                    />
                ) : filteredTags.length === 0 ? (
                    <ModuleEmptyState
                        icon={<Search className="h-9 w-9" />}
                        title="Keine Treffer gefunden"
                        description="Für deine Suchanfrage wurden keine passenden Tags gefunden."
                        action={
                          <StyledButton
                              variant="ghost"
                              size="sm"
                              onClick={() => setSearch('')}
                          >
                            Suche zurücksetzen
                          </StyledButton>
                        }
                    />
                ) : (
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                      {filteredTags.map((tag) => (
                          <div
                              key={tag.name}
                              className="group relative min-w-0 overflow-hidden rounded-xl border border-[#2d3246] bg-[#101321]/80 p-4 transition-colors duration-200 hover:border-astra-purple/40 hover:bg-[#141728]"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex min-w-0 items-start gap-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-astra-cyan/15 bg-astra-cyan/10 text-astra-cyan">
                                  <Hash className="h-4 w-4" />
                                </div>

                                <div className="min-w-0">
                                  <h4 className="break-all text-sm font-semibold text-white">
                                    {tag.name}
                                  </h4>

                                  <span className="mt-1 inline-flex items-center gap-1 text-[0.68rem] font-medium text-[#7f86a8]">
                            <FileText className="h-3 w-3" />
                            Textantwort
                          </span>
                                </div>
                              </div>

                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => openEdit(tag)}
                                    title="Tag bearbeiten"
                                    aria-label={`Tag ${tag.name} bearbeiten`}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#8b8fad] transition-colors hover:border-astra-cyan/20 hover:bg-astra-cyan/10 hover:text-astra-cyan"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                      setDeleteError(null);
                                      setDeleteTarget(tag.name);
                                    }}
                                    title="Tag löschen"
                                    aria-label={`Tag ${tag.name} löschen`}
                                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#8b8fad] transition-colors hover:border-rose-500/20 hover:bg-rose-500/10 hover:text-rose-400"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>

                            <div className="mt-3 rounded-lg border border-[#252a3d] bg-[#0b0e19]/70 p-3">
                              <p className="line-clamp-4 break-words whitespace-pre-wrap text-xs leading-relaxed text-[#9ca2be]">
                                {tag.content}
                              </p>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#252a3d] pt-3">
                      <span className="text-[0.68rem] text-[#737b9c]">
                        Gespeicherter Tag
                      </span>

                              <button
                                  type="button"
                                  onClick={() => openEdit(tag)}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-astra-cyan transition-colors hover:text-white"
                              >
                                Bearbeiten
                                <Pencil className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                      ))}
                    </div>
                )}
              </ModuleSettingsCard>
            </div>
        )}

        {/* Create / Edit Dialog */}
        {editOpen && (
            <div
                className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) {
                    closeEditor();
                  }
                }}
            >
              <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="tag-editor-title"
                  className="relative my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-[#343a53] bg-[#131625] shadow-2xl"
              >
                {/* Dialog header */}
                <div className="relative overflow-hidden border-b border-[#2d3246] px-5 py-4 sm:px-6">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_100%_0%,rgba(75,70,200,0.12),transparent_55%)]" />

                  <div className="relative flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-astra-purple/25 bg-astra-purple/10 text-astra-purple">
                        {editOriginalName ? (
                            <Pencil className="h-5 w-5" />
                        ) : (
                            <Plus className="h-5 w-5" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3
                            id="tag-editor-title"
                            className="text-base font-semibold text-white"
                        >
                          {editOriginalName ? 'Tag bearbeiten' : 'Neuen Tag erstellen'}
                        </h3>

                        <p className="mt-0.5 text-xs text-[#8b8fad]">
                          {editOriginalName
                              ? 'Passe den Inhalt deiner Textantwort an.'
                              : 'Lege eine neue benutzerdefinierte Textantwort an.'}
                        </p>
                      </div>
                    </div>

                    <button
                        type="button"
                        onClick={closeEditor}
                        disabled={saving}
                        aria-label="Dialog schließen"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2d3246] text-[#8b8fad] transition-colors hover:bg-white/5 hover:text-white disabled:opacity-50"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Dialog content */}
                <div className="space-y-5 p-5 sm:p-6">
                  <div className="space-y-2">
                    <label
                        htmlFor="tag-name"
                        className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#aeb6d2]"
                    >
                      <Hash className="h-3.5 w-3.5 text-astra-cyan" />
                      Tag-Name
                    </label>

                    <ModuleTextInput
                        id="tag-name"
                        value={editName}
                        onChange={(event) => setEditName(event.target.value)}
                        placeholder="z. B. regeln"
                        disabled={saving || !!editOriginalName}
                        autoFocus
                    />

                    {editOriginalName && (
                        <p className="text-[0.72rem] leading-relaxed text-[#7f86a8]">
                          Der Name eines bestehenden Tags kann hier nicht geändert werden.
                        </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                          htmlFor="tag-content"
                          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#aeb6d2]"
                      >
                        <FileText className="h-3.5 w-3.5 text-astra-cyan" />
                        Antwortinhalt
                      </label>

                      <span className="text-[0.7rem] tabular-nums text-[#737b9c]">
                    {editContent.length} Zeichen
                  </span>
                    </div>

                    <ModuleTextarea
                        id="tag-content"
                        value={editContent}
                        onChange={(event) => setEditContent(event.target.value)}
                        placeholder="Gib hier den Antworttext ein ..."
                        disabled={saving}
                        rows={6}
                        className="resize-y"
                    />

                    <p className="text-[0.72rem] leading-relaxed text-[#7f86a8]">
                      Dieser Inhalt wird verwendet, wenn der Tag auf deinem Server aufgerufen wird.
                    </p>
                  </div>

                  {/* Preview */}
                  <div className="rounded-xl border border-[#2d3246] bg-[#0e1120] p-3.5">
                    <div className="mb-2 flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-astra-cyan" />
                      <span className="text-[0.7rem] font-semibold uppercase tracking-wider text-[#8b8fad]">
                    Vorschau
                  </span>
                    </div>

                    <p className="break-all text-xs font-semibold text-white">
                      {editName.trim() || 'Tag-Name'}
                    </p>

                    <p className="mt-1.5 break-words whitespace-pre-wrap text-xs leading-relaxed text-[#9ca2be]">
                      {editContent.trim() || 'Dein Antwortinhalt wird hier angezeigt.'}
                    </p>
                  </div>
                </div>

                {/* Dialog footer */}
                <div className="flex flex-col-reverse gap-2 border-t border-[#2d3246] bg-[#101321]/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
                  <StyledButton
                      variant="secondary"
                      size="lg"
                      onClick={closeEditor}
                      disabled={saving}
                      leftIcon={<X />}
                  >
                    Abbrechen
                  </StyledButton>

                  <StyledButton
                      variant="primary"
                      size="lg"
                      onClick={() => void handleSave()}
                      loading={saving}
                      disabled={!editName.trim() || !editContent.trim()}
                      leftIcon={!saving ? <Check /> : undefined}
                  >
                    {editOriginalName ? 'Änderungen speichern' : 'Tag erstellen'}
                  </StyledButton>
                </div>
              </div>
            </div>
        )}

        {/* Delete confirmation */}
        <AstraConfirmDialog
            open={!!deleteTarget}
            title="Tag löschen"
            description={
              deleteTarget
                  ? `Möchtest du den Tag „${deleteTarget}" wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`
                  : ''
            }
            confirmLabel="Tag löschen"
            cancelLabel="Abbrechen"
            loading={deleting}
            error={deleteError}
            onConfirm={() => void handleDelete()}
            onCancel={() => {
              if (deleting) return;

              setDeleteTarget(null);
              setDeleteError(null);
            }}
        />
      </div>
  );
};

export default TagsPage;
