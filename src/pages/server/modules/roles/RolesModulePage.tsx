import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  ChevronRight,
  Hash,
  Loader2,
  MessageSquare,
  Settings2,
  Shield,
  Sparkles,
  UserRound,
  Users,
  XCircle,
} from 'lucide-react';

import { useAuth } from '@/contexts/AuthContext';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import {
  rolesApi,
  type AutoroleConfig,
  type ReactionRolePanel,
} from '@/services/roles-api';
import { cn } from '@/lib/utils';

type StatusTone = 'success' | 'inactive' | 'info';

interface StatusRowProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  enabled: boolean;
  tone: StatusTone;
}

const StatusRow: React.FC<StatusRowProps> = ({
                                               icon,
                                               title,
                                               description,
                                               enabled,
                                               tone,
                                             }) => (
    <div className="flex items-center gap-3 rounded-xl border border-[#292e49] bg-[#0c1020]/70 p-3.5 transition-colors hover:border-[#3a4062]">
      <div
          className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
              enabled
                  ? tone === 'success'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-[#4b46c8]/15 text-[#aaa5ff]'
                  : 'bg-white/[0.04] text-[#666d8c]',
          )}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-[#e1e4f2]">{title}</p>
          <span
              className={cn(
                  'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold',
                  enabled
                      ? tone === 'success'
                          ? 'border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300'
                          : 'border-[#7de3ff]/20 bg-[#7de3ff]/[0.06] text-[#8de7fa]'
                      : 'border-white/[0.07] bg-white/[0.025] text-[#7b829f]',
              )}
          >
          {enabled ? (
              <CheckCircle2 className="h-3 w-3" />
          ) : (
              <XCircle className="h-3 w-3" />
          )}
            {enabled ? 'Aktiv' : 'Inaktiv'}
        </span>
        </div>
        <p className="mt-1 truncate text-xs text-[#858baa]">{description}</p>
      </div>
    </div>
);

export const RolesModulePage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [autorole, setAutorole] = useState<AutoroleConfig | null>(null);
  const [panels, setPanels] = useState<ReactionRolePanel[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    const loadModuleData = async () => {
      if (!guildId || !user?.id) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError(false);

      const [autoroleResult, reactionRolesResult] = await Promise.allSettled([
        rolesApi.getAutorole(guildId, user.id),
        rolesApi.getReactionRoles(guildId, user.id),
      ]);

      if (!active) return;

      let hasError = false;

      if (autoroleResult.status === 'fulfilled') {
        setAutorole(autoroleResult.value);
      } else {
        hasError = true;
        console.warn('Autorole-Konfiguration konnte nicht geladen werden:', autoroleResult.reason);
      }

      if (reactionRolesResult.status === 'fulfilled') {
        setPanels(reactionRolesResult.value.panels || []);
      } else {
        hasError = true;
        console.warn('Reaction-Role-Panels konnten nicht geladen werden:', reactionRolesResult.reason);
      }

      setLoadError(hasError);
      setLoading(false);
    };

    loadModuleData().catch((error) => {
      console.error('Rollenmodul konnte nicht geladen werden:', error);
      if (active) {
        setLoadError(true);
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [guildId, user?.id]);

  const joinEnabled = autorole?.join_role?.enabled ?? false;
  const botEnabled = autorole?.bot_role?.enabled ?? false;

  const enabledAutoroles = Number(joinEnabled) + Number(botEnabled);

  const panelRoleCount = useMemo(
      () =>
          panels.reduce((total, panel) => {
            const entries = (panel as any).entries;
            return total + (Array.isArray(entries) ? entries.length : 0);
          }, 0),
      [panels],
  );

  if (!guildId || !user) {
    return (
        <div className="flex min-h-[280px] items-center justify-center">
          <div className="text-center">
            <AlertCircle className="mx-auto h-7 w-7 text-[#858baa]" />
            <p className="mt-3 text-sm text-[#aeb4cc]">Server- oder Benutzerinformationen sind nicht verfügbar.</p>
          </div>
        </div>
    );
  }

  return (
      <div className="space-y-5 pb-8">
        {/* Module overview */}
        <section className="relative overflow-hidden rounded-2xl border border-[#292e49] bg-gradient-to-br from-[#171a32] via-[#111428] to-[#101322] p-5 sm:p-6">
          <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full bg-[#4b46c8]/15 blur-3xl" />

          <div className="relative flex flex-col gap-5">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#7de3ff]/15 bg-[#7de3ff]/[0.07] text-[#8de7fa]">
                <Shield className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                    Rollenverwaltung
                  </h2>
                  <span className="rounded-md border border-[#4b46c8]/30 bg-[#4b46c8]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#b8b4ff]">
                  Server-Modul
                </span>
                </div>
                <p className="max-w-2xl text-sm leading-6 text-[#969dbb]">
                  Verwalte automatische Rollenvergaben und interaktive Rollen-Panels zentral an einem Ort.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/[0.06] bg-black/10 px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-[#8e96b5]">
                  <Shield className="h-4 w-4 text-[#7de3ff]" />
                  Aktive Autoroles
                </div>
                <p className="mt-1.5 text-2xl font-semibold tabular-nums text-white">
                  {loading ? '—' : `${enabledAutoroles}/2`}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-black/10 px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-[#8e96b5]">
                  <MessageSquare className="h-4 w-4 text-[#aaa5ff]" />
                  Reaction-Role-Panels
                </div>
                <p className="mt-1.5 text-2xl font-semibold tabular-nums text-white">
                  {loading ? '—' : panels.length}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-black/10 px-4 py-3">
                <div className="flex items-center gap-2 text-xs text-[#8e96b5]">
                  <Users className="h-4 w-4 text-[#8bd9b8]" />
                  Rollenoptionen
                </div>
                <p className="mt-1.5 text-2xl font-semibold tabular-nums text-white">
                  {loading ? '—' : panelRoleCount}
                </p>
              </div>
            </div>
          </div>
        </section>

        {loadError && (
            <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-amber-500/20 bg-amber-500/[0.05] px-4 py-3 text-xs leading-5 text-amber-200/80"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              Einige Rollendaten konnten nicht geladen werden. Die verfügbaren Informationen werden trotzdem angezeigt.
            </div>
        )}

        {loading ? (
            <div className="grid gap-4 xl:grid-cols-2">
              {[0, 1].map((item) => (
                  <div
                      key={item}
                      className="flex min-h-[260px] items-center justify-center rounded-2xl border border-[#292e49] bg-[#111428]"
                  >
                    <div className="flex items-center gap-2 text-sm text-[#858baa]">
                      <Loader2 className="h-4 w-4 animate-spin text-[#7de3ff]" />
                      Daten werden geladen…
                    </div>
                  </div>
              ))}
            </div>
        ) : (
            <div className="grid items-start gap-4 xl:grid-cols-2">
              {/* Autorole */}
              <SettingsCard
                  size="sm"
                  header={
                    <div className="flex w-full items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#7de3ff]/15 bg-[#7de3ff]/[0.06] text-[#7de3ff]">
                          <Shield className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-[#e2e5f5]">Automatische Rollen</h3>
                          <p className="mt-1 text-xs leading-5 text-[#858baa]">
                            Weise Mitgliedern und Bots beim Beitritt automatisch Rollen zu.
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md border border-[#34395b] bg-[#191d36] px-2 py-1 text-[10px] font-semibold text-[#aeb4d1]">
                  {enabledAutoroles}/2 aktiv
                </span>
                    </div>
                  }
              >
                <div className="mt-3 space-y-2.5">
                  <StatusRow
                      icon={<UserRound className="h-4 w-4" />}
                      title="Mitglieder-Autorole"
                      description={
                        joinEnabled && autorole?.join_role?.role_name
                            ? `Zugewiesene Rolle: @${autorole.join_role.role_name}`
                            : 'Keine Rolle für neue Mitglieder konfiguriert'
                      }
                      enabled={joinEnabled}
                      tone="success"
                  />
                  <StatusRow
                      icon={<Bot className="h-4 w-4" />}
                      title="Bot-Autorole"
                      description={
                        botEnabled && autorole?.bot_role?.role_name
                            ? `Zugewiesene Rolle: @${autorole.bot_role.role_name}`
                            : 'Keine Rolle für neue Bots konfiguriert'
                      }
                      enabled={botEnabled}
                      tone="info"
                  />

                  <div className="flex items-center justify-between gap-3 border-t border-[#292e49] pt-3">
                    <p className="text-[11px] leading-5 text-[#737b9b]">
                      Einstellungen für Beitritte verwalten
                    </p>
                    <StyledButton
                        variant="secondary"
                        size="sm"
                        rightIcon={<ChevronRight className="h-4 w-4" />}
                        onClick={() => navigate(`/servers/${guildId}/modules/roles/autorole`)}
                    >
                      Konfigurieren
                    </StyledButton>
                  </div>
                </div>
              </SettingsCard>

              {/* Reaction roles */}
              <SettingsCard
                  size="sm"
                  header={
                    <div className="flex w-full items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#a78bfa]/15 bg-[#a78bfa]/[0.07] text-[#b8a2ff]">
                          <Sparkles className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-[#e2e5f5]">Reaction Roles</h3>
                          <p className="mt-1 text-xs leading-5 text-[#858baa]">
                            Stelle Rollen über Discord-Buttons oder Auswahlmenüs bereit.
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md border border-[#34395b] bg-[#191d36] px-2 py-1 text-[10px] font-semibold tabular-nums text-[#aeb4d1]">
                  {panels.length} {panels.length === 1 ? 'Panel' : 'Panels'}
                </span>
                    </div>
                  }
              >
                <div className="mt-3 space-y-2.5">
                  {panels.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#34395b] bg-[#0c1020]/60 px-4 py-7 text-center">
                        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#a78bfa]/10 text-[#b8a2ff]">
                          <MessageSquare className="h-5 w-5" />
                        </div>
                        <p className="mt-3 text-sm font-medium text-[#c5c9dc]">Noch keine Panels vorhanden</p>
                        <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-[#737b9b]">
                          Erstelle ein Panel, damit Mitglieder ihre Rollen selbst auswählen können.
                        </p>
                      </div>
                  ) : (
                      <div className="max-h-[244px] space-y-2 overflow-y-auto pr-1">
                        {panels.map((panel) => {
                          const roleEntries = (panel as any).entries;
                          const roleCount = Array.isArray(roleEntries) ? roleEntries.length : 0;

                          return (
                              <div
                                  key={panel.message_id}
                                  className="flex min-w-0 items-center gap-3 rounded-xl border border-[#292e49] bg-[#0c1020]/70 p-3 transition-colors hover:border-[#3a4062]"
                              >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#a78bfa]/10 text-[#b8a2ff]">
                                  <MessageSquare className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-medium text-[#dce0ef]">
                                    {panel.embed_title || 'Unbenanntes Panel'}
                                  </p>
                                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#7e86a5]">
                                    <span>{panel.style === 'buttons' ? 'Buttons' : 'Select-Menü'}</span>
                                    <span className="text-[#4d5472]">·</span>
                                    <span>{roleCount} {roleCount === 1 ? 'Rolle' : 'Rollen'}</span>
                                  </div>
                                </div>
                                <span className="shrink-0 rounded-md border border-emerald-500/15 bg-emerald-500/[0.06] px-2 py-1 text-[10px] font-medium text-emerald-300">
                          Aktiv
                        </span>
                              </div>
                          );
                        })}
                      </div>
                  )}

                  <div className="flex items-center justify-between gap-3 border-t border-[#292e49] pt-3">
                    <p className="text-[11px] leading-5 text-[#737b9b]">
                      Panels und Rollenoptionen verwalten
                    </p>
                    <StyledButton
                        variant="secondary"
                        size="sm"
                        rightIcon={<ChevronRight className="h-4 w-4" />}
                        onClick={() => navigate(`/servers/${guildId}/modules/roles/reactionroles`)}
                    >
                      Verwalten
                    </StyledButton>
                  </div>
                </div>
              </SettingsCard>
            </div>
        )}

        <div className="flex items-start gap-3 rounded-xl border border-[#292e49] bg-[#111428]/70 px-4 py-3">
          <Settings2 className="mt-0.5 h-4 w-4 shrink-0 text-[#858baa]" />
          <p className="text-xs leading-5 text-[#858baa]">
            <span className="font-medium text-[#b9bfd7]">Hinweis:</span> Bei automatischer Rollenvergabe muss die Bot-Rolle in der Discord-Rollenhierarchie oberhalb der Rollen liegen, die Astra vergeben soll.
          </p>
        </div>
      </div>
  );
};

export default RolesModulePage;
