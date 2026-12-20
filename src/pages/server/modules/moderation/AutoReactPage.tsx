import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertTriangle, SmilePlus, Plus, Trash2, CheckCircle2, Hash, Sparkles, Info, ArrowRight } from 'lucide-react';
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
import { cn } from '@/lib/utils';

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

  const hasAny = rules.length > 0;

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

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-4">
          {/* Status */}
          <SettingsCard>
            <div className="space-y-3">
              <StatusItem
                title="Regeln vorhanden"
                description={hasAny ? 'AutoReact ist eingerichtet.' : 'Es sind noch keine Regeln hinterlegt.'}
                status={hasAny ? 'ok' : 'warn'}
                link="#rules"
                linkText={hasAny ? 'Regeln verwalten' : 'Jetzt Regel hinzufügen'}
              />

              <StatusItem
                title="Letzte Änderung"
                description={hasAny ? 'Konfiguration vorhanden – Änderungen sofort wirksam.' : 'Noch keine Änderungen gespeichert.'}
                status={hasAny ? 'ok' : 'neutral'}
                link="#rules"
                linkText="Details"
              />
            </div>
          </SettingsCard>

          {/* Regeln */}
          <SettingsCard
            header={
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#4b46c8]/30 bg-[#4b46c8]/15 text-[#b3afff]">
                    <SmilePlus className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Regeln</h3>
                    <p className="text-[11px] leading-4 text-[#858baa]">Automatische Reaktionen pro Kanal.</p>
                  </div>
                </div>
                <StyledButton variant="primary" size="sm" onClick={() => { setAddChannelId(''); setAddEmoji(''); setAddOpen(true); }}>
                  <Plus className="h-3.5 w-3.5" />
                </StyledButton>
              </div>
            }
          >
            {!hasAny ? (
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
              <div id="rules" className="space-y-2">
                {rules.map(rule => (
                  <div key={rule.channel_id} className="group flex items-center justify-between gap-3 rounded-xl border border-[#2a2d4a] bg-[#13152a]/60 p-3 transition-all hover:border-astra-purple/40 hover:bg-astra-purple/5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2a2f45] bg-[#1a1f33] text-[#8b8fad] group-hover:border-astra-purple/30 group-hover:bg-astra-purple/20 group-hover:text-astra-purple">
                        <Hash className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">#{getChannelName(rule.channel_id)}</p>
                        <p className="text-xs text-[#8b8fad] mt-0.5">Reagiert mit: <span className="text-base align-middle">{rule.emoji}</span></p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(rule)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#303653] bg-[#171b31] text-[#9299b8] transition hover:border-[#5550a8] hover:bg-[#242747] hover:text-white"
                        title="Bearbeiten"
                        aria-label="Bearbeiten"
                      >
                        <SmilePlus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(rule.channel_id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#303653] bg-[#171b31] text-[#9299b8] transition hover:border-rose-500/30 hover:bg-rose-500/[0.08] hover:text-rose-300"
                        title="Löschen"
                        aria-label="Löschen"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SettingsCard>
        </div>

        {/* Sidebar */}
        <aside className="min-w-0 space-y-4">
          <SettingsCard>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-[#4b46c8]/15 flex items-center justify-center shrink-0 border border-[#4b46c8]/30 text-[#b3afff]">
                <Info className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#c1c7de]">Tipps zu AutoReact</h4>
                <p className="text-xs text-[#737b98] mt-0.5">Wichtige Hinweise für zuverlässige Reaktionen.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-[#7de3ff]/10 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-[#7de3ff]" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#c1c7de]">Begrenze pro Kanal</p>
                  <p className="text-xs text-[#8a90ad] mt-1.5 leading-relaxed">Zu viele Regeln in einem Kanal können unruhig wirken. Setze gezielt ein.</p>
                </div>
              </div>

              <div className="h-px bg-[#292e46]" />

              <div className="flex gap-3.5">
                <div className="w-8 h-8 rounded-lg bg-amber-400/10 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4 text-amber-300" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#c1c7de]">Berechtigungen prüfen</p>
                  <p className="text-xs text-[#8a90ad] mt-1.5 leading-relaxed">Astra benötigt die Rechte, in den Zielkanälen zu lesen, zu reagieren und zu schreiben.</p>
                </div>
              </div>
            </div>
          </SettingsCard>
        </aside>
      </div>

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

/* ── Local components ───────────────────────────────────────────── */

interface StatusItemProps {
  title: string;
  description: string;
  status: 'ok' | 'warn' | 'neutral';
  link: string;
  linkText: string;
}

const StatusItem: React.FC<StatusItemProps> = ({ title, description, status, link, linkText }) => (
  <div className="flex items-center justify-between rounded-xl border border-[#2a2d4a] bg-[#0f111d] p-4">
    <div className="flex items-center gap-3">
      <div
        className={cn(
          'h-3 w-3 rounded-full shrink-0',
          status === 'ok'
            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
            : status === 'warn'
              ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]'
              : 'bg-[#3a3d5a] shadow-transparent',
        )}
      />
      <div>
        <p className="text-[0.85rem] font-medium text-white">{title}</p>
        <p className="text-[0.85rem] text-[#8b8fad]">{description}</p>
      </div>
    </div>
    <a
      href={link}
      className="ml-4 flex items-center gap-1 whitespace-nowrap text-[0.85rem] font-medium text-astra-purple hover:text-astra-purple/80"
    >
      {linkText} <ArrowRight className="h-4 w-4" />
    </a>
  </div>
);
