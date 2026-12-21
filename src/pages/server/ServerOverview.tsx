import React, { useState, useEffect, useCallback } from 'react';
import { useServerContext } from '@/contexts/ServerContext';
import { useAuth } from '@/contexts/AuthContext';
import { Users, MessageSquare, Mic, ArrowRight, Clock, User, Globe, ChevronRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { modulesRegistry } from '@/modules/registry';
import { fetchAllUpdates } from '@/services/updates-api';
import type { UpdateEntry } from '@/data/updates/types';
import { apiClient } from '@/lib/api-client';
import { serverStatsApi, type ServerStats30d } from '@/services/server-stats-api';

// --- Info Card ---
const InfoCard: React.FC<{ title: string; value: React.ReactNode; icon: React.ElementType }> = ({ title, value, icon: Icon }) => (
  <div className="bg-[linear-gradient(180deg,#151828_0%,#121524_100%)] border border-[#2e334a] rounded-[1.05rem] p-4 sm:p-5 shadow-astra">
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#161a30] border border-[#2a2f45] flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#c6cbdf]" />
      </div>
      <div className="min-w-0">
        <p className="text-[0.78rem] sm:text-[0.82rem] text-[#8d92a8]">{title}</p>
        <p className="text-[1.05rem] sm:text-[1.2rem] font-semibold text-white truncate">{value}</p>
      </div>
    </div>
  </div>
);

// --- Quick Access Card ---
const QuickAccessCard: React.FC<{
  name: string;
  description: string;
  icon: React.ElementType;
  to: string;
}> = ({ name, description, icon: Icon, to }) => (
  <Link
    to={to}
    className="group bg-[linear-gradient(180deg,#151828_0%,#121524_100%)] border border-[#2e334a] rounded-[1.05rem] p-3 sm:p-4 shadow-astra hover:border-[#4b46c8]/40 transition-all duration-200"
  >
    <div className="flex items-start gap-3">
      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#161a30] border border-[#2a2f45] flex items-center justify-center shrink-0 group-hover:border-[#4b46c8]/30 transition-colors">
        <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-[#9ea7c6] group-hover:text-[#7de3ff] transition-colors" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h3 className="text-[0.9rem] sm:text-[0.95rem] font-semibold text-white group-hover:text-[#7de3ff] transition-colors truncate">
            {name}
          </h3>
          <ArrowRight className="w-4 h-4 text-[#555a73] group-hover:text-[#7de3ff] transition-colors shrink-0" />
        </div>
        <p className="text-[0.78rem] sm:text-[0.82rem] text-[#6b7194] mt-0.5 line-clamp-2">{description}</p>
      </div>
    </div>
  </Link>
);

// --- Changelog Entry Type ---
interface ServerChangelogEntry {
  id: number;
  module: string;
  action: string;
  description: string;
  user_id: string;
  created_at: string;
}

// --- Server Changelog Section ---
const ServerChangelog: React.FC<{ guildId: string }> = ({ guildId }) => {
  const [entries, setEntries] = useState<ServerChangelogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiClient.get(`/changelog/${guildId}?limit=10`)
      .then(async (res) => {
        if (!res.ok || cancelled) { setLoading(false); return; }
        const data = await res.json();
        if (!cancelled && Array.isArray(data.entries)) setEntries(data.entries);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [guildId]);

  if (loading) {
    return (
      <div className="text-[0.85rem] text-[#6b7194] py-4 text-center">Änderungen werden geladen…</div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="text-[0.85rem] text-[#6b7194] py-4 text-center">Noch keine Änderungen protokolliert.</div>
    );
  }

  return (
    <div className="space-y-2">
      {entries.map((e) => (
        <div key={e.id} className="flex items-start gap-3 px-3 py-2.5 rounded-lg bg-[#0e1120]/60 border border-[#2a2f45]/40">
          <Clock className="w-4 h-4 text-[#555a73] mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[0.85rem] text-[#c1c7de]">{e.description}</p>
            <div className="flex items-center gap-2 mt-1 text-[0.75rem] text-[#555a73]">
              <span className="px-1.5 py-0.5 rounded bg-[#1a1d35] text-[#8288a5] text-[0.72rem]">{e.module}</span>
              <span>{new Date(e.created_at).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// --- Global Updates Section ---
const GlobalUpdates: React.FC = () => {
  const [latestUpdates, setLatestUpdates] = useState<UpdateEntry[]>([]);

  useEffect(() => {
    fetchAllUpdates().then(all => setLatestUpdates(all.slice(0, 3))).catch(console.error);
  }, []);

  return (
    <div className="space-y-2">
      {latestUpdates.map((update) => (
        <Link
          key={update.id}
          to={`/updates/${update.id}`}
          className="flex items-start gap-3 px-3 py-2.5 rounded-lg bg-[#0e1120]/60 border border-[#2a2f45]/40 hover:border-[#4b46c8]/30 transition-colors group"
        >
          <Globe className="w-4 h-4 text-[#4b46c8] mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[0.85rem] text-[#c1c7de] group-hover:text-white transition-colors">{update.title}</p>
            <div className="flex items-center gap-2 mt-1 text-[0.75rem] text-[#555a73]">
              <span className="px-1.5 py-0.5 rounded bg-[#1a1d35] text-[#7de3ff] text-[0.72rem]">{update.category}</span>
              <span>{update.date}</span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#555a73] group-hover:text-[#7de3ff] transition-colors shrink-0 mt-0.5" />
        </Link>
      ))}
      <Link to="/updates" className="block text-center text-[0.82rem] text-[#4b46c8] hover:text-[#7de3ff] transition-colors mt-2">
        Alle Updates anzeigen →
      </Link>
    </div>
  );
};

// --- Helper: Voice-Minuten formatieren ---
const formatVoiceTime = (minutes: number): string => {
  if (minutes < 60) return `${minutes} Min.`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return `${h.toLocaleString('de-DE')} Std.`;
  return `${h.toLocaleString('de-DE')} Std. ${m} Min.`;
};

// --- Main ---
export const ServerOverview: React.FC = () => {
  const { selectedServer } = useServerContext();
  const { guildId } = useParams();
  const { user } = useAuth();
  const [stats, setStats] = useState<ServerStats30d | null>(null);

  useEffect(() => {
    if (!guildId || !user) return;
    serverStatsApi.getStats30d(guildId, user.id)
      .then(setStats)
      .catch(() => {});
  }, [guildId, user]);

  if (!selectedServer) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          {selectedServer.icon ? (
            <img src={selectedServer.icon} alt={selectedServer.name} className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl object-cover border border-white/10 shadow-astra-glow shrink-0" />
          ) : (
            <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-astra-purple text-white font-bold flex items-center justify-center border border-white/10 shadow-astra-glow shrink-0 text-sm sm:text-base">
              {selectedServer.initials}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-[1.2rem] sm:text-[1.6rem] font-bold tracking-[-0.01em] truncate">{selectedServer.name}</h1>
            <p className="text-[#8d92a8] text-[0.82rem] sm:text-[0.92rem]">Serverübersicht</p>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <InfoCard
          title="Mitglieder"
          value={(stats?.members ?? selectedServer.memberCount).toLocaleString('de-DE')}
          icon={Users}
        />
        <InfoCard
          title="Nachrichten (30 Tage)"
          value={stats ? stats.messages_30d.toLocaleString('de-DE') : '–'}
          icon={MessageSquare}
        />
        <InfoCard
          title="Voice-Zeit (30 Tage)"
          value={stats ? formatVoiceTime(stats.voice_minutes_30d) : '–'}
          icon={Mic}
        />
      </div>

      {/* Quick Access – gezielte Tabs (keine Übersichtsseiten) */}
      <div>
        <h2 className="text-[1rem] sm:text-[1.12rem] font-semibold text-white mb-3">Schnellzugriff – Module</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Rollen-Management & Moderation: direkte Tabs */}
          {guildId && (
            <>
              {/* Moderation → Automod */}
              <QuickAccessCard
                key="moderation-automod"
                name="Automod"
                description="Regeln verwalten und automatische Moderation konfigurieren."
                icon={
                  modulesRegistry
                    .find((m) => m.key === 'moderation')
                    ?.subpages?.find((s) => s.id === 'automod')?.icon || MessageSquare
                }
                to={`/servers/${guildId}/modules/moderation/automod`}
              />
              {/* Moderation → Modlog */}
              <QuickAccessCard
                key="moderation-modlog"
                name="Modlog"
                description="Events & Logs für Moderationsaktionen einsehen."
                icon={
                  modulesRegistry
                    .find((m) => m.key === 'moderation')
                    ?.subpages?.find((s) => s.id === 'modlog')?.icon || MessageSquare
                }
                to={`/servers/${guildId}/modules/moderation/modlog`}
              />
              <QuickAccessCard
                key="roles-reactionroles"
                name="Reactionroles"
                description="Erstelle und verwalte Reaction-Role Panels."
                icon={modulesRegistry.find((m) => m.key === 'roles')?.subpages?.find((s) => s.id === 'reactionroles')?.icon || MessageSquare}
                to={`/servers/${guildId}/modules/roles/reactionroles`}
              />
              <QuickAccessCard
                key="roles-autorole"
                name="Autoroles"
                description="Automatische Rollenzuweisungen konfigurieren."
                icon={modulesRegistry.find((m) => m.key === 'roles')?.subpages?.find((s) => s.id === 'autorole')?.icon || Users}
                to={`/servers/${guildId}/modules/roles/autorole`}
              />
            </>
          )}
        </div>
      </div>

      {/* Changelogs – two columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Server Changelog */}
        <div className="bg-[linear-gradient(180deg,#151828_0%,#121524_100%)] border border-[#2e334a] rounded-[1.05rem] p-4 sm:p-5 shadow-astra">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-[#9ea7c6]" />
            <h2 className="text-[0.95rem] font-semibold text-white">Letzte Änderungen</h2>
            <span className="text-[0.72rem] px-1.5 py-0.5 rounded bg-[#1a1d35] text-[#8288a5] ml-auto">Server</span>
          </div>
          {guildId && <ServerChangelog guildId={guildId} />}
        </div>

        {/* Global Updates */}
        <div className="bg-[linear-gradient(180deg,#151828_0%,#121524_100%)] border border-[#2e334a] rounded-[1.05rem] p-4 sm:p-5 shadow-astra">
          <div className="flex items-center gap-2 mb-3">
            <Globe className="w-4 h-4 text-[#4b46c8]" />
            <h2 className="text-[0.95rem] font-semibold text-white">Astra Updates</h2>
            <span className="text-[0.72rem] px-1.5 py-0.5 rounded bg-[#1a1d35] text-[#7de3ff] ml-auto">Global</span>
          </div>
          <GlobalUpdates />
        </div>
      </div>
    </div>
  );
};

export default ServerOverview;
