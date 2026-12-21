
import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Activity,
    ArrowRight,
    Bell,
    Boxes,
    Check,
    ChevronRight,
    Command,
    Layers3,
    Search,
    Server,
    ShieldCheck,
    SlidersHorizontal,
    Users,
    X,
} from 'lucide-react';

import { modulesRegistry } from '@/modules/registry';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';

type CategoryId =
    | 'all'
    | 'moderation'
    | 'community'
    | 'management'
    | 'integrations';

const categoryConfig = [
    {
        id: 'all' as const,
        label: 'Alle Module',
        description: 'Alle verfügbaren Funktionen',
        icon: Layers3,
    },
    {
        id: 'moderation' as const,
        label: 'Moderation',
        description: 'Sicherheit und Kontrolle',
        icon: ShieldCheck,
    },
    {
        id: 'community' as const,
        label: 'Community',
        description: 'Interaktion und Engagement',
        icon: Users,
    },
    {
        id: 'management' as const,
        label: 'Verwaltung',
        description: 'Organisation und Administration',
        icon: SlidersHorizontal,
    },
    {
        id: 'integrations' as const,
        label: 'Integrationen',
        description: 'Externe Dienste und Diensteinstellungen',
        icon: Bell,
    },
];

const normalize = (value: string) =>
    value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

const getModuleCategory = (module: (typeof modulesRegistry)[number]): CategoryId => {
    const value = normalize(`${module.name} ${module.description}`);

    if (
        /automod|autoreact|moderation|modlog|warn|verwarn|filter|spam/.test(value)
    ) {
        return 'moderation';
    }

    if (
        /level|counting|community|birthday|geburtstag|goal|tag|custom command|temporary voice|tempvoice|welcome|leave|giveaway|ticket/.test(
            value,
        )
    ) {
        return 'community';
    }

    if (
        /youtube|twitch|notifier|notification|benachrichtigung|integration/.test(
            value,
        )
    ) {
        return 'integrations';
    }

    return 'management';
};

const ModuleOverview: React.FC = () => {
    const navigate = useNavigate();
    const { guildId = '' } = useParams();

    const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
    const [query, setQuery] = useState('');

    const filteredModules = useMemo(() => {
        const search = normalize(query);

        return modulesRegistry.filter((module) => {
            const categoryMatches =
                activeCategory === 'all' ||
                getModuleCategory(module) === activeCategory;

            const searchMatches =
                !search ||
                normalize(`${module.name} ${module.description}`).includes(search);

            return categoryMatches && searchMatches;
        });
    }, [activeCategory, query]);

    const categoryCounts = useMemo(() => {
        return categoryConfig.reduce(
            (counts, category) => {
                counts[category.id] =
                    category.id === 'all'
                        ? modulesRegistry.length
                        : modulesRegistry.filter(
                            (module) => getModuleCategory(module) === category.id,
                        ).length;

                return counts;
            },
            {} as Record<CategoryId, number>,
        );
    }, []);

    const onOpen = (module: (typeof modulesRegistry)[number]) => {
        if (!guildId) return;
        navigate(module.buildPath(guildId));
    };

    return (
        <div className="flex h-full flex-col space-y-6">
            <SettingsPageHeader
                heading="Module"
                description="Verwalte und konfiguriere die Funktionen deines Servers. Hier findest du alle verfügbaren Astra-Module an einem zentralen Ort."
                backTo={`/servers/${guildId}`}
                backLabel="Serverübersicht"
                actions={
                    <div className="inline-flex items-center gap-2 rounded-lg border border-[#343951] bg-[#171b2d] px-3 py-2">
                        <Layers3 className="h-4 w-4 text-[#8b83ff]" />
                        <span className="text-sm font-medium text-[#dce0f5]">
              {modulesRegistry.length} Module
            </span>
                    </div>
                }
            />

            {/* Category overview */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                {categoryConfig.map((category) => {
                    const Icon = category.icon;
                    const isActive = activeCategory === category.id;

                    return (
                        <button
                            key={category.id}
                            type="button"
                            onClick={() => setActiveCategory(category.id)}
                            className={`
                group relative flex min-h-[104px] flex-col justify-between
                overflow-hidden rounded-xl border p-4 text-left
                transition-all duration-200
                ${
                                isActive
                                    ? 'border-[#6259d9]/60 bg-[#5148b5]/15 shadow-[0_0_24px_rgba(91,79,220,0.09)]'
                                    : 'border-[#292e43] bg-[#111525]/80 hover:border-[#454b67] hover:bg-[#171c30]'
                            }
              `}
                        >
                            {isActive && (
                                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#7169ed] to-[#7de3ff]" />
                            )}

                            <div className="flex items-center justify-between">
                                <div
                                    className={`
                    flex h-9 w-9 items-center justify-center rounded-lg border
                    transition-colors
                    ${
                                        isActive
                                            ? 'border-[#7169ed]/30 bg-[#5148b5]/25 text-[#a49eff]'
                                            : 'border-[#30364d] bg-[#1a2033] text-[#858ca9] group-hover:text-[#b6bcda]'
                                    }
                  `}
                                >
                                    <Icon className="h-[17px] w-[17px]" />
                                </div>

                                <span
                                    className={`text-xs font-medium tabular-nums ${
                                        isActive ? 'text-[#aaa3ff]' : 'text-[#737b99]'
                                    }`}
                                >
                  {categoryCounts[category.id]}
                </span>
                            </div>

                            <div className="mt-3">
                                <div
                                    className={`text-sm font-semibold ${
                                        isActive ? 'text-white' : 'text-[#dce0f2]'
                                    }`}
                                >
                                    {category.label}
                                </div>
                                <div className="mt-0.5 text-[11px] text-[#8188a5]">
                                    {category.description}
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Search and results */}
            <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-[#edf0ff]">
                            {categoryConfig.find((item) => item.id === activeCategory)?.label}
                        </h2>
                        <p className="mt-1 text-xs text-[#8188a5]">
                            {filteredModules.length}{' '}
                            {filteredModules.length === 1 ? 'Modul' : 'Module'} verfügbar
                        </p>
                    </div>

                    <div className="relative w-full sm:max-w-[280px]">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777f9e]" />

                        <input
                            type="text"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Module durchsuchen ..."
                            className="h-10 w-full rounded-lg border border-[#30364d] bg-[#111525] pl-9 pr-9 text-sm text-[#e5e9fb] outline-none transition-all placeholder:text-[#727a98] focus:border-[#655ce0] focus:ring-2 focus:ring-[#655ce0]/10"
                        />

                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery('')}
                                aria-label="Suche zurücksetzen"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8188a5] transition-colors hover:text-white"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Module cards */}
                {filteredModules.length > 0 ? (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {filteredModules.map((module) => {
                            const category = getModuleCategory(module);
                            const categoryInfo = categoryConfig.find(
                                (item) => item.id === category,
                            )!;
                            const Icon = categoryInfo.icon;

                            return (
                                <button
                                    key={module.name}
                                    type="button"
                                    onClick={() => onOpen(module)}
                                    className="group relative flex min-h-[142px] flex-col overflow-hidden rounded-xl border border-[#292e43] bg-[#111525]/90 p-4 text-left transition-all duration-200 hover:-translate-y-[1px] hover:border-[#5149a8]/70 hover:bg-[#171c30] hover:shadow-[0_8px_28px_rgba(0,0,0,0.18)]"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#5149a8]/25 bg-[#5148b5]/15 text-[#9a92ff] transition-all duration-200 group-hover:border-[#7169ed]/40 group-hover:bg-[#5148b5]/25">
                                            <Icon className="h-[19px] w-[19px]" />
                                        </div>

                                        <div className="flex items-center gap-1.5 rounded-md border border-[#30364d] bg-[#191e30] px-2 py-1 text-[10px] font-medium text-[#969dbb]">
                                            {categoryInfo.label}
                                        </div>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <h3 className="truncate text-sm font-semibold text-[#e8ebfa] transition-colors group-hover:text-white">
                                                {module.name}
                                            </h3>
                                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#858da9]">
                                                {module.description}
                                            </p>
                                        </div>

                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#737b99] transition-all group-hover:bg-[#5148b5]/20 group-hover:text-[#aaa3ff]">
                                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex min-h-[230px] flex-col items-center justify-center rounded-xl border border-dashed border-[#343951] bg-[#111525]/50 px-5 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#343951] bg-[#1a2033] text-[#858ca9]">
                            <Search className="h-5 w-5" />
                        </div>

                        <h3 className="mt-4 text-sm font-semibold text-[#e1e5f7]">
                            Keine Module gefunden
                        </h3>

                        <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#8188a5]">
                            Für deine Suche oder die ausgewählte Kategorie konnten keine
                            passenden Module gefunden werden.
                        </p>

                        {(query || activeCategory !== 'all') && (
                            <button
                                type="button"
                                onClick={() => {
                                    setQuery('');
                                    setActiveCategory('all');
                                }}
                                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#5149a8]/40 bg-[#5148b5]/15 px-3 py-2 text-xs font-medium text-[#aaa3ff] transition-colors hover:bg-[#5148b5]/25"
                            >
                                <X className="h-3.5 w-3.5" />
                                Filter zurücksetzen
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Footer hint */}
            <div className="flex items-start gap-3 rounded-xl border border-[#292e43] bg-[#111525]/60 p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#5148b5]/15 text-[#9690ff]">
                    <Activity className="h-[17px] w-[17px]" />
                </div>

                <div>
                    <p className="text-xs font-semibold text-[#dce0f5]">
                        Astra wird kontinuierlich erweitert
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#8188a5]">
                        Weitere Funktionen und Verbesserungen werden nach und nach
                        verfügbar. Die vorhandenen Module kannst du bereits über diese
                        Übersicht konfigurieren.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ModuleOverview;
