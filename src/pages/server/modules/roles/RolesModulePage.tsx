import React, { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { UserPlus, LayoutPanelTop, LayoutDashboard, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { SettingsCard } from '@/components/ui/SettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { cn } from '@/lib/utils';

// Diese werden wir gleich erstellen
import { AutoroleTab } from './AutoroleTab';
import { ReactionRolesTab } from './ReactionRolesTab';

export const RolesModulePage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';
  const { user } = useAuth();

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  if (!guildId || !user) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#7de3ff]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#4b46c8]/15 border border-[#4b46c8]/30">
          <UserPlus className="h-6 w-6 text-[#7de3ff]" />
        </div>
        <div>
          <h1 className="text-[1.4rem] font-bold text-white leading-tight">Rollen-Management</h1>
          <p className="text-[0.9rem] text-[#9fa8c8] mt-0.5">
            Konfiguriere automatische Rollen und Reaction-Role Panels für deinen Server.
          </p>
        </div>
      </div>

      <div className="flex border-b border-[#2a2f45]">
        <button
          onClick={() => handleTabChange('overview')}
          className={cn(
            "px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px",
            activeTab === 'overview' ? "border-[#7de3ff] text-white" : "border-transparent text-[#9fa8c8] hover:text-white"
          )}
        >
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4" />
            Übersicht
          </div>
        </button>
        <button
          onClick={() => handleTabChange('autorole')}
          className={cn(
            "px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px",
            activeTab === 'autorole' ? "border-[#7de3ff] text-white" : "border-transparent text-[#9fa8c8] hover:text-white"
          )}
        >
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4" />
            Autorole
          </div>
        </button>
        <button
          onClick={() => handleTabChange('reactionroles')}
          className={cn(
            "px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px",
            activeTab === 'reactionroles' ? "border-[#7de3ff] text-white" : "border-transparent text-[#9fa8c8] hover:text-white"
          )}
        >
          <div className="flex items-center gap-2">
            <LayoutPanelTop className="w-4 h-4" />
            Reactionroles
          </div>
        </button>
      </div>

      <div className="mt-6">
        {activeTab === 'overview' && (
          <div className="grid gap-6 md:grid-cols-2">
            <SettingsCard
              title="Autorole"
              description="Weise neuen Mitgliedern oder Bots automatisch Rollen zu, wenn sie dem Server beitreten."
            >
              <div className="mt-4">
                <StyledButton variant="secondary" className="w-full" onClick={() => handleTabChange('autorole')}>
                  Konfigurieren
                </StyledButton>
              </div>
            </SettingsCard>

            <SettingsCard
              title="Reactionroles"
              description="Erstelle interaktive Nachrichten mit Buttons oder Auswahlmenüs, über die Nutzer sich selbst Rollen geben können."
            >
              <div className="mt-4">
                <StyledButton variant="secondary" className="w-full" onClick={() => handleTabChange('reactionroles')}>
                  Verwalten
                </StyledButton>
              </div>
            </SettingsCard>
          </div>
        )}

        {activeTab === 'autorole' && (
          <AutoroleTab guildId={guildId} userId={user.id} />
        )}

        {activeTab === 'reactionroles' && (
          <ReactionRolesTab guildId={guildId} userId={user.id} />
        )}
      </div>
    </div>
  );
};

export default RolesModulePage;
