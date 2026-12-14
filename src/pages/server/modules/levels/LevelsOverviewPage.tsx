import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight, ChevronRight, MessageSquareText, Settings2,
  ShieldCheck, Sparkles, Trophy, UserPlus, Zap,
} from 'lucide-react';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';

const OverviewAction: React.FC<{
  to: string;
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  description: string;
  accent: 'purple' | 'cyan';
}> = ({ to, icon, eyebrow, title, description, accent }) => {
  const colors = accent === 'purple'
      ? {
        icon: 'border-[#4b46c8]/30 bg-[#4b46c8]/15 text-[#aaa5ff]',
        hover: 'group-hover:border-[#625cf0]/50',
        glow: 'group-hover:shadow-[0_12px_35px_rgba(75,70,200,0.12)]',
      }
      : {
        icon: 'border-[#7de3ff]/25 bg-[#7de3ff]/10 text-[#7de3ff]',
        hover: 'group-hover:border-[#7de3ff]/40',
        glow: 'group-hover:shadow-[0_12px_35px_rgba(125,227,255,0.08)]',
      };

  return (
      <Link
          to={to}
          className={`group block rounded-2xl border border-[#2a2f45] bg-[#171a2a]/65 p-5 transition-all duration-200 hover:-translate-y-0.5 ${colors.hover} ${colors.glow}`}
      >
        <div className="flex items-start gap-4">
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${colors.icon}`}>
            {icon}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#727b9e]">{eyebrow}</p>
            <h3 className="mt-1 flex items-center gap-2 font-semibold text-white">
              {title}
              <ArrowRight className="h-4 w-4 text-[#737b9c] transition-transform group-hover:translate-x-1 group-hover:text-white" />
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#8a90ad]">{description}</p>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-[#2a2f45] pt-3 text-xs font-medium text-[#aeb5d0]">
          <span>Bereich öffnen</span>
          <ChevronRight className="h-4 w-4 text-[#697293] transition-transform group-hover:translate-x-1" />
        </div>
      </Link>
  );
};

const LevelsOverviewPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();

  return (
      <div className="space-y-6 pb-10">
        <SettingsPageHeader
            heading="Levelsystem"
            description="Belohne Aktivität, motiviere deine Community und verwalte den Fortschritt deiner Mitglieder."
            backTo={`/servers/${guildId}/modules`}
            backLabel="Modulübersicht"
        />

        <section className="relative overflow-hidden rounded-2xl border border-[#4b46c8]/30 bg-gradient-to-br from-[#24204b] via-[#191b32] to-[#151a2a] p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-[#4b46c8]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-[#7de3ff]/[0.08] blur-3xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#aaa5ff]/20 bg-[#aaa5ff]/10 px-3 py-1.5 text-xs font-semibold text-[#c7c3ff]">
                <Sparkles className="h-3.5 w-3.5" />
                ASTRA COMMUNITY
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Aktivität, die sich lohnt.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#b0b6d0] sm:text-base">
                Richte dein Levelsystem ein, definiere XP-Boni und belohne Mitglieder mit individuellen Rollen.
              </p>
            </div>
            <div className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.04] text-[#aaa5ff] sm:flex">
              <Trophy className="h-12 w-12" strokeWidth={1.4} />
            </div>
          </div>
        </section>

        <div className="flex items-center gap-3">
          <div className="h-6 w-1 rounded-full bg-[#7de3ff]" />
          <div>
            <h2 className="font-semibold text-white">Verwaltung</h2>
            <p className="text-xs text-[#7c83a8]">Wähle den Bereich, den du konfigurieren möchtest.</p>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <OverviewAction
              to={`/servers/${guildId}/modules/levels/settings`}
              icon={<Settings2 className="h-5 w-5" />}
              eyebrow="Konfiguration"
              title="Einstellungen"
              description="Aktiviere das Levelsystem, passe XP-Boost und Multiplikator an und bearbeite Kanaltyp sowie Level-Nachricht."
              accent="purple"
          />
          <OverviewAction
              to={`/servers/${guildId}/modules/levels/roles`}
              icon={<UserPlus className="h-5 w-5" />}
              eyebrow="Belohnungen"
              title="Level-Rollen"
              description="Lege fest, welche Discord-Rollen Mitglieder beim Erreichen bestimmter Level automatisch erhalten."
              accent="cyan"
          />
        </div>

        <SettingsCard>
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7de3ff]/20 bg-[#7de3ff]/[0.08] text-[#7de3ff]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Einrichtung in zwei Schritten</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#8a90ad]">
                Aktiviere zuerst das Levelsystem und konfiguriere deine XP-Einstellungen. Anschließend kannst du Level-Rollen hinzufügen, um Fortschritt direkt zu belohnen.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#aeb5d0]">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a2f45] bg-[#171a2a]/70 px-3 py-2">
                <Zap className="h-3.5 w-3.5 text-[#aaa5ff]" /> XP konfigurieren
              </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a2f45] bg-[#171a2a]/70 px-3 py-2">
                <UserPlus className="h-3.5 w-3.5 text-[#7de3ff]" /> Rollen zuweisen
              </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a2f45] bg-[#171a2a]/70 px-3 py-2">
                <MessageSquareText className="h-3.5 w-3.5 text-[#aaa5ff]" /> Nachrichten anpassen
              </span>
              </div>
            </div>
          </div>
        </SettingsCard>
      </div>
  );
};

export default LevelsOverviewPage;
