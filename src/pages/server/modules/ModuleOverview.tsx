
import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Activity,
    ArrowUpRight,
    Bell,
    Check,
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
        description: 'Externe Dienste und Anbindungen',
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

    const activeCategoryInfo = categoryConfig.find(
        (category) => category.id === activeCategory,
    )!;

    const hasFilters = Boolean(query) || activeCategory !== 'all';

    const resetFilters = () => {
        setQuery('');
        setActiveCategory('all');
    };

    const onOpen = (module: (typeof modulesRegistry)[number]) => {
        if (!guildId) return;
        navigate(module.buildPath(guildId));
    };

    return (
        <div className="flex h-full flex-col space-y-7">

            <SettingsPageHeader
                heading="Module"
                description="Entdecke alle verfügbaren Astra-Funktionen und verwalte die Einstellungen deines Servers zentral an einem Ort."
                backTo={`/servers/${guildId}`}
                backLabel="Serverübersicht"
                actions={
                    <div className="inline-flex items-center gap-2.5 rounded-xl border border-[#343951] bg-[#171b2d] px-3.5 py-2.5">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5148b5]/20">
                            <Layers3 className="h-4 w-4 text-[#a49eff]" />
                        </div>
                        <div>
                            <div className="text-sm font-semibold tabular-nums text-[#eef0ff]">
                                {modulesRegistry.length}
                            </div>
                            <div className="text-[10px] text-[#858ca9]">
                                Module
                            </div>
                        </div>
                    </div>
                }
            />

            {/* Category selection */}
            <section className="space-y-3">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 className="text-sm font-semibold text-[#e9ebfa]">
                            Kategorien
                        </h2>
                        <p className="mt-1 text-xs text-[#8188a5]">
                            Wähle einen Bereich, um die passenden Module anzuzeigen.
                        </p>
                    </div>

                    <span className="text-[11px] text-[#707895]">
                        {categoryConfig.length} Bereiche
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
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
                                    group relative flex min-h-[122px] flex-col
                                    justify-between overflow-hidden rounded-xl
                                    border p-4 text-left
                                    transition-all duration-200
                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-[#7de3ff]/60
                                    ${
                                    isActive
                                        ? 'border-[#6259d9]/70 bg-[#5148b5]/15 shadow-[0_0_24px_rgba(91,79,220,0.10)]'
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
                                            flex h-9 w-9 items-center justify-center
                                            rounded-lg border transition-all duration-200
                                            ${
                                            isActive
                                                ? 'border-[#7169ed]/35 bg-[#5148b5]/25 text-[#aaa3ff]'
                                                : 'border-[#30364d] bg-[#1a2033] text-[#858ca9] group-hover:border-[#5149a8]/40 group-hover:text-[#b6bcda]'
                                        }
                                        `}
                                    >
                                        <Icon className="h-[17px] w-[17px]" />
                                    </div>

                                    {isActive ? (
                                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#5148b5]/30">
                                            <Check className="h-3 w-3 text-[#aaa3ff]" />
                                        </div>
                                    ) : (
                                        <span className="text-xs font-medium tabular-nums text-[#737b99]">
                                            {categoryCounts[category.id]}
                                        </span>
                                    )}
                                </div>

                                <div className="mt-4">
                                    <div
                                        className={`text-sm font-semibold ${
                                            isActive
                                                ? 'text-white'
                                                : 'text-[#dce0f2]'
                                        }`}
                                    >
                                        {category.label}
                                    </div>

                                    <div className="mt-1 text-[11px] leading-relaxed text-[#8188a5]">
                                        {category.description}
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Module listing */}
            <section className="space-y-4">

                {/* Search header */}
                <div className="flex flex-col gap-4 border-b border-[#292e43] pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-base font-semibold text-[#edf0ff]">
                                {activeCategoryInfo.label}
                            </h2>

                            <span className="rounded-md border border-[#343951] bg-[#1a2033] px-2 py-0.5 text-[10px] font-medium tabular-nums text-[#a5acc8]">
                                {filteredModules.length}
                            </span>
                        </div>

                        <p className="mt-1 text-xs text-[#8188a5]">
                            {query
                                ? `Suchergebnisse für „${query}“`
                                : 'Wähle ein Modul aus, um dessen Einstellungen zu öffnen.'}
                        </p>
                    </div>

                    <div className="flex w-full items-center gap-2 sm:w-auto">
                        <div className="group relative w-full sm:w-[290px]">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777f9e] transition-colors group-focus-within:text-[#a49eff]" />

                            <input
                                type="text"
                                value={query}
                                onChange={(event) =>
                                    setQuery(event.target.value)
                                }
                                placeholder="Module durchsuchen ..."
                                aria-label="Module durchsuchen"
                                className="
                                    h-10 w-full rounded-lg border
                                    border-[#30364d] bg-[#111525]
                                    pl-9 pr-9 text-sm text-[#e5e9fb]
                                    outline-none transition-all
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
                                    className="
                                        absolute right-3 top-1/2
                                        -translate-y-1/2
                                        text-[#8188a5]
                                        transition-colors
                                        hover:text-white
                                        focus-visible:outline-none
                                        focus-visible:text-[#7de3ff]
                                    "
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        {hasFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                title="Alle Filter zurücksetzen"
                                className="
                                    flex h-10 shrink-0 items-center
                                    justify-center gap-1.5 rounded-lg
                                    border border-[#343951] bg-[#171b2d]
                                    px-3 text-xs font-medium text-[#a5acc8]
                                    transition-all
                                    hover:border-[#5149a8]/60
                                    hover:bg-[#5148b5]/10
                                    hover:text-[#c0baff]
                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-[#7de3ff]/50
                                "
                            >
                                <X className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">
                                    Zurücksetzen
                                </span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Module cards */}
                {filteredModules.length > 0 ? (
                    <>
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
                                        className="
                                            group relative flex min-h-[156px]
                                            flex-col overflow-hidden
                                            rounded-xl border
                                            border-[#292e43]
                                            bg-[#111525]/90 p-4
                                            text-left
                                            transition-all duration-200
                                            hover:-translate-y-[2px]
                                            hover:border-[#5149a8]/70
                                            hover:bg-[#171c30]
                                            hover:shadow-[0_8px_28px_rgba(0,0,0,0.20)]
                                            focus-visible:outline-none
                                            focus-visible:ring-2
                                            focus-visible:ring-[#7de3ff]/50
                                        "
                                    >
                                        <div className="flex items-start justify-between gap-3">

                                            <div className="
                                                flex h-11 w-11 shrink-0
                                                items-center justify-center
                                                rounded-xl border
                                                border-[#5149a8]/30
                                                bg-[#5148b5]/15
                                                text-[#a49eff]
                                                transition-all duration-200
                                                group-hover:border-[#7169ed]/50
                                                group-hover:bg-[#5148b5]/25
                                                group-hover:text-[#b8b2ff]
                                            ">
                                                <Icon className="h-5 w-5" />
                                            </div>

                                            <span className="
                                                rounded-md border
                                                border-[#30364d]
                                                bg-[#191e30]
                                                px-2.5 py-1
                                                text-[10px] font-medium
                                                text-[#969dbb]
                                                transition-colors
                                                group-hover:border-[#5149a8]/40
                                                group-hover:text-[#b9b3ff]
                                            ">
                                                {categoryInfo.label}
                                            </span>
                                        </div>

                                        <div className="mt-5 flex flex-1 items-end justify-between gap-3">

                                            <div className="min-w-0">
                                                <h3 className="
                                                    truncate text-sm
                                                    font-semibold
                                                    text-[#e8ebfa]
                                                    transition-colors
                                                    group-hover:text-white
                                                ">
                                                    {module.name}
                                                </h3>

                                                <p className="
                                                    mt-1 line-clamp-2
                                                    text-xs leading-relaxed
                                                    text-[#858da9]
                                                ">
                                                    {module.description}
                                                </p>
                                            </div>

                                            <div className="
                                                flex h-8 w-8 shrink-0
                                                items-center justify-center
                                                rounded-lg
                                                text-[#737b99]
                                                transition-all duration-200
                                                group-hover:bg-[#5148b5]/20
                                                group-hover:text-[#aaa3ff]
                                            ">
                                                <ArrowUpRight className="
                                                    h-4 w-4
                                                    transition-transform
                                                    group-hover:translate-x-0.5
                                                    group-hover:-translate-y-0.5
                                                " />
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex items-center justify-between pt-1">
                            <span className="text-[11px] text-[#737b99]">
                                {filteredModules.length} von {modulesRegistry.length} Modulen angezeigt
                            </span>

                            {hasFilters && (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="
                                        text-[11px] font-medium
                                        text-[#9690ff]
                                        transition-colors
                                        hover:text-[#7de3ff]
                                    "
                                >
                                    Alle Module anzeigen
                                </button>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="
                        flex min-h-[270px] flex-col
                        items-center justify-center
                        rounded-xl border border-dashed
                        border-[#343951]
                        bg-[#111525]/50
                        px-5 py-10 text-center
                    ">
                        <div className="
                            flex h-14 w-14 items-center
                            justify-center rounded-2xl
                            border border-[#343951]
                            bg-[#1a2033]
                            text-[#858ca9]
                        ">
                            <Search className="h-6 w-6" />
                        </div>

                        <h3 className="
                            mt-5 text-sm font-semibold
                            text-[#e1e5f7]
                        ">
                            Keine Module gefunden
                        </h3>

                        <p className="
                            mt-2 max-w-sm text-xs
                            leading-relaxed text-[#8188a5]
                        ">
                            Für deine Suche oder die ausgewählte Kategorie
                            konnten keine passenden Module gefunden werden.
                            Passe deine Suche an oder setze die Filter zurück.
                        </p>

                        {hasFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="
                                    mt-5 inline-flex items-center
                                    gap-2 rounded-lg
                                    border border-[#5149a8]/40
                                    bg-[#5148b5]/15
                                    px-4 py-2.5
                                    text-xs font-medium
                                    text-[#aaa3ff]
                                    transition-all
                                    hover:border-[#7169ed]/60
                                    hover:bg-[#5148b5]/25
                                    hover:text-white
                                    focus-visible:outline-none
                                    focus-visible:ring-2
                                    focus-visible:ring-[#7de3ff]/50
                                "
                            >
                                <X className="h-3.5 w-3.5" />
                                Filter zurücksetzen
                            </button>
                        )}
                    </div>
                )}
            </section>

            {/* Information section */}
            <div className="
                flex items-start gap-3
                rounded-xl border border-[#292e43]
                bg-[#111525]/60 p-4
            ">
                <div className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-xl border border-[#5149a8]/20
                    bg-[#5148b5]/15
                    text-[#9690ff]
                ">
                    <Activity className="h-[18px] w-[18px]" />
                </div>

                <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#dce0f5]">
                        Astra wird kontinuierlich weiterentwickelt
                    </p>

                    <p className="
                        mt-1 text-xs leading-relaxed
                        text-[#8188a5]
                    ">
                        Neue Funktionen und Verbesserungen werden
                        kontinuierlich ergänzt. Über diese Übersicht
                        erreichst du alle verfügbaren Module und deren
                        Konfigurationen.
                    </p>
                </div>
            </div>

        </div>
    );
};

export default ModuleOverview;
