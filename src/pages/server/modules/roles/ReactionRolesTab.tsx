import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Hash,
  LayoutPanelTop,
  List,
  Loader2,
  Plus,
  RefreshCw,
  Send,
  Share2,
  Trash2,
  Users,
  X,
} from 'lucide-react';

import { rolesApi, type ReactionRolePanel } from '@/services/roles-api';
import {
  serversApi,
  type GuildRole,
  type GuildChannel,
  type ServerEmoji,
} from '@/services/servers-api';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledInput } from '@/components/ui/StyledInput';
import { StyledTextarea } from '@/components/ui/StyledTextarea';
import DiscordSelect from '@/components/ui/DiscordSelect';
import AstraConfirmDialog from '@/components/ui/AstraConfirmDialog';
import { StyledSelect } from '@/components/ui/StyledSelect';
import { EmojiPicker } from '@/components/ui/EmojiPicker';
import ReactionRolesEmbedPreview from '@/components/roles/ReactionRolesEmbedPreview';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { uploadsApi } from '@/services/uploads-api';
import { cn } from '@/lib/utils';

interface ReactionRolesTabProps {
  guildId: string;
  userId: string;
}

interface ReactionRoleEntryForm {
  role_id: string;
  label: string;
  emoji: string;
}

interface ReactionRoleForm {
  channel_id: string;
  style: 'buttons' | 'select';
  embed_title: string;
  embed_description: string;
  embed_color: string | number | '';
  embed_image: string;
  embed_thumbnail: string;
  entries: ReactionRoleEntryForm[];
}

const createInitialForm = (): ReactionRoleForm => ({
  channel_id: '',
  style: 'buttons',
  embed_title: '',
  embed_description: '',
  embed_color: '',
  embed_image: '',
  embed_thumbnail: '',
  entries: [{ role_id: '', label: '', emoji: '' }],
});

const fieldLabelClass =
    'mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#858baa]';

const panelActionClass =
    'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-transparent text-[#8990ae] transition-colors hover:border-white/10 hover:bg-white/[0.05] focus:outline-none focus:ring-2 focus:ring-[#7de3ff]/40 disabled:cursor-not-allowed disabled:opacity-40';

export const ReactionRolesTab: React.FC<ReactionRolesTabProps> = ({ guildId, userId }) => {
  const [panels, setPanels] = useState<ReactionRolePanel[]>([]);
  const [roles, setRoles] = useState<GuildRole[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [serverEmojis, setServerEmojis] = useState<ServerEmoji[]>([]);

  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [deletePanel, setDeletePanel] = useState<ReactionRolePanel | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [creating, setCreating] = useState(false);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [republishingId, setRepublishingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [formData, setFormData] = useState<ReactionRoleForm>(createInitialForm);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setLoading(true);

      const [panelsRes, rolesRes, channelsRes, categoriesRes, emojisRes] =
          await Promise.allSettled([
            rolesApi.getReactionRoles(guildId, userId),
            serversApi.getRoles(guildId),
            serversApi.getChannels(guildId),
            serversApi.getCategories(guildId),
            serversApi.getServerEmojis(guildId),
          ]);

      if (!active) return;

      if (panelsRes.status === 'fulfilled') {
        setPanels(panelsRes.value.panels || []);
      } else {
        console.warn('Reaction-Role-Panels konnten nicht geladen werden:', panelsRes.reason);
        setPanels([]);
      }

      if (rolesRes.status === 'fulfilled') setRoles(rolesRes.value.roles || []);
      else console.warn('Serverrollen konnten nicht geladen werden:', rolesRes.reason);

      if (channelsRes.status === 'fulfilled') setChannels(channelsRes.value.channels || []);
      else console.warn('Serverkanäle konnten nicht geladen werden:', channelsRes.reason);

      if (categoriesRes.status === 'fulfilled') setCategories(categoriesRes.value.categories || []);
      else console.warn('Serverkategorien konnten nicht geladen werden:', categoriesRes.reason);

      if (emojisRes.status === 'fulfilled') setServerEmojis(emojisRes.value.server_emojis || []);
      else console.warn('Server-Emojis konnten nicht geladen werden:', emojisRes.reason);

      setLoading(false);
    };

    loadData().catch((error) => {
      console.error('Fehler beim Laden der Reaction-Role-Daten:', error);
      if (active) {
        setFeedback({ type: 'error', message: 'Die Reaction-Role-Daten konnten nicht vollständig geladen werden.' });
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [guildId, userId]);

  const roleEntities = useMemo(
      () =>
          roles
              .filter((role) => role.name !== '@everyone')
              .map((role) => ({
                id: role.id,
                name: role.name,
                type: 0,
                color: role.color,
              })),
      [roles],
  );

  const categoryMap = useMemo(
      () => new Map(categories.map((category) => [category.id, category])),
      [categories],
  );

  const channelEntities = useMemo(() => {
    const textChannels = channels
        .filter((channel) => channel.type === 0 || channel.type === 5)
        .map((channel) => {
          const category = channel.parent_id ? categoryMap.get(channel.parent_id) : undefined;

          return {
            id: channel.id,
            name: channel.name || channel.id,
            type: channel.type,
            parent_id: channel.parent_id ?? null,
            parent_name: category
                ? category.name
                : channel.parent_id
                    ? `Kategorie ${channel.parent_id}`
                    : null,
            position: channel.position,
            categoryPosition: category ? category.position : 1_000_000,
          };
        });

    const categoryPlaceholders = categories.map((category) => ({
      id: `cat-${category.id}`,
      name: category.name,
      type: 4,
      parent_id: category.id,
      parent_name: category.name,
      position: -1,
      categoryPosition: category.position,
      isCategoryOnly: true,
    }));

    return [...textChannels, ...categoryPlaceholders];
  }, [channels, categories, categoryMap]);

  const channelNameById = useMemo(
      () => new Map(channels.map((channel) => [channel.id, channel.name || channel.id])),
      [channels],
  );

  const totalRoleEntries = useMemo(
      () =>
          panels.reduce((total, panel) => {
            const entries = (panel as any).entries;
            return total + (Array.isArray(entries) ? entries.length : 0);
          }, 0),
      [panels],
  );

  const updateForm = <K extends keyof ReactionRoleForm>(key: K, value: ReactionRoleForm[K]) => {
    setFormData((current) => ({ ...current, [key]: value }));
  };

  const updateEntry = (index: number, field: keyof ReactionRoleEntryForm, value: string) => {
    setFormData((current) => ({
      ...current,
      entries: current.entries.map((entry, entryIndex) =>
          entryIndex === index ? { ...entry, [field]: value } : entry,
      ),
    }));
  };

  const addEntry = () => {
    setFormData((current) => ({
      ...current,
      entries: [...current.entries, { role_id: '', label: '', emoji: '' }],
    }));
  };

  const removeEntry = (index: number) => {
    setFormData((current) => ({
      ...current,
      entries: current.entries.filter((_, entryIndex) => entryIndex !== index),
    }));
  };

  const handleCreate = async () => {
    const hasInvalidEntry = formData.entries.some((entry) => !entry.role_id || !entry.label.trim());

    if (!formData.channel_id || !formData.embed_title.trim() || formData.entries.length === 0 || hasInvalidEntry) {
      setFeedback({
        type: 'error',
        message: 'Bitte wähle einen Zielkanal, gib einen Titel an und vervollständige alle Rollen-Einträge.',
      });
      return;
    }

    try {
      setCreating(true);
      setFeedback(null);

      const payload: any = {
        channel_id: formData.channel_id,
        style: formData.style,
        embed_title: formData.embed_title.trim(),
        embed_description: formData.embed_description || null,
        entries: formData.entries.map((entry) => ({
          role_id: entry.role_id,
          label: entry.label.trim(),
          emoji: entry.emoji || null,
        })),
      };

      if (formData.embed_color !== '' && formData.embed_color !== null && formData.embed_color !== undefined) {
        payload.embed_color = formData.embed_color;
      }
      if (formData.embed_image) payload.embed_image = formData.embed_image;
      if (formData.embed_thumbnail) payload.embed_thumbnail = formData.embed_thumbnail;

      await rolesApi.createReactionRole(guildId, userId, payload);
      const response = await rolesApi.getReactionRoles(guildId, userId);

      setPanels(response.panels || []);
      setShowCreate(false);
      setFormData(createInitialForm());
      setFeedback({
        type: 'success',
        message: 'Das Reaction-Role-Panel wurde erstellt und veröffentlicht.',
      });
    } catch (error) {
      console.error('Reaction-Role-Panel konnte nicht erstellt werden:', error);
      setFeedback({ type: 'error', message: 'Das Panel konnte nicht erstellt werden. Bitte versuche es erneut.' });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deletePanel) return;

    try {
      setDeleting(true);
      await rolesApi.deleteReactionRole(guildId, deletePanel.message_id, userId);
      setPanels((current) => current.filter((panel) => panel.message_id !== deletePanel.message_id));
      setDeletePanel(null);
      setFeedback({ type: 'success', message: 'Das Panel wurde erfolgreich gelöscht.' });
    } catch (error) {
      console.error('Reaction-Role-Panel konnte nicht gelöscht werden:', error);
      setFeedback({ type: 'error', message: 'Das Panel konnte nicht gelöscht werden.' });
    } finally {
      setDeleting(false);
    }
  };

  const handleRefreshPanel = async (panel: ReactionRolePanel) => {
    try {
      setRefreshingId(panel.message_id);
      await rolesApi.refreshReactionRole(guildId, panel.message_id, userId);
      setFeedback({ type: 'success', message: 'Das Panel wurde erfolgreich synchronisiert.' });
    } catch (error) {
      console.error('Reaction-Role-Panel konnte nicht synchronisiert werden:', error);
      setFeedback({ type: 'error', message: 'Die Synchronisierung ist fehlgeschlagen.' });
    } finally {
      setRefreshingId(null);
    }
  };

  const handleRepublishPanel = async (panel: ReactionRolePanel) => {
    const channelId = window.prompt('In welchen Kanal (ID) soll das Panel neu veröffentlicht werden?');
    if (!channelId?.trim()) return;

    try {
      setRepublishingId(panel.message_id);
      await rolesApi.republishReactionRole(guildId, panel.message_id, userId, channelId.trim());
      const response = await rolesApi.getReactionRoles(guildId, userId);
      setPanels(response.panels || []);
      setFeedback({ type: 'success', message: 'Das Panel wurde neu veröffentlicht.' });
    } catch (error) {
      console.error('Reaction-Role-Panel konnte nicht neu veröffentlicht werden:', error);
      setFeedback({ type: 'error', message: 'Das Panel konnte nicht neu veröffentlicht werden.' });
    } finally {
      setRepublishingId(null);
    }
  };

  const handleImageChange = async (
      kind: 'image' | 'thumbnail',
      url: string | null,
      file?: File,
  ) => {
    const field = kind === 'image' ? 'embed_image' : 'embed_thumbnail';

    if (!file) {
      updateForm(field, url || '');
      return;
    }

    try {
      const response = await uploadsApi.uploadReactionRoleImage(guildId, file, kind);
      updateForm(field, response.url);
    } catch (error) {
      console.error('Reaction-Role-Bild konnte nicht hochgeladen werden:', error);
      setFeedback({ type: 'error', message: 'Das Bild konnte nicht hochgeladen werden.' });
    }
  };

  if (loading) {
    return (
        <div className="flex min-h-[280px] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#7de3ff]" />
        </div>
    );
  }

  return (
      <div className="space-y-6 pb-8">
        <section className="relative overflow-hidden rounded-2xl border border-[#292e49] bg-gradient-to-br from-[#171a32] via-[#111428] to-[#101322] p-5 sm:p-6">
          <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-[#4b46c8]/15 blur-3xl" />
          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#7de3ff]/15 bg-[#7de3ff]/[0.06] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#9beaff]">
                <LayoutPanelTop className="h-3.5 w-3.5" />
                Rollenverwaltung
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                Reaction-Role-Panels
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#969dbb]">
                Erstelle übersichtliche Rollenmenüs, mit denen Mitglieder ihre Serverrollen direkt in Discord auswählen können.
              </p>
            </div>

            <StyledButton
                variant="primary"
                size="sm"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => {
                  setFeedback(null);
                  setShowCreate(true);
                }}
                disabled={showCreate}
                className="shrink-0"
            >
              Neues Panel erstellen
            </StyledButton>
          </div>

          <div className="relative mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.06] bg-black/10 px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-[#8e96b5]">
                <LayoutPanelTop className="h-4 w-4 text-[#7de3ff]" />
                Aktive Panels
              </div>
              <div className="mt-1.5 text-2xl font-semibold tabular-nums text-white">{panels.length}</div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-black/10 px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-[#8e96b5]">
                <Users className="h-4 w-4 text-[#a99cff]" />
                Verknüpfte Rollen
              </div>
              <div className="mt-1.5 text-2xl font-semibold tabular-nums text-white">{totalRoleEntries}</div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-black/10 px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-[#8e96b5]">
                <Hash className="h-4 w-4 text-[#8bd9b8]" />
                Verfügbare Rollen
              </div>
              <div className="mt-1.5 text-2xl font-semibold tabular-nums text-white">{roleEntities.length}</div>
            </div>
          </div>
        </section>

        {feedback && (
            <div
                role="status"
                className={cn(
                    'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm',
                    feedback.type === 'success'
                        ? 'border-emerald-500/25 bg-emerald-500/[0.07] text-emerald-300'
                        : 'border-rose-500/25 bg-rose-500/[0.07] text-rose-300',
                )}
            >
              {feedback.type === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
              <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  className="ml-auto rounded-md p-0.5 opacity-70 transition hover:opacity-100"
                  aria-label="Meldung schließen"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
        )}

        {showCreate && (
            <section className="overflow-hidden rounded-2xl border border-[#34395b] bg-[#111428]">
              <div className="flex flex-col gap-3 border-b border-[#292e49] bg-white/[0.015] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4b46c8]/20 text-[#a9a5ff]">
                      <Plus className="h-4 w-4" />
                    </div>
                    <h3 className="font-semibold text-white">Neues Panel konfigurieren</h3>
                  </div>
                  <p className="mt-1 pl-10 text-xs text-[#858baa]">
                    Richte Inhalt, Darstellung und auswählbare Rollen ein.
                  </p>
                </div>
                <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-lg px-3 text-xs font-medium text-[#9299b7] transition hover:bg-white/[0.05] hover:text-white sm:self-auto"
                >
                  <X className="h-4 w-4" />
                  Schließen
                </button>
              </div>

              <div className="grid items-start gap-5 p-4 sm:p-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <div className="min-w-0 space-y-4">
                  <SettingsCard
                      size="sm"
                      header={
                        <div>
                          <h4 className="font-medium text-[#e2e5f5]">01 · Veröffentlichung</h4>
                          <p className="mt-1 text-xs text-[#858baa]">Wo und in welcher Form soll das Panel erscheinen?</p>
                        </div>
                      }
                  >
                    <div className="mt-3 grid gap-4 md:grid-cols-2">
                      <div className="min-w-0">
                        <label className={fieldLabelClass}>
                          <Hash className="h-3.5 w-3.5" />
                          Zielkanal
                        </label>
                        <DiscordSelect
                            kind="channel"
                            items={channelEntities}
                            value={formData.channel_id}
                            onChange={(value) => updateForm('channel_id', value)}
                            placeholder="Textkanal auswählen..."
                            groupByCategory
                        />
                      </div>
                      <div className="min-w-0">
                        <label className={fieldLabelClass}>
                          <List className="h-3.5 w-3.5" />
                          Auswahltyp
                        </label>
                        <StyledSelect
                            options={[
                              { value: 'buttons', label: 'Buttons · einzelne Schaltflächen' },
                              { value: 'select', label: 'Select-Menü · Dropdown' },
                            ]}
                            value={formData.style}
                            onChange={(value: any) => updateForm('style', value)}
                        />
                      </div>
                    </div>
                  </SettingsCard>

                  <SettingsCard
                      size="sm"
                      header={
                        <div>
                          <h4 className="font-medium text-[#e2e5f5]">02 · Embed-Inhalt</h4>
                          <p className="mt-1 text-xs text-[#858baa]">Gib deinem Panel einen klaren Titel und eine hilfreiche Beschreibung.</p>
                        </div>
                      }
                  >
                    <div className="mt-3 grid gap-4 md:grid-cols-2">
                      <div className="min-w-0">
                        <label className={fieldLabelClass}>Titel <span className="text-rose-400">*</span></label>
                        <StyledInput
                            value={formData.embed_title}
                            onChange={(event) => updateForm('embed_title', event.target.value)}
                            placeholder="z. B. Wähle deine Rollen"
                            className="bg-[#0b0e1d]"
                        />
                      </div>
                      <div className="min-w-0">
                        <label className={fieldLabelClass}>Beschreibung <span className="font-normal normal-case tracking-normal text-[#626987]">(optional)</span></label>
                        <StyledTextarea
                            value={formData.embed_description}
                            onChange={(event) => updateForm('embed_description', event.target.value)}
                            placeholder="Erkläre kurz, welche Rollen ausgewählt werden können..."
                            className="min-h-[88px] bg-[#0b0e1d]"
                        />
                      </div>
                    </div>
                  </SettingsCard>

                  <SettingsCard
                      size="sm"
                      header={
                        <div>
                          <h4 className="font-medium text-[#e2e5f5]">03 · Rollenoptionen</h4>
                          <p className="mt-1 text-xs text-[#858baa]">Jeder Eintrag verknüpft eine Discord-Rolle mit einem Namen und optionalem Emoji.</p>
                        </div>
                      }
                  >
                    <div className="mt-3 space-y-3">
                      {formData.entries.map((entry, index) => (
                          <div
                              key={index}
                              className="rounded-xl border border-[#2b304b] bg-[#0c1020]/70 p-3 transition-colors hover:border-[#454b70]"
                          >
                            <div className="mb-3 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#4b46c8]/20 text-[11px] font-semibold text-[#b8b4ff]">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                                <span className="text-xs font-medium text-[#c5c9dc]">Rollenoption</span>
                              </div>
                              <button
                                  type="button"
                                  onClick={() => removeEntry(index)}
                                  disabled={formData.entries.length === 1}
                                  className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-xs text-[#7f86a4] transition hover:bg-rose-500/10 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-30"
                                  title={formData.entries.length === 1 ? 'Mindestens eine Rollenoption ist erforderlich' : 'Eintrag entfernen'}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Entfernen
                              </button>
                            </div>

                            <div className="grid gap-3 md:grid-cols-2">
                              <div className="min-w-0 md:col-span-2">
                                <label className={fieldLabelClass}>Discord-Rolle <span className="text-rose-400">*</span></label>
                                <DiscordSelect
                                    kind="role"
                                    items={roleEntities}
                                    value={entry.role_id}
                                    onChange={(value) => {
                                      const selectedRole = roles.find((role) => role.id === value);
                                      setFormData((current) => ({
                                        ...current,
                                        entries: current.entries.map((currentEntry, currentIndex) =>
                                            currentIndex === index
                                                ? {
                                                  ...currentEntry,
                                                  role_id: value,
                                                  label: currentEntry.label || selectedRole?.name || '',
                                                }
                                                : currentEntry,
                                        ),
                                      }));
                                    }}
                                    placeholder="Rolle auswählen..."
                                />
                              </div>
                              <div className="min-w-0">
                                <label className={fieldLabelClass}>Anzeigename <span className="text-rose-400">*</span></label>
                                <StyledInput
                                    value={entry.label}
                                    onChange={(event) => updateEntry(index, 'label', event.target.value)}
                                    placeholder="z. B. Ankündigungen"
                                    className="bg-[#0b0e1d]"
                                />
                              </div>
                              <div className="min-w-0">
                                <label className={fieldLabelClass}>Emoji <span className="font-normal normal-case tracking-normal text-[#626987]">(optional)</span></label>
                                <EmojiPicker
                                    guildId={guildId}
                                    value={entry.emoji}
                                    onChange={(value) => updateEntry(index, 'emoji', value)}
                                />
                              </div>
                            </div>
                          </div>
                      ))}

                      <button
                          type="button"
                          onClick={addEntry}
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#41476b] bg-white/[0.015] px-4 py-3 text-sm font-medium text-[#a8aed0] transition hover:border-[#7b75e8]/60 hover:bg-[#4b46c8]/[0.07] hover:text-white"
                      >
                        <Plus className="h-4 w-4" />
                        Weitere Rollenoption hinzufügen
                      </button>
                    </div>
                  </SettingsCard>

                  <SettingsCard
                      size="sm"
                      header={
                        <div>
                          <h4 className="font-medium text-[#e2e5f5]">04 · Design</h4>
                          <p className="mt-1 text-xs text-[#858baa]">Passe Akzentfarbe und Bilder des Discord-Embeds an.</p>
                        </div>
                      }
                  >
                    <div className="mt-3 space-y-4">
                      <ColorPicker
                          label="Embed-Farbe"
                          value={
                            typeof formData.embed_color === 'string'
                                ? formData.embed_color
                                    ? `#${formData.embed_color.replace(/^#/, '')}`
                                    : '#3498db'
                                : typeof formData.embed_color === 'number'
                                    ? `#${Number(formData.embed_color).toString(16).padStart(6, '0')}`
                                    : '#3498db'
                          }
                          onChange={(hex) => updateForm('embed_color', (hex || '').replace('#', ''))}
                      />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <ImageUpload
                            label="Embed-Bild"
                            value={formData.embed_image || null}
                            aspect="banner"
                            hint="PNG, JPG, WEBP oder GIF · max. 10 MB"
                            onChange={(url, file) => handleImageChange('image', url, file)}
                        />
                        <ImageUpload
                            label="Thumbnail"
                            value={formData.embed_thumbnail || null}
                            aspect="square"
                            maxHeight="140px"
                            hint="Quadratisches Bild"
                            onChange={(url, file) => handleImageChange('thumbnail', url, file)}
                        />
                      </div>
                    </div>
                  </SettingsCard>

                  <div className="flex flex-col-reverse gap-2 border-t border-[#292e49] pt-4 sm:flex-row sm:justify-end">
                    <StyledButton variant="secondary" size="sm" onClick={() => setShowCreate(false)}>
                      Abbrechen
                    </StyledButton>
                    <StyledButton
                        variant="primary"
                        size="sm"
                        onClick={handleCreate}
                        loading={creating}
                        disabled={creating}
                        leftIcon={<Send className="h-4 w-4" />}
                        className="px-5"
                    >
                      Panel veröffentlichen
                    </StyledButton>
                  </div>
                </div>

                <aside className="min-w-0 space-y-3 xl:sticky xl:top-5">
                  <div className="rounded-xl border border-[#292e49] bg-[#0c1020]/70 p-3">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-white">Live-Vorschau</h4>
                        <p className="mt-0.5 text-xs text-[#858baa]">So sehen Mitglieder dein Panel.</p>
                      </div>
                      <span className="rounded-md border border-[#7de3ff]/15 bg-[#7de3ff]/[0.06] px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#8ce6fa]">
                    Preview
                  </span>
                    </div>
                    <ReactionRolesEmbedPreview
                        title={formData.embed_title || 'Wähle deine Rollen'}
                        description={formData.embed_description || ''}
                        style={formData.style}
                        entries={formData.entries.map((entry) => ({
                          label: entry.label || 'Rolle',
                          emoji: entry.emoji || null,
                        }))}
                        serverEmojis={serverEmojis}
                        colorHex={formData.embed_color as any}
                        imageUrl={formData.embed_image || null}
                        thumbnailUrl={formData.embed_thumbnail || null}
                    />
                  </div>

                  <div className="flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-3.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <p className="text-xs leading-5 text-amber-100/70">
                      Achte darauf, dass die Bot-Rolle in der Discord-Rollenhierarchie über allen Rollen liegt, die Mitglieder auswählen können.
                    </p>
                  </div>
                </aside>
              </div>
            </section>
        )}

        <section className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-white">Deine Panels</h3>
                <span className="rounded-md border border-[#34395b] bg-[#171a31] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#aeb4d1]">
                {panels.length}
              </span>
              </div>
              <p className="mt-1 text-xs text-[#858baa]">
                Verwalte veröffentlichte Rollenmenüs und deren Discord-Nachrichten.
              </p>
            </div>
            {!showCreate && panels.length > 0 && (
                <button
                    type="button"
                    onClick={() => {
                      setFeedback(null);
                      setShowCreate(true);
                    }}
                    className="inline-flex items-center gap-2 self-start rounded-lg px-3 py-2 text-xs font-semibold text-[#a9a5ff] transition hover:bg-[#4b46c8]/10 hover:text-white sm:self-auto"
                >
                  <Plus className="h-4 w-4" />
                  Panel hinzufügen
                </button>
            )}
          </div>

          {panels.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#34395b] bg-[#111428]/60 px-5 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#4b46c8]/25 bg-[#4b46c8]/10">
                  <LayoutPanelTop className="h-7 w-7 text-[#9d98ff]" />
                </div>
                <h4 className="mt-4 text-sm font-semibold text-white">Noch keine Reaction-Role-Panels</h4>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-[#858baa]">
                  Erstelle dein erstes Panel, damit Mitglieder ihre Rollen selbstständig über Buttons oder ein Auswahlmenü erhalten können.
                </p>
                {!showCreate && (
                    <div className="mt-5">
                      <StyledButton
                          variant="primary"
                          size="sm"
                          leftIcon={<Plus className="h-4 w-4" />}
                          onClick={() => setShowCreate(true)}
                      >
                        Erstes Panel erstellen
                      </StyledButton>
                    </div>
                )}
              </div>
          ) : (
              <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
                {panels.map((panel) => {
                  const entryCount = Array.isArray((panel as any).entries) ? (panel as any).entries.length : 0;
                  const channelName = channelNameById.get(panel.channel_id) || panel.channel_id;

                  return (
                      <article
                          key={panel.message_id}
                          className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#292e49] bg-[#111428] transition duration-200 hover:-translate-y-0.5 hover:border-[#5550a8]/60 hover:bg-[#13172e]"
                      >
                        <div className="flex items-start gap-3 p-4">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#4b46c8]/25 bg-[#4b46c8]/10">
                            <LayoutPanelTop className="h-5 w-5 text-[#9e9aff]" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="truncate text-sm font-semibold text-white">
                              {panel.embed_title || 'Unbenanntes Panel'}
                            </h4>
                            <div className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-[#858baa]">
                              <Hash className="h-3 w-3 shrink-0" />
                              <span className="truncate">{channelName}</span>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-md border border-emerald-500/20 bg-emerald-500/[0.07] px-2 py-1 text-[10px] font-semibold text-emerald-300">
                      Veröffentlicht
                    </span>
                        </div>

                        {panel.embed_description ? (
                            <p className="mx-4 line-clamp-2 min-h-9 text-xs leading-5 text-[#969dbb]">
                              {panel.embed_description}
                            </p>
                        ) : (
                            <p className="mx-4 min-h-9 text-xs italic text-[#626987]">Keine Beschreibung hinterlegt.</p>
                        )}

                        <div className="mt-4 flex flex-wrap gap-2 px-4">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#34395b] bg-[#191d36] px-2.5 py-1.5 text-[11px] font-medium text-[#b4bad3]">
                      <List className="h-3 w-3 text-[#9e9aff]" />
                      {panel.style === 'buttons' ? 'Buttons' : 'Select-Menü'}
                    </span>
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#34395b] bg-[#191d36] px-2.5 py-1.5 text-[11px] font-medium text-[#b4bad3]">
                      <Users className="h-3 w-3 text-[#7de3ff]" />
                            {entryCount} {entryCount === 1 ? 'Rolle' : 'Rollen'}
                    </span>
                          {panel.created_at && (
                              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#34395b] bg-[#191d36] px-2.5 py-1.5 text-[11px] font-medium text-[#858baa]">
                        <CalendarDays className="h-3 w-3" />
                                {new Date(panel.created_at).toLocaleDateString('de-DE')}
                      </span>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[#292e49] px-3 py-2.5">
                    <span className="truncate px-1 text-[10px] text-[#626987]" title={panel.message_id}>
                      ID: {panel.message_id}
                    </span>
                          <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => handleRefreshPanel(panel)}
                                disabled={refreshingId === panel.message_id || republishingId === panel.message_id}
                                className={cn(panelActionClass, 'hover:text-[#7de3ff]')}
                                title="Panel synchronisieren"
                                aria-label="Panel synchronisieren"
                            >
                              <RefreshCw className={cn('h-4 w-4', refreshingId === panel.message_id && 'animate-spin')} />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleRepublishPanel(panel)}
                                disabled={republishingId === panel.message_id || refreshingId === panel.message_id}
                                className={cn(panelActionClass, 'hover:text-[#aaa5ff]')}
                                title="Panel erneut veröffentlichen"
                                aria-label="Panel erneut veröffentlichen"
                            >
                              <Share2 className={cn('h-4 w-4', republishingId === panel.message_id && 'animate-pulse')} />
                            </button>
                            <button
                                type="button"
                                onClick={() => setDeletePanel(panel)}
                                className={cn(panelActionClass, 'hover:border-rose-500/20 hover:bg-rose-500/[0.07] hover:text-rose-300')}
                                title="Panel löschen"
                                aria-label="Panel löschen"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </article>
                  );
                })}
              </div>
          )}
        </section>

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
