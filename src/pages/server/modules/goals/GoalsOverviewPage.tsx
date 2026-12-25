import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Activity, ArrowRight, Clock3, Settings, Target, Trophy } from 'lucide-react';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { goalsApi, type CommunityGoal } from '@/services/goals-api';
import { cn } from '@/lib/utils';

const dateLabel = (value: number | string) => {
    const numeric = Number(value);
    const date = new Date(Number.isFinite(numeric) && numeric > 0 ? (numeric < 1e12 ? numeric * 1000 : numeric) : value);
    return Number.isNaN(date.getTime()) ? 'Unbekannt' : date.toLocaleDateString('de-DE', { day: '2-digit', month: 'short', year: 'numeric' });
};

const GoalsOverviewPage: React.FC = () => {
    const { guildId } = useParams<{ guildId: string }>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [goals, setGoals] = useState<CommunityGoal[]>([]);

    useEffect(() => {
        let mounted = true;
        const load = async () => {
            if (!guildId) return;
            setLoading(true); setError(null);
            try {
                const response = await goalsApi.getGoals(guildId, true);
                if (mounted) setGoals(response.goals || []);
            } catch (err) {
                if (mounted) setError(err instanceof Error ? err.message : 'Community Goals konnten nicht geladen werden.');
            } finally { if (mounted) setLoading(false); }
        };
        void load();
        return () => { mounted = false; };
    }, [guildId]);

    const stats = useMemo(() => ({
        total: goals.length,
        active: goals.filter((goal) => goal.status === 'active' || (goal.active && !goal.finished)).length,
        paused: goals.filter((goal) => goal.status === 'paused' || (!goal.active && !goal.finished)).length,
        finished: goals.filter((goal) => goal.finished).length,
        completed: goals.filter((goal) => goal.status === 'completed').length,
    }), [goals]);
    const activeGoals = goals.filter((goal) => goal.active && !goal.finished).slice(0, 5);

    return (
        <div className="space-y-5 pb-8">
            <SettingsPageHeader heading="Community Goals" description="Gemeinsam Ziele erreichen – mit dauerhaftem Fortschritts- und Abschlussarchiv." backTo={`/servers/${guildId}/modules`} backLabel="Modulübersicht" />
            {loading ? <div className="flex h-64 items-center justify-center rounded-2xl border border-[#2a2f45] bg-[#131625]"><div className="flex flex-col items-center gap-3"><div className="h-8 w-8 animate-spin rounded-full border-2 border-astra-purple border-t-transparent" /><span className="text-[#8b8fad] text-[0.82rem]">Community Goals werden geladen …</span></div></div> : error ? <SettingsCard><div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</div></SettingsCard> : (
                <>
                    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                        <StatCard label="Gesamt" value={stats.total} icon={<Target />} tone="purple" />
                        <StatCard label="Aktiv" value={stats.active} icon={<Activity />} tone="cyan" />
                        <StatCard label="Pausiert" value={stats.paused} icon={<Clock3 />} tone="amber" />
                        <StatCard label="Archiviert" value={stats.finished} icon={<Trophy />} tone="green" />
                    </div>
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
                        <SettingsCard header={<div className="flex items-center gap-2"><Target className="h-5 w-5 text-astra-accent" /><span className="font-medium text-[#dbe3ff]">Aktive Herausforderungen</span></div>}>
                            {activeGoals.length === 0 ? <div className="rounded-xl border border-dashed border-[#2a2f45] bg-[#0f111d] p-5 text-sm text-[#8b8fad]">Aktuell läuft kein Community Goal. Erstelle eine Herausforderung, um gemeinsam Fortschritte zu sammeln.</div> : <ul className="divide-y divide-[#22263a]">{activeGoals.map((goal) => <li key={goal.id} className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-white">Ziel #{goal.id}</p><p className="mt-1 text-xs text-[#8b8fad]">{goal.conditions.length} Bedingungen · {goal.conditions.filter((condition) => (condition.current ?? condition.progress ?? 0) >= condition.target).length} erreicht</p></div><span className="shrink-0 text-xs text-[#8b8fad]">Bis {dateLabel(goal.ends_at)}</span></li>)}</ul>}
                        </SettingsCard>
                        <div className="space-y-3">
                            <Link to={`/servers/${guildId}/modules/goals/manage`} className="group flex items-start gap-4 rounded-2xl border border-[#2a2d4a] bg-[#13152a]/60 p-5 transition-all hover:border-astra-purple/40 hover:bg-astra-purple/5"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#2a2f45] bg-[#1a1f33] text-[#8b8fad] transition-colors group-hover:border-astra-purple/30 group-hover:bg-astra-purple/20 group-hover:text-astra-purple"><Settings className="h-5 w-5" /></div><div className="min-w-0"><h3 className="text-base font-bold text-[#dbe3ff] group-hover:text-white">Goals verwalten</h3><p className="mt-1 text-sm leading-relaxed text-[#8b8fad]">Alle sieben Zieltypen, Laufzeiten, Rollenbelohnungen und das Archiv konfigurieren.</p><span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-astra-purple">Verwaltung öffnen <ArrowRight className="h-3.5 w-3.5" /></span></div></Link>
                            <SettingsCard><div className="space-y-2"><p className="text-sm font-semibold text-[#dbe3ff]">Abschlussübersicht</p><div className="flex items-center justify-between text-xs text-[#8b8fad]"><span>Erfolgreich abgeschlossen</span><strong className="text-emerald-300">{stats.completed}</strong></div><div className="flex items-center justify-between text-xs text-[#8b8fad]"><span>Archiviert insgesamt</span><strong className="text-white">{stats.finished}</strong></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#242a40]"><div className="h-full rounded-full bg-gradient-to-r from-[#4b46c8] to-[#7de3ff]" style={{ width: `${stats.finished ? (stats.completed / stats.finished) * 100 : 0}%` }} /></div></div></SettingsCard>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

const StatCard: React.FC<{ label: string; value: number; icon: React.ReactNode; tone: 'purple' | 'cyan' | 'amber' | 'green' }> = ({ label, value, icon, tone }) => {
    const tones = { purple: 'border-[#655fe0]/20 bg-[#655fe0]/10 text-[#aaa6ff]', cyan: 'border-[#7de3ff]/20 bg-[#7de3ff]/10 text-[#7de3ff]', amber: 'border-amber-400/20 bg-amber-400/10 text-amber-300', green: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300' };
    return <div className="rounded-2xl border border-[#292f47] bg-[#141a2a] p-4"><div className="flex items-center justify-between gap-3"><span className="text-xs font-medium text-[#9299b5]">{label}</span><div className={cn('flex h-9 w-9 items-center justify-center rounded-xl border', tones[tone])}>{icon}</div></div><p className="mt-3 text-2xl font-semibold tracking-tight text-white tabular-nums">{value}</p></div>;
};

export default GoalsOverviewPage;
