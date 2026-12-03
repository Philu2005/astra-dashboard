import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { SettingsCard } from '@/components/ui/SettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { cn } from '@/lib/utils';

// Sub-Tabs imports (not needed here anymore, but keeping for reference if needed)
// import { AutoroleTab } from './AutoroleTab';
// import { ReactionRolesTab } from './ReactionRolesTab';

export const RolesModulePage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  if (!guildId || !user) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#7de3ff]" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <SettingsCard
          size="sm"
          title="Autorole"
          description="Weise neuen Mitgliedern oder Bots automatisch Rollen zu, wenn sie dem Server beitreten."
        >
          <div className="mt-2">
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

        <SettingsCard
          size="sm"
          title="Reactionroles"
          description="Erstelle interaktive Nachrichten mit Buttons oder Auswahlmenüs, über die Nutzer sich selbst Rollen geben können."
        >
          <div className="mt-2">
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
