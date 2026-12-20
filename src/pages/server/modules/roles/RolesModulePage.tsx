import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  Bot,
  ArrowRight,
  Hash,
  Loader2,
  MessageSquare,
  Settings2,
  Shield,
  Sparkles,
  UserRound,
  Users,
} from 'lucide-react';

import { useAuth } from '@/contexts/AuthContext';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import {
  rolesApi,
  type AutoroleConfig,
  type ReactionRolePanel,
} from '@/services/roles-api';
import { cn } from '@/lib/utils';

type StatusTone = 'success' | 'inactive' | 'info';

/* ── Sub-Components (reference style) ─────────────────────────── */
interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend: 'active' | 'warning' | 'neutral';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, trend }) => (
  <div className="relative overflow-hidden rounded-2xl border border-[#2d3246] bg-[#141728] p-5 shadow-sm transition-all hover:border-[#3a4060]">
    <div className="flex items-start justify-between">
      <div
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-xl border',
          trend === 'active'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : trend === 'warning'
              ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
              : 'bg-[#1a1f33] border-[#2a2f45] text-[#8b8fad]',
        )}
      >
        {icon}
      </div>
    </div>
    <div className="mt-4">
      <p className="text-lg font-semibold leading-tight text-white">{value}</p>
      <p className="mt-1 text-[0.75rem] font-medium uppercase tracking-wider text-[#8b8fad]">{label}</p>
    </div>
    <div
      className={cn(
        'absolute -bottom-2 -right-2 h-12 w-12 rounded-full blur-2xl opacity-20',
        trend === 'active' ? 'bg-emerald-500' : trend === 'warning' ? 'bg-amber-500' : 'bg-astra-purple',
      )}
    />
  </div>
);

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
          <span className="inline-flex items-center gap-2 text-[10px] font-semibold">
            <span
              className={cn(
                'h-3 w-3 shrink-0 rounded-full',
                enabled
                  ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
                  : 'bg-[#3a3d5a] shadow-transparent',
              )}
            />
            <span className={enabled ? 'text-emerald-300' : 'text-[#7b829f]'}>
              {enabled ? 'Aktiv' : 'Inaktiv'}
            </span>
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
      <div className="space-y-4 pb-8">
        <SettingsPageHeader
          heading="Rollenverwaltung"
          description="Verwalte automatische Rollenvergaben und interaktive Rollen-Panels zentral an einem Ort."
          backTo={`/servers/${guildId}/modules`}
          backLabel="Modulübersicht"
        />

        {/* Quick Stats (reference style) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Aktive Autoroles"
            value={loading ? '—' : `${enabledAutoroles}/2`}
            icon={<Shield className="h-5 w-5" />}
            trend={enabledAutoroles > 0 ? 'active' : 'neutral'}
          />
          <StatCard
            label="Reaction-Role-Panels"
            value={loading ? '—' : panels.length}
            icon={<MessageSquare className="h-5 w-5" />}
            trend={panels.length > 0 ? 'active' : 'neutral'}
          />
          <StatCard
            label="Rollenoptionen"
            value={loading ? '—' : panelRoleCount}
            icon={<Users className="h-5 w-5" />}
            trend={panelRoleCount > 0 ? 'active' : 'neutral'}
          />
        </div>

        {/* Status Section (unified) */}
        <SettingsCard
          size="sm"
          header={
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-astra-accent" />
              <span className="font-medium text-[#dbe3ff]">Modul-Status</span>
            </div>
          }
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between rounded-xl border border-[#2a2d4a] bg-[#0f111d] p-4">
              <div className="flex items-center gap-3">
                <span className={cn('h-3 w-3 rounded-full shrink-0', enabledAutoroles > 0 ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'bg-[#3a3d5a] shadow-transparent')} />
                <div>
                  <p className="text-[0.85rem] font-medium text-white">Automatische Rollen</p>
                  <p className="text-[0.85rem] text-[#8b8fad]">{enabledAutoroles > 0 ? `${enabledAutoroles}/2 aktiv` : 'Derzeit keine Autoroles aktiv.'}</p>
                </div>
              </div>
              <Link
                to={`/servers/${guildId}/modules/roles/autorole`}
                className="ml-4 flex items-center gap-1 whitespace-nowrap text-[0.85rem] font-medium text-astra-purple hover:text-astra-purple/80"
              >
                Konfigurieren <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#2a2d4a] bg-[#0f111d] p-4">
              <div className="flex items-center gap-3">
                <span className={cn('h-3 w-3 rounded-full shrink-0', panels.length > 0 ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]')} />
                <div>
                  <p className="text-[0.85rem] font-medium text-white">Reaction-Role-Panels</p>
                  <p className="text-[0.85rem] text-[#8b8fad]">{panels.length > 0 ? `${panels.length} Panel(s) verfügbar.` : 'Keine Panels konfiguriert.'}</p>
                </div>
              </div>
              <Link
                to={`/servers/${guildId}/modules/roles/reactionroles`}
                className="ml-4 flex items-center gap-1 whitespace-nowrap text-[0.85rem] font-medium text-astra-purple hover:text-astra-purple/80"
              >
                Verwalten <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </SettingsCard>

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
                rightIcon={<ArrowRight className="h-4 w-4" />}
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
                        <span className="inline-flex shrink-0 items-center gap-2 text-[10px] font-medium text-emerald-300">
                                  <span className="h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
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
                rightIcon={<ArrowRight className="h-4 w-4" />}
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
