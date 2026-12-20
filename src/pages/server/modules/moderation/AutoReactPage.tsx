import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Hash,
  Info,
  Loader2,
  Plus,
  ShieldCheck,
  SmilePlus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

import { autoReactApi, type AutoReactRule } from '@/services/autoreact-api';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';
import { useChannelResources } from '@/hooks/useChannelResources';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleChannelSelect } from '@/components/module-ui/ModuleChannelSelect';
import { EmojiPicker, EmojiDisplay } from '@/components/ui/EmojiPicker';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'icon';

interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
}

const ActionButton: React.FC<ActionButtonProps> = ({
                                                     children,
                                                     variant = 'secondary',
                                                     size = 'sm',
                                                     loading = false,
                                                     leftIcon,
                                                     className,
                                                     disabled,
                                                     type = 'button',
                                                     ...props
                                                   }) => {
  const variants: Record<ButtonVariant, string> = {
    primary:
        'border border-[#7770ff]/50 bg-gradient-to-b from-[#625bea] to-[#4b46c8] text-white shadow-[0_5px_18px_rgba(75,70,200,0.22)] hover:from-[#716af3] hover:to-[#5751d5] hover:shadow-[0_7px_22px_rgba(75,70,200,0.32)]',
    secondary:
        'border border-[#343954] bg-[#20243a] text-[#d9ddf2] hover:border-[#555d83] hover:bg-[#292e49] hover:text-white',
    danger:
        'border border-rose-500/25 bg-rose-500/[0.09] text-rose-300 hover:border-rose-400/45 hover:bg-rose-500/[0.16] hover:text-rose-200',
    ghost:
        'border border-transparent bg-transparent text-[#aeb4d0] hover:border-[#343954] hover:bg-[#252940] hover:text-white',
  };

  const sizes: Record<ButtonSize, string> = {
    sm: 'min-h-10 px-4 py-2 text-[13px]',
    md: 'min-h-11 px-5 py-2.5 text-sm',
    icon: 'h-10 w-10 p-0',
  };

  return (
      <button
          {...props}
          type={type}
          disabled={disabled || loading}
          className={cn(
              'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold leading-none',
              'outline-none transition-all duration-200 ease-out',
              'focus-visible:ring-2 focus-visible:ring-[#7de3ff]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111426]',
              'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45',
              variants[variant],
              sizes[size],
              className,
          )}
      >
        {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
        ) : leftIcon ? (
            <span className="flex h-4 w-4 shrink-0 items-center justify-center">{leftIcon}</span>
        ) : null}
        {children}
      </button>
  );
};



const AutoReactPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();

  const [rules, setRules] = useState<AutoReactRule[]>([]);
  const [channels, setChannels] = useState<GuildChannel[]>([]);
  const [categories, setCategories] = useState<GuildCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [addChannelId, setAddChannelId] = useState('');
  const [addEmoji, setAddEmoji] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { textChannelResources } = useChannelResources(channels, categories);

  const loadRules = async () => {
    if (!guildId) {
      setLoading(false);
      return;
    }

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

  useEffect(() => {
    void loadRules();
    // loadRules intentionally follows the active server ID.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guildId]);

  const getChannelName = (id: string) =>
      channels.find((channel) => channel.id === id)?.name || id;

  const openCreate = () => {
    setAddChannelId('');
    setAddEmoji('');
    setFeedback(null);
    setAddOpen(true);
  };

  const openEdit = (rule: AutoReactRule) => {
    setAddChannelId(rule.channel_id);
    setAddEmoji(rule.emoji);
    setFeedback(null);
    setAddOpen(true);
  };

  const handleAdd = async () => {
    if (!guildId || !addChannelId || !addEmoji.trim()) return;

    try {
      setSaving(true);
      setFeedback(null);
      await autoReactApi.upsertRule(guildId, {
        channel_id: addChannelId,
        emoji: addEmoji.trim(),
      });
      setAddOpen(false);
      setAddChannelId('');
      setAddEmoji('');
      await loadRules();
      setFeedback({ type: 'success', message: 'AutoReact-Regel wurde gespeichert.' });
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Fehler beim Speichern der Regel.',
      });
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
      setFeedback({ type: 'success', message: 'AutoReact-Regel wurde gelöscht.' });
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Fehler beim Löschen der Regel.',
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
        <div className="flex min-h-[280px] items-center justify-center">
          <div className="flex items-center gap-3 rounded-2xl border border-[#292e49] bg-[#15182a]/80 px-5 py-4">
            <Loader2 className="h-5 w-5 animate-spin text-[#8b85ff]" />
            <span className="text-sm font-medium text-[#aeb4d0]">AutoReact wird geladen …</span>
          </div>
        </div>
    );
  }

  if (error) {
    return (
        <div className="flex min-h-[280px] flex-col items-center justify-center gap-4 rounded-2xl border border-rose-500/20 bg-rose-500/[0.04] px-6 py-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-400/10">
            <AlertTriangle className="h-6 w-6 text-rose-300" />
          </div>
          <p className="max-w-md text-center text-sm text-[#c1c7de]">{error}</p>
          <ActionButton variant="secondary" onClick={() => void loadRules()} leftIcon={<Loader2 />}>
            Erneut versuchen
          </ActionButton>
        </div>
    );
  }

  const hasAny = rules.length > 0;

  return (
      <div className="space-y-5 pb-8">
        <SettingsPageHeader
            heading="AutoReact"
            description="Konfiguriere automatische Emoji-Reaktionen auf Nachrichten in bestimmten Kanälen."
            backTo={`/servers/${guildId}/modules/moderation`}
            backLabel="Moderation"
            actions={
              <ActionButton variant="primary" size="md" onClick={openCreate} leftIcon={<Plus />}>
                Neue Regel
              </ActionButton>
            }
        />

        {feedback && (
            <div
                role="status"
                className={cn(
                    'flex items-center gap-3 rounded-xl border px-4 py-3.5 shadow-sm',
                    feedback.type === 'success'
                        ? 'border-emerald-500/25 bg-emerald-500/[0.07] text-emerald-300'
                        : 'border-rose-500/25 bg-rose-500/[0.07] text-rose-300',
                )}
            >
              {feedback.type === 'success' ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
              ) : (
                  <AlertTriangle className="h-5 w-5 shrink-0" />
              )}
              <span className="min-w-0 flex-1 text-sm font-medium">{feedback.message}</span>
              <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  aria-label="Meldung schließen"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-current/70 transition hover:bg-white/[0.07] hover:text-current"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
        )}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <SettingsCard
                header={
                  <div className="flex min-h-[58px] items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#625bea]/30 bg-gradient-to-br from-[#625bea]/20 to-[#4b46c8]/10 text-[#aaa5ff] shadow-inner shadow-[#625bea]/10">
                        <SmilePlus className="h-[18px] w-[18px]" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold tracking-[0.01em] text-white">Regeln</h3>
                        <p className="mt-0.5 text-xs leading-5 text-[#858baa]">
                          Automatische Reaktionen pro Kanal
                        </p>
                      </div>
                    </div>

                    <ActionButton
                        variant="secondary"
                        size="icon"
                        onClick={openCreate}
                        aria-label="Neue AutoReact-Regel erstellen"
                        title="Neue Regel erstellen"
                    >
                      <Plus className="h-[18px] w-[18px]" />
                    </ActionButton>
                  </div>
                }
            >
              {!hasAny ? (
                  <div className="relative overflow-hidden rounded-2xl border border-dashed border-[#353b5b] bg-[radial-gradient(ellipse_at_top,rgba(98,91,234,0.10),transparent_65%),linear-gradient(145deg,rgba(22,25,45,0.92),rgba(17,20,36,0.82))] px-5 py-12 text-center sm:px-8">
                    <div className="pointer-events-none absolute inset-x-1/4 top-0 h-px bg-gradient-to-r from-transparent via-[#7770ff]/50 to-transparent" />
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#7770ff]/25 bg-[#625bea]/10 text-[#aaa5ff] shadow-[0_8px_30px_rgba(75,70,200,0.12)]">
                      <SmilePlus className="h-7 w-7" />
                    </div>
                    <h3 className="mt-5 text-base font-semibold tracking-tight text-white">
                      Noch keine AutoReact-Regeln
                    </h3>
                    <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#9299b7]">
                      Lass Astra automatisch auf Nachrichten reagieren. Lege dazu eine Regel fest und
                      wähle den gewünschten Kanal sowie das passende Emoji.
                    </p>
                    <div className="mt-6 flex justify-center">
                      <ActionButton variant="primary" size="md" onClick={openCreate} leftIcon={<Plus />}>
                        Erste Regel erstellen
                      </ActionButton>
                    </div>
                  </div>
              ) : (
                  <div id="rules" className="space-y-2.5">
                    {rules.map((rule) => (
                        <div
                            key={rule.channel_id}
                            className="group flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[#2c314d] bg-gradient-to-r from-[#171a2d]/95 to-[#141729]/80 p-3.5 transition-colors duration-200 hover:border-[#625bea]/45 hover:bg-[#625bea]/[0.045] sm:p-4"
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#343a58] bg-[#20243a] text-[#a2a8c6] transition-colors group-hover:border-[#625bea]/40 group-hover:text-[#b5b0ff]">
                              <Hash className="h-[17px] w-[17px]" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#f0f1fa]">
                                #{getChannelName(rule.channel_id)}
                              </p>
                              <div className="mt-1 flex items-center gap-2 text-xs text-[#858baa]">
                                <span>Reagiert mit</span>
                                <span className="flex h-7 min-w-7 items-center justify-center rounded-lg border border-[#343a58] bg-[#20243a] px-1.5">
                                  <EmojiDisplay value={rule.emoji} className="h-5 w-5" fallbackClassName="text-base leading-none" />
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <ActionButton
                                variant="secondary"
                                size="icon"
                                onClick={() => openEdit(rule)}
                                title="Regel bearbeiten"
                                aria-label={`Regel für #${getChannelName(rule.channel_id)} bearbeiten`}
                            >
                              <SmilePlus className="h-4 w-4" />
                            </ActionButton>
                            <ActionButton
                                variant="danger"
                                size="icon"
                                onClick={() => setDeleteTarget(rule.channel_id)}
                                title="Regel löschen"
                                aria-label={`Regel für #${getChannelName(rule.channel_id)} löschen`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </ActionButton>
                          </div>
                        </div>
                    ))}
                  </div>
              )}
            </SettingsCard>
          </div>

          <aside className="min-w-0">
            <SettingsCard>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#625bea]/30 bg-[#625bea]/10 text-[#aaa5ff]">
                  <Info className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-[#e2e5f5]">Tipps zu AutoReact</h4>
                  <p className="mt-0.5 text-xs leading-5 text-[#858baa]">
                    Hinweise für zuverlässige Reaktionen
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div className="flex gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#7de3ff]/15 bg-[#7de3ff]/[0.08] text-[#7de3ff]">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-sm font-semibold text-[#d8dcf0]">Gezielt einsetzen</p>
                    <p className="mt-1.5 text-xs leading-[1.65] text-[#9299b7]">
                      Beschränke die Regeln auf passende Kanäle. Zu viele Reaktionen können
                      Unterhaltungen schnell unübersichtlich machen.
                    </p>
                  </div>
                </div>

                <div className="h-px bg-gradient-to-r from-transparent via-[#343a58] to-transparent" />

                <div className="flex gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/15 bg-amber-400/[0.08] text-amber-300">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-sm font-semibold text-[#d8dcf0]">Berechtigungen prüfen</p>
                    <p className="mt-1.5 text-xs leading-[1.65] text-[#9299b7]">
                      Astra benötigt Zugriff auf den jeweiligen Kanal sowie die Berechtigung,
                      Nachrichten zu lesen und Reaktionen hinzuzufügen.
                    </p>
                  </div>
                </div>
              </div>
            </SettingsCard>
          </aside>
        </div>

        {addOpen && (
            <div
                className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4 sm:p-6"
                role="presentation"
            >
              <button
                  type="button"
                  aria-label="Dialog schließen"
                  className="absolute inset-0 cursor-default bg-[#050711]/75 backdrop-blur-sm"
                  onClick={() => !saving && setAddOpen(false)}
              />

              <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="autoreact-dialog-title"
                  className="relative z-10 my-auto w-full max-w-[480px] overflow-visible rounded-2xl border border-[#363c5d] bg-[linear-gradient(145deg,#1b1e33,#131628_70%)] p-5 shadow-[0_24px_90px_rgba(0,0,0,0.55)] sm:p-6"
              >
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#625bea]/30 bg-[#625bea]/15 text-[#aaa5ff]">
                      <SmilePlus className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 id="autoreact-dialog-title" className="text-base font-semibold text-white">
                        AutoReact-Regel
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-[#9299b7]">
                        Wähle den Kanal und das Emoji für die automatische Reaktion.
                      </p>
                    </div>
                  </div>

                  <button
                      type="button"
                      onClick={() => !saving && setAddOpen(false)}
                      disabled={saving}
                      aria-label="Dialog schließen"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-[#9299b7] transition hover:border-[#383e5d] hover:bg-white/[0.05] hover:text-white disabled:opacity-40"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-[0.09em] text-[#a5abc8]">
                      Zielkanal
                    </label>
                    <ModuleChannelSelect
                        items={textChannelResources}
                        value={addChannelId}
                        onChange={setAddChannelId}
                        placeholder="Textkanal auswählen …"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-[0.09em] text-[#a5abc8]">
                      Reaktions-Emoji
                    </label>
                    <div className="relative z-20 w-full">
                      <EmojiPicker
                          guildId={guildId || ''}
                          value={addEmoji}
                          onChange={(value) => setAddEmoji(value)}
                      />
                    </div>
                    <p className="text-xs leading-5 text-[#7f87a8]">
                      Du kannst ein Unicode-Emoji oder ein Server-Emoji verwenden.
                    </p>
                  </div>
                </div>

                <div className="mt-7 flex flex-col-reverse gap-2 border-t border-[#303650] pt-5 sm:flex-row sm:justify-end">
                  <ActionButton
                      variant="ghost"
                      size="md"
                      onClick={() => setAddOpen(false)}
                      disabled={saving}
                  >
                    Abbrechen
                  </ActionButton>
                  <ActionButton
                      variant="primary"
                      size="md"
                      onClick={() => void handleAdd()}
                      loading={saving}
                      disabled={!addChannelId || !addEmoji.trim()}
                      leftIcon={<CheckCircle2 />}
                  >
                    Speichern
                  </ActionButton>
                </div>
              </div>
            </div>
        )}

        <AstraConfirmDialog
            open={!!deleteTarget}
            title="AutoReact-Regel löschen"
            description="Möchtest du diese AutoReact-Regel wirklich entfernen? Diese Aktion kann nicht rückgängig gemacht werden."
            confirmLabel="Löschen"
            loading={deleting}
            onConfirm={handleDelete}
            onCancel={() => setDeleteTarget(null)}
        />
      </div>
  );
};

export default AutoReactPage;
