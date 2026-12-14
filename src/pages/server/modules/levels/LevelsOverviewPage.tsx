import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { LayoutDashboard, Settings2, UserPlus, Sparkles, ArrowRight } from 'lucide-react';

const LevelsOverviewPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Levelsystem"
        description="Aktiviere das Levelsystem, passe XP‑Boost & Nachrichten an und verwalte Level‑Rollen."
        backTo={`/servers/${guildId}/modules`}
        backLabel="Modulübersicht"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <SettingsCard>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#4b46c8]/15 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-[#aaa5ff]" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-[1.02rem] font-semibold text-white">Einstellungen</h3>
              <p className="text-sm text-[#8a90ad] mt-1.5">Schalte das Levelsystem an/aus, setze XP‑Boost, Multiplikator, Nachricht und Kanaltyp.</p>
              <div className="mt-4">
                <Link to={`/servers/${guildId}/modules/levels/settings`} className="inline-flex items-center gap-2 text-[0.92rem] text-[#c1c7de] hover:text-white">
                  <Settings2 className="w-4 h-4" />
                  Einstellungen öffnen
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </SettingsCard>

        <SettingsCard>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#7de3ff]/10 flex items-center justify-center shrink-0">
              <UserPlus className="w-5 h-5 text-[#7de3ff]" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-[1.02rem] font-semibold text-white">Level‑Rollen</h3>
              <p className="text-sm text-[#8a90ad] mt-1.5">Vergib Rollen automatisch, sobald Mitglieder bestimmte Level erreichen.</p>
              <div className="mt-4">
                <Link to={`/servers/${guildId}/modules/levels/roles`} className="inline-flex items-center gap-2 text-[0.92rem] text-[#c1c7de] hover:text-white">
                  <UserPlus className="w-4 h-4" />
                  Rollen verwalten
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </SettingsCard>
      </div>
    </div>
  );
};

export default LevelsOverviewPage;
