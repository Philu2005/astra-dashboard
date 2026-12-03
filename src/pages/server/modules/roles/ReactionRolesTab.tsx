import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Hash,
  Image as ImageIcon,
  LayoutPanelTop,
  List,
  Loader2,
  Plus,
  RefreshCw,
  Send,
  Share2,
  Sparkles,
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
    'mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.11em] text-[#9299b8]';

const panelActionClass =
    'inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#303653] bg-[#171b31] text-[#9299b8] transition duration-200 hover:border-[#5550a8] hover:bg-[#242747] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#7de3ff]/40 disabled:cursor-not-allowed disabled:opacity-40';

const sectionClass =
    'overflow-visible rounded-xl border border-[#2a304d] bg-[#12162a] shadow-[0_8px_28px_rgba(0,0,0,0.12)]';

interface SectionHeadingProps {
  number: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  trailing?: React.ReactNode;
}

const SectionHeading: React.FC<SectionHeadingProps> = ({
                                                         number,
                                                         title,
                                                         description,
                                                         icon,
                                                         trailing,
                                                       }) => (
    <div className="flex items-center justify-between gap-2 border-b border-[#292f4a] px-3 py-2">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#4b46c8]/30 bg-[#4b46c8]/15 text-[#b3afff]">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] font-semibold tracking-wider text-[#777e9f]">
            {number}
          </span>
            <h4 className="text-[13px] font-semibold text-[#eef0fa]">{title}</h4>
          </div>
          <p className="mt-0.5 text-[11px] leading-4 text-[#858baa]">{description}</p>
        </div>
      </div>
      {trailing}
    </div>
);

interface MetricProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  accent: 'cyan' | 'purple' | 'green';
}

const Metric: React.FC<MetricProps> = ({ label, value, icon, accent }) => (
    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-[#2b3150] bg-[#11152a]/70 px-2.5 py-2">
      <div
          className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
              accent === 'cyan' && 'bg-[#7de3ff]/10 text-[#7de3ff]',
              accent === 'purple' && 'bg-[#a99cff]/10 text-[#b6a9ff]',
              accent === 'green' && 'bg-emerald-400/10 text-emerald-300',
          )}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="truncate text-[10px] font-medium text-[#858baa]">{label}</p>
        <p className="text-sm font-semibold tabular-nums text-white">{value}</p>
      </div>
    </div>
);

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
        setFeedback({
          type: 'error',
          message: 'Die vorhandenen Reaction-Role-Panels konnten nicht geladen werden.',
        });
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
        setFeedback({
          type: 'error',
          message: 'Die Reaction-Role-Daten konnten nicht vollständig geladen werden.',
        });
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

  const openCreate = () => {
    setFeedback(null);
    setShowCreate(true);
  };

  const closeCreate = () => {
    if (creating) return;
    setShowCreate(false);
  };

  const handleCreate = async () => {
    const hasInvalidEntry = formData.entries.some((entry) => !entry.role_id || !entry.label.trim());

    if (
        !formData.channel_id ||
        !formData.embed_title.trim() ||
        formData.entries.length === 0 ||
        hasInvalidEntry
    ) {
      setFeedback({
        type: 'error',
        message:
            'Bitte wähle einen Zielkanal, gib einen Titel an und vervollständige alle Rollen-Einträge.',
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

      if (
          formData.embed_color !== '' &&
          formData.embed_color !== null &&
          formData.embed_color !== undefined
      ) {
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
      setFeedback({
        type: 'error',
        message: 'Das Panel konnte nicht erstellt werden. Bitte versuche es erneut.',
      });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deletePanel) return;

    try {
      setDeleting(true);
      await rolesApi.deleteReactionRole(guildId, deletePanel.message_id, userId);
      setPanels((current) =>
          current.filter((panel) => panel.message_id !== deletePanel.message_id),
      );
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
        <div className="flex min-h-[320px] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#7de3ff]/20 bg-[#7de3ff]/[0.07]">
              <Loader2 className="h-5 w-5 animate-spin text-[#7de3ff]" />
            </div>
            <p className="text-xs font-medium text-[#858baa]">Reaction Roles werden geladen…</p>
          </div>
        </div>
    );
  }

  return (
      <div className="space-y-4 pb-6">
        {/* Page heading */}
        <section className="relative overflow-hidden rounded-xl border border-[#303653] bg-[#11152a]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(75,70,200,0.20),transparent_48%),radial-gradient(ellipse_at_bottom_left,rgba(125,227,255,0.06),transparent_42%)]" />
          <div className="relative flex flex-col gap-2.5 px-3 py-3 sm:px-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#a99cff]/20 bg-[#4b46c8]/15 text-[#b8b2ff]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                    Reaction Roles
                  </h2>
                  <span className="rounded-md border border-[#7de3ff]/15 bg-[#7de3ff]/[0.06] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8de7fa]">
                  Rollenverwaltung
                </span>
                </div>
                <p className="max-w-2xl text-[11px] leading-4 text-[#969dbb]">
                  Erstelle interaktive Rollen-Panels, über die Mitglieder ihre Serverrollen direkt in Discord selbst auswählen können.
                </p>
              </div>
            </div>

            <StyledButton
                variant="primary"
                size="sm"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={openCreate}
                disabled={showCreate}
                className="w-full shrink-0 self-start sm:w-auto lg:self-center"
            >
              Neues Panel erstellen
            </StyledButton>
          </div>

          <div className="relative grid grid-cols-1 gap-1.5 border-t border-[#292f4a] bg-black/10 p-2 min-[420px]:grid-cols-3 sm:gap-2 sm:px-3 sm:py-2">
            <Metric
                label="Veröffentlichte Panels"
                value={panels.length}
                icon={<LayoutPanelTop className="h-4 w-4" />}
                accent="cyan"
            />
            <Metric
                label="Verknüpfte Rollen"
                value={totalRoleEntries}
                icon={<Users className="h-4 w-4" />}
                accent="purple"
            />
            <Metric
                label="Verfügbare Serverrollen"
                value={roleEntities.length}
                icon={<Hash className="h-4 w-4" />}
                accent="green"
            />
          </div>
        </section>

        {feedback && (
            <div
                role="status"
                className={cn(
                    'flex items-start gap-3 rounded-lg border px-3 py-2 text-xs shadow-sm',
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
              <span className="flex-1 leading-5">{feedback.message}</span>
              <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  className="rounded-md p-0.5 opacity-70 transition hover:opacity-100"
                  aria-label="Meldung schließen"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
        )}

        {/* Create panel workspace */}
        {showCreate && (
            <div className="space-y-3">
              <div className="flex flex-col gap-3 rounded-xl border border-[#303653] bg-[#11152a] px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#7de3ff]/15 bg-[#7de3ff]/[0.07] text-[#8de7fa]">
                    <Plus className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Neues Panel erstellen</h3>
                    <p className="mt-0.5 text-xs text-[#8b92b1]">
                      Konfiguriere Nachricht, Rollen und Darstellung.
                    </p>
                  </div>
                </div>
                <button
                    type="button"
                    onClick={closeCreate}
                    disabled={creating}
                    className="inline-flex h-9 w-full items-center justify-center gap-2 self-start rounded-lg border border-[#343a59] px-3 text-xs font-medium text-[#a2a9c5] transition hover:border-[#5550a8] hover:bg-white/[0.04] hover:text-white disabled:opacity-40 sm:w-auto sm:self-auto"
                >
                  <X className="h-3.5 w-3.5" />
                  Schließen
                </button>
              </div>

              <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_300px]">
                <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
                  <section className={sectionClass}>
                    <SectionHeading
                        number="01"
                        title="Veröffentlichung"
                        description="Lege fest, wo das Panel erscheint und wie Mitglieder Rollen auswählen."
                        icon={<Send className="h-4 w-4" />}
                    />
                    <div className="grid gap-2.5 p-3 sm:grid-cols-2">
                      <div className="min-w-0">
                        <label className={fieldLabelClass}>
                          <Hash className="h-3.5 w-3.5" />
                          Zielkanal <span className="text-rose-400">*</span>
                        </label>
                        <DiscordSelect
                            kind="channel"
                            items={channelEntities}
                            value={formData.channel_id}
                            onChange={(value) => updateForm('channel_id', value)}
                            placeholder="Textkanal auswählen…"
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
                              { value: 'buttons', label: 'Buttons · Schaltflächen' },
                              { value: 'select', label: 'Select-Menü · Dropdown' },
                            ]}
                            value={formData.style}
                            onChange={(value: any) => updateForm('style', value)}
                        />
                      </div>
                      <div className="sm:col-span-2 rounded-xl border border-[#7de3ff]/10 bg-[#7de3ff]/[0.035] px-3.5 py-3">
                        <p className="text-xs leading-5 text-[#8e9ab5]">
                          {formData.style === 'buttons'
                              ? 'Mitglieder erhalten einzelne Schaltflächen für jede Rollenoption.'
                              : 'Mitglieder wählen eine oder mehrere Rollen über ein kompaktes Auswahlmenü.'}
                        </p>
                      </div>
                    </div>
                  </section>

                  <section className={sectionClass}>
                    <SectionHeading
                        number="02"
                        title="Nachrichteninhalt"
                        description="Gestalte die Überschrift und den erklärenden Text deines Discord-Embeds."
                        icon={<LayoutPanelTop className="h-4 w-4" />}
                    />
                    <div className="grid gap-2.5 p-3">
                      <div>
                        <label className={fieldLabelClass}>
                          Titel <span className="text-rose-400">*</span>
                        </label>
                        <StyledInput
                            value={formData.embed_title}
                            onChange={(event) => updateForm('embed_title', event.target.value)}
                            placeholder="z. B. Wähle deine Rollen"
                            className="bg-[#0b0e1d]"
                        />
                      </div>
                      <div>
                        <label className={fieldLabelClass}>
                          Beschreibung
                          <span className="font-normal normal-case tracking-normal text-[#626987]">
                        (optional)
                      </span>
                        </label>
                        <StyledTextarea
                            value={formData.embed_description}
                            onChange={(event) => updateForm('embed_description', event.target.value)}
                            placeholder="Erkläre kurz, welche Rollen ausgewählt werden können…"
                            className="min-h-[80px] bg-[#0b0e1d]"
                        />
                      </div>
                    </div>
                  </section>

                  <section className={cn(sectionClass, 'md:col-span-2')}>
                    <SectionHeading
                        number="03"
                        title="Rollenoptionen"
                        description="Füge die Rollen hinzu, die Mitglieder über dieses Panel erhalten können."
                        icon={<Users className="h-4 w-4" />}
                        trailing={
                          <span className="rounded-lg border border-[#343a59] bg-[#1a1e36] px-2.5 py-1 text-[10px] font-semibold tabular-nums text-[#b8b4ff]">
                      {formData.entries.length} {formData.entries.length === 1 ? 'Eintrag' : 'Einträge'}
                    </span>
                        }
                    />
                    <div className="space-y-2 p-3">
                      {formData.entries.map((entry, index) => (
                          <div
                              key={index}
                              className="group rounded-lg border border-[#303653] bg-[#0d1122] p-2.5 transition-colors hover:border-[#4a5075] sm:p-3"
                          >
                            <div className="mb-2 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#4b46c8]/30 bg-[#4b46c8]/15 font-mono text-[9px] font-bold text-[#b8b4ff]">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                                <div>
                                  <p className="text-xs font-semibold text-[#e1e4f2]">Rollenoption</p>
                                  <p className="text-[10px] text-[#747c9c]">Rolle und Anzeigename festlegen</p>
                                </div>
                              </div>
                              <button
                                  type="button"
                                  onClick={() => removeEntry(index)}
                                  disabled={formData.entries.length === 1}
                                  className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium text-[#858baa] transition hover:bg-rose-500/10 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-25"
                                  title={
                                    formData.entries.length === 1
                                        ? 'Mindestens eine Rollenoption ist erforderlich'
                                        : 'Eintrag entfernen'
                                  }
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Entfernen
                              </button>
                            </div>

                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_112px]">
                              <div className="min-w-0">
                                <label className={fieldLabelClass}>
                                  Discord-Rolle <span className="text-rose-400">*</span>
                                </label>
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
                                    placeholder="Serverrolle auswählen…"
                                />
                              </div>
                              <div className="min-w-0">
                                <label className={fieldLabelClass}>
                                  Anzeigename <span className="text-rose-400">*</span>
                                </label>
                                <StyledInput
                                    value={entry.label}
                                    onChange={(event) => updateEntry(index, 'label', event.target.value)}
                                    placeholder="z. B. Ankündigungen"
                                    className="bg-[#090d1b]"
                                />
                              </div>
                              <div className="min-w-0">
                                <label className={fieldLabelClass}>Emoji (optional)</label>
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
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#505783] bg-[#171b31]/55 px-3 py-2 text-xs font-semibold text-[#b8b4ff] transition duration-200 hover:border-[#817bf0] hover:bg-[#4b46c8]/10 hover:text-white"
                      >
                        <Plus className="h-4 w-4" />
                        Weitere Rollenoption hinzufügen
                      </button>
                    </div>
                  </section>

                  <section className={cn(sectionClass, 'md:col-span-2')}>
                    <SectionHeading
                        number="04"
                        title="Visuelles Design"
                        description="Passe Akzentfarbe und Medien für dein Discord-Embed an."
                        icon={<ImageIcon className="h-4 w-4" />}
                    />
                    <div className="space-y-3 p-3">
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
                  </section>

                  <div className="flex flex-col-reverse gap-2 border-t border-[#2b3150] pt-3 sm:flex-row sm:justify-end md:col-span-2">
                    <StyledButton
                        variant="secondary"
                        size="sm"
                        onClick={closeCreate}
                        disabled={creating}
                    >
                      Abbrechen
                    </StyledButton>
                    <StyledButton
                        variant="primary"
                        size="sm"
                        onClick={handleCreate}
                        loading={creating}
                        disabled={creating}
                        leftIcon={<Send className="h-4 w-4" />}
                        className="w-full px-5 sm:w-auto"
                    >
                      Panel veröffentlichen
                    </StyledButton>
                  </div>
                </div>

                {/* Live preview */}
                <aside className="min-w-0 space-y-2 xl:sticky xl:top-4">
                  <div className="overflow-hidden rounded-xl border border-[#303653] bg-[#0d1122] shadow-[0_12px_36px_rgba(0,0,0,0.18)]">
                    <div className="flex items-center justify-between gap-3 border-b border-[#292f4a] px-3.5 py-3">
                      <div>
                        <h4 className="text-sm font-semibold text-white">Live-Vorschau</h4>
                        <p className="mt-0.5 text-[11px] text-[#858baa]">
                          Vorschau der Discord-Nachricht
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Live
                  </span>
                    </div>
                    <div className="p-2.5">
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
                  </div>

                  <div className="flex gap-3 rounded-lg border border-amber-500/20 bg-amber-500/[0.05] p-3">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <p className="text-xs leading-5 text-amber-100/75">
                      <span className="font-semibold text-amber-200">Wichtig:</span> Die Bot-Rolle muss in der Discord-Rollenhierarchie über allen Rollen liegen, die Mitglieder auswählen können.
                    </p>
                  </div>
                </aside>
              </div>
            </div>
        )}

        {/* Existing panels */}
        <section className="space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-white">Veröffentlichte Panels</h3>
                <span className="rounded-md border border-[#3a4060] bg-[#1a1e36] px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[#b8b4ff]">
                {panels.length}
              </span>
              </div>
              <p className="mt-1 text-xs leading-5 text-[#858baa]">
                Alle aktiven Rollenmenüs und die zugehörigen Discord-Nachrichten.
              </p>
            </div>
            {!showCreate && panels.length > 0 && (
                <StyledButton
                    variant="secondary"
                    size="sm"
                    leftIcon={<Plus className="h-4 w-4" />}
                    onClick={openCreate}
                    className="w-full self-start sm:w-auto sm:self-auto"
                >
                  Panel hinzufügen
                </StyledButton>
            )}
          </div>

          {panels.length === 0 ? (
              <div className="relative overflow-hidden rounded-xl border border-dashed border-[#3a4060] bg-[#11152a]/75 px-4 py-8 text-center">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(75,70,200,0.10),transparent_60%)]" />
                <div className="relative mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-[#4b46c8]/30 bg-[#4b46c8]/15 text-[#aaa5ff]">
                  <LayoutPanelTop className="h-7 w-7" />
                </div>
                <div className="relative">
                  <h4 className="mt-3 text-sm font-semibold text-white">
                    Noch keine Reaction-Role-Panels
                  </h4>
                  <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-[#858baa]">
                    Erstelle dein erstes Panel und gib deinen Mitgliedern eine einfache Möglichkeit, ihre Rollen selbst auszuwählen.
                  </p>
                  {!showCreate && (
                      <div className="mt-3">
                        <StyledButton
                            variant="primary"
                            size="sm"
                            leftIcon={<Plus className="h-4 w-4" />}
                            onClick={openCreate}
                        >
                          Erstes Panel erstellen
                        </StyledButton>
                      </div>
                  )}
                </div>
              </div>
          ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 2xl:grid-cols-3">
                {panels.map((panel) => {
                  const entryCount = Array.isArray((panel as any).entries)
                      ? (panel as any).entries.length
                      : 0;
                  const channelName = channelNameById.get(panel.channel_id) || panel.channel_id;
                  const isBusy =
                      refreshingId === panel.message_id || republishingId === panel.message_id;

                  return (
                      <article
                          key={panel.message_id}
                          className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#2d3452] bg-[#12162a] transition duration-200 hover:-translate-y-0.5 hover:border-[#5550a8]/70 hover:shadow-[0_12px_32px_rgba(0,0,0,0.18)]"
                      >
                        <div className="h-[2px] bg-gradient-to-r from-[#4b46c8] via-[#7de3ff]/70 to-transparent opacity-80" />
                        <div className="flex items-start gap-2.5 p-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#4b46c8]/25 bg-[#4b46c8]/10 text-[#aaa5ff]">
                            <LayoutPanelTop className="h-5 w-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="truncate text-sm font-semibold text-white">
                              {panel.embed_title || 'Unbenanntes Panel'}
                            </h4>
                            <div className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-[#858baa]">
                              <Hash className="h-3 w-3 shrink-0 text-[#7de3ff]" />
                              <span className="truncate">{channelName}</span>
                            </div>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Veröffentlicht
                    </span>
                        </div>

                        <div className="min-h-0 px-3">
                          {panel.embed_description ? (
                              <p className="line-clamp-2 text-xs leading-5 text-[#969dbb]">
                                {panel.embed_description}
                              </p>
                          ) : (
                              <p className="text-xs italic text-[#626987]">
                                Keine Beschreibung hinterlegt.
                              </p>
                          )}
                        </div>

                        <div className="mt-2 flex flex-wrap gap-1 px-3">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#343a59] bg-[#1a1e36] px-2.5 py-1.5 text-[10px] font-medium text-[#b4bad3]">
                      <List className="h-3 w-3 text-[#aaa5ff]" />
                      {panel.style === 'buttons' ? 'Buttons' : 'Select-Menü'}
                    </span>
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#343a59] bg-[#1a1e36] px-2.5 py-1.5 text-[10px] font-medium text-[#b4bad3]">
                      <Users className="h-3 w-3 text-[#7de3ff]" />
                            {entryCount} {entryCount === 1 ? 'Rolle' : 'Rollen'}
                    </span>
                          {panel.created_at && (
                              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#343a59] bg-[#1a1e36] px-2.5 py-1.5 text-[10px] font-medium text-[#858baa]">
                        <CalendarDays className="h-3 w-3" />
                                {new Date(panel.created_at).toLocaleDateString('de-DE')}
                      </span>
                          )}
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#2a304b] bg-[#0d1122]/55 px-3 py-1.5">
                    <span
                        className="min-w-0 truncate px-1 font-mono text-[9px] text-[#626987]"
                        title={panel.message_id}
                    >
                      ID: {panel.message_id}
                    </span>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                                type="button"
                                onClick={() => handleRefreshPanel(panel)}
                                disabled={isBusy}
                                className={cn(
                                    panelActionClass,
                                    'h-8 w-8 hover:border-[#7de3ff]/30 hover:text-[#7de3ff]',
                                )}
                                title="Panel synchronisieren"
                                aria-label="Panel synchronisieren"
                            >
                              <RefreshCw
                                  className={cn(
                                      'h-3.5 w-3.5',
                                      refreshingId === panel.message_id && 'animate-spin',
                                  )}
                              />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleRepublishPanel(panel)}
                                disabled={isBusy}
                                className={cn(
                                    panelActionClass,
                                    'h-8 w-8 hover:border-[#a99cff]/30 hover:text-[#b8b2ff]',
                                )}
                                title="Panel erneut veröffentlichen"
                                aria-label="Panel erneut veröffentlichen"
                            >
                              <Share2
                                  className={cn(
                                      'h-3.5 w-3.5',
                                      republishingId === panel.message_id && 'animate-pulse',
                                  )}
                              />
                            </button>
                            <button
                                type="button"
                                onClick={() => setDeletePanel(panel)}
                                disabled={isBusy}
                                className={cn(
                                    panelActionClass,
                                    'h-8 w-8 hover:border-rose-500/30 hover:bg-rose-500/[0.08] hover:text-rose-300',
                                )}
                                title="Panel löschen"
                                aria-label="Panel löschen"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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

export default ReactionRolesTab;