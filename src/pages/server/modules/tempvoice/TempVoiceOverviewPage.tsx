
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    Activity,
    ArrowRight,
    Eye,
    EyeOff,
    Info,
    Mic,
    Settings,
    Shield,
    Users,
} from 'lucide-react';

import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleSettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { tempVoiceApi, type TempVoiceConfig } from '@/services/tempvoice-api';
import { serversApi, type GuildChannel, type GuildCategory } from '@/services/servers-api';

interface StatCardProps {
    label: string;
    value: string;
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
        purple: 'border-astra-purple/20 bg-astra-purple/10 text-astra-purple',
        cyan: 'border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan',
        green: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
    };

    return (
        <div className="relative min-w-0 overflow-hidden rounded-2xl border border-[#2d3246] bg-[#141728] p-4 shadow-sm transition-colors duration-200 hover:border-astra-purple/40 sm:p-5">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-[0.75rem] font-semibold uppercase tracking-wider text-[#8b8fad]">
                        {label}
                    </p>
                    <p className="mt-2 truncate text-xl font-bold leading-tight text-white sm:text-2xl">
                        {value}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#8b8fad]">
                        {description}
                    </p>
                </div>

                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${accentClasses[accent]}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
};

type StatusType = 'active' | 'inactive' | 'warning';

interface StatusRowProps {
    title: string;
    description: string;
    status: StatusType;
    link: string;
    linkLabel: string;
}

const StatusRow: React.FC<StatusRowProps> = ({
                                                 title,
                                                 description,
                                                 status,
                                                 link,
                                                 linkLabel,
                                             }) => {
    const statusConfig = {
        active: {
            dot: 'bg-emerald-400 shadow-[0_0_9px_rgba(52,211,153,0.65)]',
            label: 'Aktiv',
            text: 'text-emerald-400',
        },
        inactive: {
            dot: 'bg-[#737b98]',
            label: 'Inaktiv',
            text: 'text-[#8b8fad]',
        },
        warning: {
            dot: 'bg-amber-400 shadow-[0_0_9px_rgba(251,191,36,0.55)]',
            label: 'Eingeschränkt',
            text: 'text-amber-400',
        },
    };

    const currentStatus = statusConfig[status];

    return (
        <div className="group flex flex-col gap-3 rounded-xl border border-[#2d3246] bg-[#101321]/80 p-3.5 transition-all duration-200 hover:border-[#414966] hover:bg-[#121629] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
                <span
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${currentStatus.dot}`}
                    aria-label={currentStatus.label}
                />

                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="text-sm font-semibold text-[#dbe3ff]">
                            {title}
                        </p>
                        <span className={`text-[10px] font-semibold uppercase tracking-wider ${currentStatus.text}`}>
                            {currentStatus.label}
                        </span>
                    </div>

                    <p className="mt-1 break-words text-xs leading-relaxed text-[#8b8fad]">
                        {description}
                    </p>
                </div>
            </div>

            <Link
                to={link}
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-astra-cyan transition-colors hover:text-white sm:ml-4"
            >
                {linkLabel}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
        </div>
    );
};

const TempVoiceOverviewPage: React.FC = () => {
    const { guildId } = useParams<{ guildId: string }>();

    const [config, setConfig] = useState<TempVoiceConfig | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [channels, setChannels] = useState<GuildChannel[]>([]);
    const [categories, setCategories] = useState<GuildCategory[]>([]);

    useEffect(() => {
        let active = true;

        const loadConfig = async () => {
            if (!guildId) {
                setError('Es konnte kein Server ausgewählt werden.');
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);
            setConfig(null);

            try {
                const [response, chRes, catRes] = await Promise.all([
                    tempVoiceApi.getConfig(guildId),
                    serversApi.getChannels(guildId),
                    serversApi.getCategories(guildId),
                ]);

                if (!active) return;

                setConfig(response ?? null);
                setChannels(Array.isArray(chRes?.channels) ? chRes.channels : []);
                setCategories(Array.isArray(catRes?.categories) ? catRes.categories : []);
            } catch (err: unknown) {
                if (!active) return;

                setError(
                    err instanceof Error
                        ? err.message
                        : 'Die Temporary-Voice-Konfiguration konnte nicht geladen werden.',
                );
            } finally {
                if (active) setLoading(false);
            }
        };

        void loadConfig();

        return () => {
            active = false;
        };
    }, [guildId]);

    const enabled = !!config?.enabled;
    const visibility = enabled ? config?.visibility : undefined;

    const visibilityLabel = !enabled
        ? '–'
        : visibility === 'rolle'
            ? 'Rollenbasiert'
            : visibility === 'privat'
                ? 'Privat'
                : 'Öffentlich';

    const settingsUrl = `/servers/${guildId}/modules/tempvoice/manage`;

    const hubChannel = channels.find(c => c.id === config?.hub_channel_id);
    const category = categories.find(c => c.id === config?.category_id);

    const categoryVoiceChannels = channels
        .filter(c => c.type === 2 && c.parent_id === config?.category_id)
        .sort((a, b) => a.position - b.position);

    const topVoice = categoryVoiceChannels.slice(0, 6);
    const moreCount = Math.max(0, categoryVoiceChannels.length - topVoice.length);

    return (
        <div className="space-y-4 pb-8">
            <SettingsPageHeader
                heading="Temporary Voice"
                description="Verwalte automatisch erstellte Sprachkanäle und deren Zugriffsberechtigungen."
                backTo={`/servers/${guildId}/modules`}
                backLabel="Modulübersicht"
            />

            {loading ? (
                <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-2xl border border-[#2d3246] bg-[#141728]">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-astra-purple border-t-transparent" />
                    <span className="text-xs text-[#8b8fad]">
                        Aktuelle Konfiguration wird geladen ...
                    </span>
                </div>
            ) : error ? (
                <ModuleSettingsCard size="md">
                    <div className="flex items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-500/[0.07] p-4">
                        <Info className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                        <div>
                            <p className="text-sm font-semibold text-rose-300">
                                Konfiguration konnte nicht geladen werden
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-rose-200/80">
                                {error}
                            </p>
                        </div>
                    </div>
                </ModuleSettingsCard>
            ) : (
                <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        <StatCard
                            label="Modulstatus"
                            value={enabled ? 'Aktiv' : 'Inaktiv'}
                            description={
                                enabled
                                    ? 'Temporary Voice ist eingerichtet.'
                                    : 'Das Modul ist derzeit nicht aktiv.'
                            }
                            icon={<Activity className="h-5 w-5" />}
                            accent={enabled ? 'green' : 'purple'}
                        />

                        <StatCard
                            label="Sichtbarkeit"
                            value={visibilityLabel}
                            description="Aktuelle Zugriffsregel für temporäre Kanäle."
                            icon={
                                visibility === 'privat' || visibility === 'rolle'
                                    ? <EyeOff className="h-5 w-5" />
                                    : <Eye className="h-5 w-5" />
                            }
                            accent="cyan"
                        />

                        <StatCard
                            label="Zugriff"
                            value={
                                !enabled
                                    ? 'Nicht aktiv'
                                    : visibility === 'rolle'
                                        ? 'Mit Rolle'
                                        : visibility === 'privat'
                                            ? 'Privat'
                                            : 'Offen'
                            }
                            description="Wer temporäre Sprachkanäle nutzen kann."
                            icon={<Shield className="h-5 w-5" />}
                            accent="purple"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
                        <div className="min-w-0 space-y-4">
                            <ModuleSettingsCard
                                size="md"
                                header={
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan">
                                            <Activity className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                                Status & Konfiguration
                                            </h3>
                                            <p className="text-xs text-[#8b8fad]">
                                                Aktueller Zustand des Moduls
                                            </p>
                                        </div>
                                    </div>
                                }
                            >
                                <div className="space-y-2.5">
                                    <StatusRow
                                        title="Temporary Voice"
                                        description={
                                            enabled
                                                ? 'Das System ist auf diesem Server aktiv.'
                                                : 'Das System ist aktuell nicht eingerichtet.'
                                        }
                                        status={enabled ? 'active' : 'inactive'}
                                        link={settingsUrl}
                                        linkLabel={enabled ? 'Einstellungen' : 'Konfigurieren'}
                                    />

                                    <StatusRow
                                        title="Sichtbarkeit"
                                        description={
                                            !enabled
                                                ? 'Keine aktive Konfiguration vorhanden.'
                                                : visibility === 'rolle'
                                                    ? 'Der Zugriff ist an eine bestimmte Discord-Rolle gebunden.'
                                                    : visibility === 'privat'
                                                        ? 'Die temporären Kanäle sind privat konfiguriert.'
                                                        : 'Es ist keine zusätzliche Rollenbeschränkung eingerichtet.'
                                        }
                                        status={
                                            !enabled
                                                ? 'inactive'
                                                : visibility === 'rolle'
                                                    ? 'warning'
                                                    : 'active'
                                        }
                                        link={settingsUrl}
                                        linkLabel="Details"
                                    />

                                    <StatusRow
                                        title="Rollenbeschränkung"
                                        description={
                                            !enabled
                                                ? 'Nicht konfiguriert.'
                                                : visibility === 'rolle'
                                                    ? 'Für die Nutzung ist eine bestimmte Rolle vorgesehen.'
                                                    : 'Aktuell ist keine Rollenbindung aktiviert.'
                                        }
                                        status={
                                            enabled && visibility === 'rolle'
                                                ? 'active'
                                                : 'inactive'
                                        }
                                        link={settingsUrl}
                                        linkLabel="Ansehen"
                                    />
                                </div>
                            </ModuleSettingsCard>

                            <ModuleSettingsCard
                                size="md"
                                header={
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan">
                                            <Mic className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                                Kanäle
                                            </h3>
                                            <p className="text-xs text-[#8b8fad]">
                                                Hub & Kategorie-Kanäle
                                            </p>
                                        </div>
                                    </div>
                                }
                            >
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2.5 rounded-lg border border-[#2d3246] bg-[#0f1220]/70 px-3 py-2.5">
                                        <Mic className="h-4 w-4 shrink-0 text-[#7de3ff]" />
                                        <div className="min-w-0">
                                            <p className="text-xs text-[#8a90ad]">Join-Hub</p>
                                            <p className="truncate text-sm text-[#c1c7de]">
                                                {hubChannel?.name || config?.hub_channel_id || '–'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2.5 rounded-lg border border-[#2d3246] bg-[#0f1220]/70 px-3 py-2.5">
                                        <Info className="h-4 w-4 shrink-0 text-[#7de3ff]" />
                                        <div className="min-w-0">
                                            <p className="text-xs text-[#8a90ad]">Kategorie</p>
                                            <p className="truncate text-sm text-[#c1c7de]">
                                                {category?.name || config?.category_id || '–'}
                                            </p>
                                        </div>
                                    </div>

                                    {enabled && (
                                        <div className="rounded-xl border border-[#2d3246] bg-[#0f1220]/70 p-3">
                                            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#8b8fad]">
                                                Voice-Kanäle in Kategorie
                                            </p>

                                            {topVoice.length === 0 ? (
                                                <p className="text-xs text-[#8b8fad]">
                                                    Keine Voice-Kanäle in der konfigurierten Kategorie gefunden.
                                                </p>
                                            ) : (
                                                <ul className="space-y-1.5">
                                                    {topVoice.map(vc => (
                                                        <li
                                                            key={vc.id}
                                                            className="flex items-center gap-2 text-sm text-[#c1c7de]"
                                                        >
                                                            <span className="inline-block h-1.5 w-1.5 rounded-full bg-astra-cyan" />
                                                            <span className="truncate">{vc.name}</span>
                                                        </li>
                                                    ))}

                                                    {moreCount > 0 && (
                                                        <li className="text-xs text-[#8b8fad]">
                                                            … und {moreCount} weitere
                                                        </li>
                                                    )}
                                                </ul>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </ModuleSettingsCard>

                            <ModuleSettingsCard
                                size="md"
                                header={
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-astra-purple/20 bg-astra-purple/10 text-astra-purple">
                                            <Info className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                                Informationen
                                            </h3>
                                            <p className="text-xs text-[#8b8fad]">
                                                Über das Temporary-Voice-System
                                            </p>
                                        </div>
                                    </div>
                                }
                            >
                                <p className="text-xs leading-relaxed text-[#9ca2be]">
                                    Temporary Voice ermöglicht es Mitgliedern, über einen
                                    Join-Hub automatisch temporäre Sprachkanäle zu erstellen.
                                    Die Sichtbarkeitseinstellungen bestimmen, wer diese
                                    Kanäle nutzen darf.
                                </p>

                                <div className="mt-4 flex items-start gap-3 rounded-xl border border-astra-purple/15 bg-astra-purple/[0.06] p-3.5">
                                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-astra-purple" />
                                    <p className="text-xs leading-relaxed text-[#9ca2be]">
                                        Nutze rollenbasierte Zugriffe für geschlossene
                                        Team-Bereiche und öffentliche Zugriffe für offene
                                        Community-Räume.
                                    </p>
                                </div>
                            </ModuleSettingsCard>
                        </div>

                        <div className="min-w-0">
                            <ModuleSettingsCard
                                size="md"
                                header={
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-astra-purple/20 bg-astra-purple/10 text-astra-purple">
                                            <Settings className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                                Konfiguration
                                            </h3>
                                            <p className="text-xs text-[#8b8fad]">
                                                Systemeinstellungen
                                            </p>
                                        </div>
                                    </div>
                                }
                            >
                                <p className="text-xs leading-relaxed text-[#8b8fad]">
                                    Passe die Sichtbarkeit und die Rollenanforderungen deiner
                                    temporären Sprachkanäle an.
                                </p>

                                <div className="mt-4 space-y-2.5">
                                    <div className="flex items-center justify-between rounded-lg border border-[#2d3246] bg-[#0f1220]/70 px-3 py-2.5">
                                        <span className="text-xs text-[#8b8fad]">
                                            Aktueller Status
                                        </span>
                                        <span className={`text-xs font-semibold ${enabled ? 'text-emerald-400' : 'text-[#8b8fad]'}`}>
                                            {enabled ? 'Aktiv' : 'Inaktiv'}
                                        </span>
                                    </div>

                                    <Link
                                        to={settingsUrl}
                                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-astra-purple/30 bg-astra-purple/10 px-4 py-3 text-sm font-semibold text-[#dbe3ff] transition-colors hover:border-astra-purple/50 hover:bg-astra-purple/15"
                                    >
                                        Einstellungen öffnen
                                        <ArrowRight className="h-4 w-4 text-astra-cyan" />
                                    </Link>
                                </div>
                            </ModuleSettingsCard>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TempVoiceOverviewPage;
