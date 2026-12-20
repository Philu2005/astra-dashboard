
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
import SettingsCard from '@/components/settings/SettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { tagsApi, type Tag as TagType } from '@/services/tags-api';
import { cn } from '@/lib/utils';

interface StatCardProps {
    label: string;
    value: string | number;
    icon: React.ReactNode;
    trend: 'active' | 'warning' | 'neutral';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, trend }) => (
    <div className="relative overflow-hidden rounded-2xl border border-[#2d3246] bg-[#141728] p-5 shadow-sm transition-all hover:border-[#3a4060]">
        <div className="flex items-start justify-between">
            <div
                className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-xl border',
                    trend === 'active'
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        : trend === 'warning'
                            ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                            : 'bg-[#1a1f33] border-[#2a2f45] text-[#8b8fad]',
                )}
            >
                {icon}
            </div>
        </div>
        <div className="mt-4">
            <p className="text-lg font-semibold leading-tight text-white">{value}</p>
            <p className="mt-1 text-[0.75rem] font-medium uppercase tracking-wider text-[#8b8fad]">{label}</p>
        </div>
        <div
            className={cn(
                'absolute -bottom-2 -right-2 h-12 w-12 rounded-full blur-2xl opacity-20',
                trend === 'active' ? 'bg-emerald-500' : trend === 'warning' ? 'bg-amber-500' : 'bg-astra-purple',
            )}
        />
    </div>
);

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
                <div className="flex h-64 items-center justify-center rounded-2xl border border-[#2a2f45] bg-[#131625]">
                    <div className="flex flex-col items-center gap-3">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-astra-purple border-t-transparent" />
                        <span className="text-[0.82rem] text-[#8b8fad]">Übersicht wird geladen...</span>
                    </div>
                </div>
            ) : error ? (
                <SettingsCard>
                    <div className="rounded-md border border-red-500/40 bg-red-500/10 p-4 text-[0.85rem] text-red-200">
                        {error}
                    </div>
                    <div className="mt-3 flex justify-end">
                        <StyledButton variant="secondary" size="sm" onClick={() => window.location.reload()}>
                            Erneut versuchen
                        </StyledButton>
                    </div>
                </SettingsCard>
            ) : (
                <div className="space-y-4">
                    {/* Statistics */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        <StatCard
                            label="Tags insgesamt"
                            value={total}
                            icon={<Tags className="h-5 w-5" />}
                            trend={total > 0 ? 'active' : 'neutral'}
                        />

                        <StatCard
                            label="Vorschau"
                            value={`${Math.min(total, 5)} / ${total}`}
                            icon={<FileText className="h-5 w-5" />}
                            trend={total > 0 ? 'active' : 'neutral'}
                        />

                        <StatCard
                            label="Verwaltung"
                            value={total > 0 ? 'Aktiv' : 'Inaktiv'}
                            icon={<Activity className="h-5 w-5" />}
                            trend={total > 0 ? 'active' : 'warning'}
                        />
                    </div>

                    {/* Main content */}
                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
                        <div className="min-w-0">
                            <SettingsCard
                                header={
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2a2f45] bg-[#1a1f33] text-[#8b8fad]">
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

                                        <span className="shrink-0 rounded-lg border border-[#2a2f45] bg-[#0f111d] px-2.5 py-1 text-xs font-medium text-[#aeb6d2]">
                      {total} Einträge
                    </span>
                                    </div>
                                }
                            >
                                {total === 0 ? (
                                    <div className="py-3">
                                        <div className="rounded-xl border border-dashed border-[#2a2f45] bg-[#0f111d] p-6 text-center">
                                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#2a2f45] bg-[#1a1f33] text-[#8b8fad]">
                                                <Tag className="h-6 w-6" />
                                            </div>

                                            <h3 className="mt-3 text-sm font-semibold text-white">
                                                Noch keine Tags vorhanden
                                            </h3>

                                            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-[#8b8fad]">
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
                                    <div className="divide-y divide-[#22263a]">
                                        {preview.map((item, index) => (
                                            <div
                                                key={item.name}
                                                className="group flex items-start gap-3 py-3.5 first:pt-1 last:pb-1"
                                            >
                                                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2a2f45] bg-[#1a1f33] text-[#8b8fad] transition-colors group-hover:border-astra-purple/30 group-hover:bg-astra-purple/20 group-hover:text-astra-purple">
                                                    <FileText className="h-4 w-4" />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className="truncate text-sm font-semibold text-[#e4e9fa]">
                                                            {item.name}
                                                        </p>

                                                        {index === 0 && (
                                                            <span className="rounded-md border border-[#2a2f45] bg-[#0f111d] px-1.5 py-0.5 text-[0.65rem] font-medium text-[#aeb6d2]">
                                Vorschau
                              </span>
                                                        )}
                                                    </div>

                                                    <p className="mt-1 line-clamp-2 break-words text-xs leading-relaxed text-[#8b8fad]">
                                                        {item.content}
                                                    </p>
                                                </div>

                                                <Link
                                                    to={manageUrl}
                                                    aria-label={`Tag ${item.name} verwalten`}
                                                    className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-[#7e86a5] transition-colors hover:border-astra-purple/30 hover:bg-astra-purple/10 hover:text-astra-purple"
                                                >
                                                    <ArrowRight className="h-4 w-4" />
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {total > 5 && (
                                    <div className="mt-3 border-t border-[#22263a] pt-3">
                                        <Link
                                            to={manageUrl}
                                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-astra-purple transition-colors hover:text-white"
                                        >
                                            Alle {total} Tags anzeigen
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                )}
                            </SettingsCard>
                        </div>

                        {/* Management sidebar */}
                        <div className="space-y-4">
                            <SettingsCard
                                header={
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2a2f45] bg-[#1a1f33] text-[#8b8fad]">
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
                                <p className="text-xs leading-relaxed text-[#8b8fad]">
                                    Verwalte deine vorhandenen Tags oder erstelle neue
                                    benutzerdefinierte Textantworten für deinen Server.
                                </p>

                                <div className="mt-4 space-y-2.5">
                                    <div className="flex items-center justify-between rounded-lg border border-[#2a2f45] bg-[#0f111d] px-3 py-2.5">
                    <span className="text-xs text-[#8b8fad]">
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
                            </SettingsCard>

                            <SettingsCard>
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#2a2f45] bg-[#1a1f33] text-[#8b8fad]">
                                        <ListChecks className="h-4 w-4" />
                                    </div>

                                    <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                        So funktionieren Tags
                                    </h3>
                                </div>

                                <p className="mt-3 text-xs leading-relaxed text-[#8b8fad]">
                                    Tags ermöglichen es dir, häufig benötigte Antworten
                                    zentral zu speichern und jederzeit über den jeweiligen
                                    Tag-Namen abzurufen.
                                </p>
                            </SettingsCard>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TagsOverviewPage;
