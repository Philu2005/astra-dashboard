
import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { categories, modulesRegistry } from '@/modules/registry';
import ModuleSearch from '@/components/modules/ModuleSearch';
import ModuleCategoryNavigation from '@/components/modules/ModuleCategoryNavigation';
import ModuleGrid from '@/components/modules/ModuleGrid';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { Layers, CheckCircle2 } from 'lucide-react';

type CategoryId = typeof categories[number]['id'];

const normalize = (v: string) => v.trim().toLowerCase();

const ModuleOverview: React.FC = () => {
    const navigate = useNavigate();
    const { guildId = '' } = useParams();

    const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
    const [query, setQuery] = useState('');

    const filtered = useMemo(() => {
        const q = normalize(query);

        return modulesRegistry.filter((m) => {
            const catOk =
                activeCategory === 'all' ||
                m.category === activeCategory;

            if (!catOk) return false;
            if (!q) return true;

            const hay = `${m.name} ${m.description}`.toLowerCase();
            return hay.includes(q);
        });
    }, [activeCategory, query]);

    const onOpen = (m: (typeof modulesRegistry)[number]) => {
        if (!guildId) return;
        navigate(m.buildPath(guildId));
    };

    return (
        <div className="flex h-full flex-col">

            {/* Page header */}
            <SettingsPageHeader
                heading="Module"
                description="Verwalte die Funktionen dieses Servers. Module erweitern Astra um zusätzliche Fähigkeiten wie automatische Moderation, Verwarnungen und Protokollierung. Wähle ein Modul aus, um es zu konfigurieren."
                backTo={`/servers/${guildId}`}
                backLabel="Serverübersicht"
                actions={
                    <div className="
                        inline-flex items-center gap-3
                        rounded-xl border border-[#2d3246]
                        bg-[#141728] px-3.5 py-2.5
                        shadow-astra
                    ">
                        <div className="
                            flex h-9 w-9 items-center justify-center
                            rounded-lg border border-[#5149a8]/30
                            bg-[#4b46c8]/15 text-[#9b96ff]
                        ">
                            <Layers className="h-[18px] w-[18px]" />
                        </div>

                        <div className="flex flex-col items-start">
                            <span className="
                                text-base font-semibold leading-tight
                                text-white tabular-nums
                            ">
                                {modulesRegistry.length}
                            </span>

                            <span className="
                                mt-0.5 text-[10px] font-medium
                                uppercase tracking-wider
                                text-[#858ca9]
                            ">
                                Verfügbare Module
                            </span>
                        </div>

                        <div className="ml-1 h-7 w-px bg-[#343951]" />

                        <div className="
                            flex h-7 w-7 items-center justify-center
                            rounded-full bg-[#7de3ff]/10
                            text-[#7de3ff]
                        ">
                            <CheckCircle2 className="h-4 w-4" />
                        </div>
                    </div>
                }
            />

            {/* Search */}
            <div className="mb-5">
                <ModuleSearch
                    value={query}
                    onChange={setQuery}
                    className="max-w-md"
                />
            </div>

            {/* Content layout */}
            <div className="
                grid grid-cols-1 gap-4 sm:gap-4
                lg:grid-cols-[220px_minmax(0,1fr)]
            ">
                <aside>
                    <ModuleCategoryNavigation
                        categories={categories}
                        active={activeCategory}
                        onChange={setActiveCategory}
                    />
                </aside>

                <section>
                    <ModuleGrid
                        modules={filtered}
                        onOpen={onOpen}
                    />

                    {/* Module status */}
                    {filtered.length > 0 &&
                        filtered.length === modulesRegistry.length && (
                            <div className="
                            mt-5 flex items-center gap-3
                            rounded-lg border border-[#2d3246]
                            bg-[#141728]/60 px-4 py-3
                        ">
                                <div className="
                                flex h-8 w-8 shrink-0 items-center
                                justify-center rounded-lg
                                bg-[#7de3ff]/10 text-[#7de3ff]
                            ">
                                    <CheckCircle2 className="h-4 w-4" />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="
                                    text-xs font-medium text-[#dbe3ff]
                                ">
                                        Alles an einem Ort.
                                    </p>

                                    <p className="
                                    mt-0.5 text-[11px] text-[#858ca9]
                                ">
                                        Alle {modulesRegistry.length} Astra-Module
                                        sind verfügbar und können hier verwaltet werden.
                                    </p>
                                </div>

                                <span className="
                                hidden sm:inline-flex items-center gap-1.5
                                rounded-md border border-[#7de3ff]/15
                                bg-[#7de3ff]/5 px-2 py-1
                                text-[10px] font-medium text-[#7de3ff]
                            ">
                                <CheckCircle2 className="h-3 w-3" />
                                Vollständig
                            </span>
                            </div>
                        )}
                </section>
            </div>
        </div>
    );
};

export default ModuleOverview;
