
import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowUpRight,
    Bell,
    Layers3,
    Search,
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
        icon: Layers3,
    },
    {
        id: 'moderation' as const,
        label: 'Moderation',
        icon: ShieldCheck,
    },
    {
        id: 'community' as const,
        label: 'Community',
        icon: Users,
    },
    {
        id: 'management' as const,
        label: 'Verwaltung',
        icon: SlidersHorizontal,
    },
    {
        id: 'integrations' as const,
        label: 'Integrationen',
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

const getModuleCategory = (
    module: (typeof modulesRegistry)[number],
): CategoryId => {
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

    const [activeCategory, setActiveCategory] =
        useState<CategoryId>('all');
    const [query, setQuery] = useState('');

    const filteredModules = useMemo(() => {
        const search = normalize(query);

        return modulesRegistry.filter((module) => {
            const categoryMatches =
                activeCategory === 'all' ||
                getModuleCategory(module) === activeCategory;

            const searchMatches =
                !search ||
                normalize(`${module.name} ${module.description}`).includes(
                    search,
                );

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
                            (module) =>
                                getModuleCategory(module) === category.id,
                        ).length;

                return counts;
            },
            {} as Record<CategoryId, number>,
        );
    }, []);

    const resetFilters = () => {
        setQuery('');
        setActiveCategory('all');
    };

    const onOpen = (module: (typeof modulesRegistry)[number]) => {
        if (!guildId) return;
        navigate(module.buildPath(guildId));
    };

    return (
        <div className="flex h-full flex-col space-y-5">

            <SettingsPageHeader
                heading="Module"
                description="Verwalte und konfiguriere die Funktionen deines Servers."
                backTo={`/servers/${guildId}`}
                backLabel="Serverübersicht"
                actions={
                    <div className="inline-flex items-center gap-2 rounded-lg border border-[#292e43] bg-[#111525] px-3 py-2">
                        <Layers3 className="h-4 w-4 text-[#9690ff]" />
                        <span className="text-sm font-medium text-[#dce0f5]">
                            {modulesRegistry.length} Module
                        </span>
                    </div>
                }
            />

            {/* Category filters */}
            <div className="flex flex-wrap items-center gap-2">
                {categoryConfig.map((category) => {
                    const Icon = category.icon;
                    const isActive = activeCategory === category.id;

                    return (
                        <button
                            key={category.id}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => setActiveCategory(category.id)}
                            className={`
                                inline-flex h-9 items-center gap-2
                                rounded-lg border px-3
                                text-xs font-medium
                                transition-colors duration-150
                                focus-visible:outline-none
                                focus-visible:ring-2
                                focus-visible:ring-[#7de3ff]/50
                                ${
                                isActive
                                    ? 'border-[#6259d9]/60 bg-[#5148b5]/15 text-[#b3adff]'
                                    : 'border-[#292e43] bg-[#111525] text-[#9299b5] hover:border-[#454b67] hover:bg-[#171c30] hover:text-[#e1e5f7]'
                            }
                            `}
                        >
                            <Icon className="h-3.5 w-3.5" />
                            {category.label}
                            <span
                                className={`
                                    text-[10px] tabular-nums
                                    ${
                                    isActive
                                        ? 'text-[#aaa3ff]'
                                        : 'text-[#68718e]'
                                }
                                `}
                            >
                                {categoryCounts[category.id]}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Search and results */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-[#e8ebfa]">
                        {categoryConfig.find(
                            (category) => category.id === activeCategory,
                        )?.label}
                    </h2>
                    <span className="rounded-md border border-[#30364d] bg-[#191e30] px-1.5 py-0.5 text-[10px] tabular-nums text-[#969dbb]">
                        {filteredModules.length}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <div className="group relative w-full sm:w-[260px]">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#777f9e] group-focus-within:text-[#a49eff]" />

                        <input
                            type="text"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Module durchsuchen ..."
                            aria-label="Module durchsuchen"
                            className="
                                h-9 w-full rounded-lg
                                border border-[#30364d]
                                bg-[#111525] pl-9 pr-9
                                text-xs text-[#e5e9fb]
                                outline-none transition-colors
                                placeholder:text-[#727a98]
                                hover:border-[#454b67]
                                focus:border-[#655ce0]
                                focus:ring-2 focus:ring-[#655ce0]/10
                            "
                        />

                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery('')}
                                aria-label="Suche zurücksetzen"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8188a5] hover:text-white"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>

                    {(query || activeCategory !== 'all') && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="
                                flex h-9 shrink-0 items-center gap-1.5
                                rounded-lg border border-[#30364d]
                                bg-[#171b2d] px-2.5
                                text-xs text-[#9299b5]
                                transition-colors
                                hover:border-[#5149a8]/60
                                hover:text-white
                            "
                        >
                            <X className="h-3.5 w-3.5" />
                            Zurücksetzen
                        </button>
                    )}
                </div>
            </div>

            {/* Module grid */}
            {filteredModules.length > 0 ? (
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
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
                                className="
                                    group flex min-h-[104px]
                                    items-center gap-3
                                    rounded-lg border
                                    border-[#292e43]
                                    bg-[#111525]/80
                                    p-3 text-left
                                    transition-all duration-150
                                    hover:border-[#5149a8]/60
                                    hover:bg-[#171c30]
                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-[#7de3ff]/50
                                "
                            >
                                <div className="
                                    flex h-9 w-9 shrink-0
                                    items-center justify-center
                                    rounded-lg border
                                    border-[#5149a8]/25
                                    bg-[#5148b5]/10
                                    text-[#9690ff]
                                    transition-colors
                                    group-hover:border-[#7169ed]/40
                                    group-hover:bg-[#5148b5]/20
                                ">
                                    <Icon className="h-4 w-4" />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h3 className="
                                        truncate text-[13px]
                                        font-semibold
                                        text-[#e5e8f8]
                                        transition-colors
                                        group-hover:text-white
                                    ">
                                        {module.name}
                                    </h3>

                                    <p className="
                                        mt-1 line-clamp-2
                                        text-[11px] leading-relaxed
                                        text-[#858da9]
                                    ">
                                        {module.description}
                                    </p>
                                </div>

                                <div className="
                                    flex h-7 w-7 shrink-0
                                    items-center justify-center
                                    rounded-md
                                    text-[#68718e]
                                    transition-all
                                    group-hover:bg-[#5148b5]/15
                                    group-hover:text-[#aaa3ff]
                                ">
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                </div>
                            </button>
                        );
                    })}
                </div>
            ) : (
                <div className="
                    flex min-h-[190px] flex-col
                    items-center justify-center
                    rounded-lg border border-dashed
                    border-[#343951] bg-[#111525]/50
                    px-5 text-center
                ">
                    <Search className="h-5 w-5 text-[#737b99]" />

                    <h3 className="mt-3 text-sm font-semibold text-[#e1e5f7]">
                        Keine Module gefunden
                    </h3>

                    <p className="mt-1 text-xs text-[#8188a5]">
                        Passe deine Suche oder die ausgewählte Kategorie an.
                    </p>

                    {(query || activeCategory !== 'all') && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="mt-3 text-xs font-medium text-[#9690ff] transition-colors hover:text-[#7de3ff]"
                        >
                            Filter zurücksetzen
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default ModuleOverview;
