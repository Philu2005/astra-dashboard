
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    Activity,
    ArrowRight,
    FileText,
    ListChecks,
    Plus,
    Settings,
    Tag,
    Tags,
} from 'lucide-react';

import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleSettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import {
    ModuleErrorState,
    ModuleLoadingState,
} from '@/components/module-ui/states';
import { StyledButton } from '@/components/ui/StyledButton';
import { tagsApi, type Tag as TagType } from '@/services/tags-api';
import { cn } from '@/lib/utils';

interface StatCardProps {
    label: string;
    value: string | number;
    description: string;
    icon: React.ReactNode;
    accent?: 'purple' | 'cyan' | 'green';
}

const StatCard: React.FC<StatCardProps> = ({
                                               label,
                                               value,
                                               description,
                                               icon,
                                               accent = 'purple',
                                           }) => {
    const accentClasses = {
        purple:
            'border-[#4b46c8]/25 bg-[#4b46c8]/15 text-[#b8b4ff]',
        cyan:
            'border-[#7de3ff]/20 bg-[#7de3ff]/[0.07] text-[#8de7fa]',
        green:
            'border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-400',
    };

    return (
        <div className="group relative min-w-0 overflow-hidden rounded-2xl border border-[#292e49] bg-[#111428]/90 p-4 shadow-sm transition-all duration-200 hover:border-[#4b46c8]/45 hover:bg-[#141832] sm:p-5">
            <div className="pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-full bg-[#4b46c8]/10 blur-3xl" />
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-[0.75rem] font-semibold uppercase tracking-wider text-[#858baa]">
                        {label}
                    </p>
                    <p className="mt-2 truncate text-xl font-bold leading-tight text-white sm:text-2xl">
                        {value}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#858baa]">
                        {description}
                    </p>
                </div>

                <div
                    className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
                        accentClasses[accent],
                    )}
                >
                    {icon}
                </div>
            </div>
        </div>
    );
};

const TagsOverviewPage: React.FC = () => {
    const { guildId } = useParams<{ guildId: string }>();

    const [items, setItems] = useState<TagType[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;

        const loadTags = async () => {
            if (!guildId) {
                setError('Es konnte kein Server ausgewählt werden.');
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);
            setItems([]);

            try {
                const response = await tagsApi.getTags(guildId);

                if (!active) return;

                setItems(response.tags || []);
            } catch (err: unknown) {
                if (!active) return;

                setError(
                    err instanceof Error
                        ? err.message
                        : 'Die Tags konnten nicht geladen werden.',
                );
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        void loadTags();

        return () => {
            active = false;
        };
    }, [guildId]);

    const total = items.length;
    const preview = items.slice(0, 5);

    const manageUrl = `/servers/${guildId}/modules/tags/manage`;

    return (
        <div className="space-y-4 pb-8">
            <SettingsPageHeader
                heading="Tags"
                description="Verwalte benutzerdefinierte Textantworten und behalte den Überblick über deine Server-Tags."
                backTo={`/servers/${guildId}/modules`}
                backLabel="Modulübersicht"
                actions={
                    <StyledButton
                        variant="primary"
                        size="sm"
                        leftIcon={<Plus />}
                        onClick={() => {
                            window.location.href = manageUrl;
                        }}
                    >
                        Neuer Tag
                    </StyledButton>
                }
            />

            {loading ? (
                <ModuleLoadingState lines={5} />
            ) : error ? (
                <ModuleErrorState
                    message={error}
                    retry={
                        <StyledButton
                            variant="secondary"
                            size="sm"
                            onClick={() => window.location.reload()}
                        >
                            Erneut versuchen
                        </StyledButton>
                    }
                />
            ) : (
                <div className="space-y-4">
                    {/* Statistics */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        <StatCard
                            label="Tags insgesamt"
                            value={total}
                            description="Gespeicherte Tags auf diesem Server."
                            icon={<Tags className="h-5 w-5" />}
                            accent="purple"
                        />

                        <StatCard
                            label="Tag-Vorschau"
                            value={`${Math.min(total, 5)} / ${total}`}
                            description="Angezeigte Einträge in der Übersicht."
                            icon={<FileText className="h-5 w-5" />}
                            accent="cyan"
                        />

                        <StatCard
                            label="Verwaltung"
                            value="Bereit"
                            description="Tags erstellen und bearbeiten."
                            icon={<Activity className="h-5 w-5" />}
                            accent="green"
                        />
                    </div>

                    {/* Main content */}
                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
                        <div className="min-w-0">
                            <ModuleSettingsCard
                                size="md"
                                header={
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#7de3ff]/20 bg-[#7de3ff]/[0.07] text-[#8de7fa]">
                                                <Tag className="h-4 w-4" />
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                                    Deine Tags
                                                </h3>
                                                <p className="text-xs text-[#858baa]">
                                                    Übersicht deiner gespeicherten Textantworten
                                                </p>
                                            </div>
                                        </div>

                                        <span className="shrink-0 rounded-lg border border-[#292e49] bg-[#0c1020] px-2.5 py-1 text-xs font-medium text-[#aeb6d2]">
                      {total} Einträge
                    </span>
                                    </div>
                                }
                            >
                                {total === 0 ? (
                                    <div className="py-3">
                                        <div className="rounded-xl border border-dashed border-[#34395b] bg-[#0c1020]/70 p-6 text-center">
                                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#4b46c8]/20 bg-[#4b46c8]/15 text-[#b8b4ff]">
                                                <Tag className="h-6 w-6" />
                                            </div>

                                            <h3 className="mt-3 text-sm font-semibold text-white">
                                                Noch keine Tags vorhanden
                                            </h3>

                                            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-[#858baa]">
                                                Erstelle deinen ersten Tag, um wiederverwendbare
                                                Textantworten für deinen Server einzurichten.
                                            </p>

                                            <div className="mt-4 flex justify-center">
                                                <StyledButton
                                                    variant="primary"
                                                    size="sm"
                                                    leftIcon={<Plus />}
                                                    onClick={() => {
                                                        window.location.href = manageUrl;
                                                    }}
                                                >
                                                    Ersten Tag erstellen
                                                </StyledButton>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-[#292e49]">
                                        {preview.map((item, index) => (
                                            <div
                                                key={item.name}
                                                className="group flex items-start gap-3 py-3.5 first:pt-1 last:pb-1"
                                            >
                                                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#4b46c8]/20 bg-[#4b46c8]/15 text-[#b8b4ff] transition-colors group-hover:border-[#4b46c8]/40 group-hover:bg-[#4b46c8]/15">
                                                    <FileText className="h-4 w-4" />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className="truncate text-sm font-semibold text-[#e4e9fa]">
                                                            {item.name}
                                                        </p>

                                                        {index === 0 && (
                                                            <span className="rounded-md border border-[#7de3ff]/15 bg-[#7de3ff]/[0.05] px-1.5 py-0.5 text-[0.65rem] font-medium text-[#8de7fa]">
                                Vorschau
                              </span>
                                                        )}
                                                    </div>

                                                    <p className="mt-1 line-clamp-2 break-words text-xs leading-relaxed text-[#858baa]">
                                                        {item.content}
                                                    </p>
                                                </div>

                                                <Link
                                                    to={manageUrl}
                                                    aria-label={`Tag ${item.name} verwalten`}
                                                    className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-[#7e86a5] transition-colors hover:border-[#4b46c8]/25 hover:bg-[#4b46c8]/10 hover:text-[#7de3ff]"
                                                >
                                                    <ArrowRight className="h-4 w-4" />
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {total > 5 && (
                                    <div className="mt-3 border-t border-[#292e49] pt-3">
                                        <Link
                                            to={manageUrl}
                                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7de3ff] transition-colors hover:text-white"
                                        >
                                            Alle {total} Tags anzeigen
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                )}
                            </ModuleSettingsCard>
                        </div>

                        {/* Management sidebar */}
                        <div className="space-y-4">
                            <ModuleSettingsCard
                                size="md"
                                header={
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#4b46c8]/20 bg-[#4b46c8]/15 text-[#b8b4ff]">
                                            <Settings className="h-4 w-4" />
                                        </div>

                                        <div>
                                            <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                                Tag-Verwaltung
                                            </h3>
                                            <p className="text-xs text-[#858baa]">
                                                Verwaltung und Bearbeitung
                                            </p>
                                        </div>
                                    </div>
                                }
                            >
                                <p className="text-xs leading-relaxed text-[#969dbb]">
                                    Verwalte deine vorhandenen Tags oder erstelle neue
                                    benutzerdefinierte Textantworten für deinen Server.
                                </p>

                                <div className="mt-4 space-y-2.5">
                                    <div className="flex items-center justify-between rounded-lg border border-[#292e49] bg-[#0c1020]/70 px-3 py-2.5">
                    <span className="text-xs text-[#969dbb]">
                      Gespeicherte Tags
                    </span>
                                        <span className="text-sm font-semibold text-white">
                      {total}
                    </span>
                                    </div>

                                    <StyledButton
                                        variant="primary"
                                        size="lg"
                                        className="w-full justify-between"
                                        rightIcon={<ArrowRight />}
                                        onClick={() => {
                                            window.location.href = manageUrl;
                                        }}
                                    >
                                        Tags verwalten
                                    </StyledButton>
                                </div>
                            </ModuleSettingsCard>

                            <ModuleSettingsCard size="md">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#7de3ff]/20 bg-[#7de3ff]/[0.07] text-[#8de7fa]">
                                        <ListChecks className="h-4 w-4" />
                                    </div>

                                    <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                        So funktionieren Tags
                                    </h3>
                                </div>

                                <p className="mt-3 text-xs leading-relaxed text-[#858baa]">
                                    Tags ermöglichen es dir, häufig benötigte Antworten
                                    zentral zu speichern und jederzeit über den jeweiligen
                                    Tag-Namen abzurufen.
                                </p>
                            </ModuleSettingsCard>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TagsOverviewPage;
