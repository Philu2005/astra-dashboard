import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, Users, Bot, User, CheckCircle2, XCircle, Hash, MessageSquare, ChevronRight, Sparkles, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { rolesApi, type AutoroleConfig, type ReactionRolePanel } from '@/services/roles-api';
import { cn } from '@/lib/utils';

export const RolesModulePage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [autorole, setAutorole] = useState<AutoroleConfig | null>(null);
  const [panels, setPanels] = useState<ReactionRolePanel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!guildId || !user) return;
    setLoading(true);
    Promise.allSettled([
      rolesApi.getAutorole(guildId, user.id),
      rolesApi.getReactionRoles(guildId, user.id),
    ]).then(([arResult, rrResult]) => {
      if (arResult.status === 'fulfilled') setAutorole(arResult.value);
      if (rrResult.status === 'fulfilled') setPanels(rrResult.value.panels || []);
    }).finally(() => setLoading(false));
  }, [guildId, user]);

  if (!guildId || !user) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#7de3ff]" />
      </div>
    );
  }

  const joinEnabled = autorole?.join_role?.enabled ?? false;
  const botEnabled = autorole?.bot_role?.enabled ?? false;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 max-w-[900px]">
        {/* Autorole Card */}
        <SettingsCard
          size="sm"
          header={
            <div className="flex items-center justify-between w-full">
              <div>
                <h3 className="text-[#c1c7de] font-medium flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#7de3ff]" />
                  Autorole
                </h3>
                <p className="text-[#8a90ad] text-sm mt-1">
                  Automatische Rollenvergabe bei Server-Beitritt.
                </p>
              </div>
            </div>
          }
        >
          <div className="space-y-3 mt-2">
            {loading ? (
              <div className="flex items-center gap-2 py-4 justify-center text-[#6b7194]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Laden…</span>
              </div>
            ) : (
              <>
                {/* Mitglieder-Autorole */}
                <div className="flex items-center gap-3 rounded-lg bg-[#0d1017] border border-[#2a2f45]/60 px-3 py-2.5">
                  <div className={cn(
                    'h-8 w-8 rounded-lg flex items-center justify-center shrink-0',
                    joinEnabled ? 'bg-emerald-500/10 text-emerald-400' : 'bg-[#1a1d35] text-[#555a73]'
                  )}>
                    <User className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[0.82rem] font-medium text-[#c1c7de]">Mitglieder</span>
                      {joinEnabled ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-[#555a73]" />
                      )}
                    </div>
                    <p className="text-[0.75rem] text-[#6b7194] truncate">
                      {joinEnabled && autorole?.join_role?.role_name
                        ? `@${autorole.join_role.role_name}`
                        : 'Nicht konfiguriert'}
                    </p>
                  </div>
                </div>

                {/* Bot-Autorole */}
                <div className="flex items-center gap-3 rounded-lg bg-[#0d1017] border border-[#2a2f45]/60 px-3 py-2.5">
                  <div className={cn(
                    'h-8 w-8 rounded-lg flex items-center justify-center shrink-0',
                    botEnabled ? 'bg-blue-500/10 text-blue-400' : 'bg-[#1a1d35] text-[#555a73]'
                  )}>
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[0.82rem] font-medium text-[#c1c7de]">Bots</span>
                      {botEnabled ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-[#555a73]" />
                      )}
                    </div>
                    <p className="text-[0.75rem] text-[#6b7194] truncate">
                      {botEnabled && autorole?.bot_role?.role_name
                        ? `@${autorole.bot_role.role_name}`
                        : 'Nicht konfiguriert'}
                    </p>
                  </div>
                </div>
              </>
            )}

            <StyledButton
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => navigate(`/servers/${guildId}/modules/roles/autorole`)}
            >
              Konfigurieren
            </StyledButton>
          </div>
        </SettingsCard>

        {/* Reactionroles Card */}
        <SettingsCard
          size="sm"
          header={
            <div className="flex items-center justify-between w-full">
              <div>
                <h3 className="text-[#c1c7de] font-medium flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#a78bfa]" />
                  Reactionroles
                </h3>
                <p className="text-[#8a90ad] text-sm mt-1">
                  Interaktive Rollen-Panels mit Buttons oder Menüs.
                </p>
              </div>
              {!loading && panels.length > 0 && (
                <span className="text-[0.72rem] font-semibold text-[#555a73] bg-[#1a1d35] px-2 py-0.5 rounded-md shrink-0">
                  {panels.length} {panels.length === 1 ? 'Panel' : 'Panels'}
                </span>
              )}
            </div>
          }
        >
          <div className="space-y-3 mt-2">
            {loading ? (
              <div className="flex items-center gap-2 py-4 justify-center text-[#6b7194]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Laden…</span>
              </div>
            ) : panels.length === 0 ? (
              <div className="rounded-lg bg-[#0d1017] border border-[#2a2f45]/60 px-3 py-4 text-center">
                <p className="text-[0.82rem] text-[#6b7194]">Noch keine Panels erstellt.</p>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1 scrollbar-thin">
                {panels.map((panel) => (
                  <div
                    key={panel.message_id}
                    className="flex items-center gap-2.5 rounded-lg bg-[#0d1017] border border-[#2a2f45]/60 px-3 py-2 group hover:border-[#3a3f55] transition-colors"
                  >
                    <div className="h-7 w-7 rounded-md bg-violet-500/10 text-violet-400 flex items-center justify-center shrink-0">
                      <MessageSquare className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[0.8rem] font-medium text-[#c1c7de] truncate">
                        {panel.embed_title || 'Unbenanntes Panel'}
                      </p>
                      <div className="flex items-center gap-2 text-[0.7rem] text-[#555a73]">
                        <span className="capitalize">{panel.style === 'buttons' ? 'Buttons' : 'Menü'}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[#3a3f55] group-hover:text-[#6b7194] transition-colors shrink-0" />
                  </div>
                ))}
              </div>
            )}

            <StyledButton
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => navigate(`/servers/${guildId}/modules/roles/reactionroles`)}
            >
              Verwalten
            </StyledButton>
          </div>
        </SettingsCard>
      </div>
    </div>
  );
};

export default RolesModulePage;
