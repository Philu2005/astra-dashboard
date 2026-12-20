
import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    Archive,
    Settings,
    HardDrive,
    Activity,
    AlertTriangle,
    CheckCircle2,
    ArrowRight,
    Clock,
    RefreshCw,
} from 'lucide-react';

import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import {
    backupsApi,
    type BackupsResponse,
    type BackupStatusResponse,
} from '@/services/backups-api';
import { StyledButton } from '@/components/ui/StyledButton';
import { cn } from '@/lib/utils';

const BackupsOverviewPage: React.FC = () => {
    const { guildId } = useParams<{ guildId: string }>();

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [list, setList] = useState<BackupsResponse | null>(null);
    const [status, setStatus] = useState<BackupStatusResponse | null>(null);

    const requestId = useRef(0);

    const loadData = async (silent = false) => {
        if (!guildId) return;

        const currentRequest = ++requestId.current;

        if (silent) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setError(null);

        try {
            const [backupList, backupStatus] = await Promise.all([
                backupsApi.list(guildId),
                backupsApi.status(guildId),
            ]);

            if (currentRequest !== requestId.current) return;

            setList(backupList);
            setStatus(backupStatus);
        } catch (e: unknown) {
            if (currentRequest !== requestId.current) return;

            setError(
                e instanceof Error
                    ? e.message
                    : 'Die Backup-Übersicht konnte nicht geladen werden.',
            );
        } finally {
            if (currentRequest === requestId.current) {
                setLoading(false);
                setRefreshing(false);
            }
        }
    };

    useEffect(() => {
        requestId.current += 1;
        setList(null);
        setStatus(null);
        setError(null);

        if (!guildId) {
            setLoading(false);
            return;
        }

        void loadData();

        return () => {
            requestId.current += 1;
        };
    }, [guildId]);

    const backups = list?.backups ?? [];
    const total = backups.length;
    const running = status?.status === 'running';
    const last = backups[0];

    const statusLabel = status?.status
        ? status.status === 'running'
            ? 'Läuft'
            : status.status
        : 'Unbekannt';

    if (loading) {
        return (
            <div className="space-y-4 pb-8">
                <SettingsPageHeader
                    heading="Backups"
                    description="Sichere deinen Serverzustand und behalte deine Sicherungen im Blick."
                    backTo={`/servers/${guildId}/modules`}
                    backLabel="Modulübersicht"
                />

                <SettingsCard>
                    <div className="flex min-h-52 flex-col items-center justify-center gap-3">
                        <RefreshCw className="h-7 w-7 animate-spin text-astra-cyan" />
                        <p className="text-sm text-[#8b8fad]">
                            Backup-Übersicht wird geladen …
                        </p>
                    </div>
                </SettingsCard>
            </div>
        );
    }

    return (
        <div className="space-y-5 pb-8">
            <SettingsPageHeader
                heading="Backups"
                description="Sichere deinen Serverzustand und behalte deine Sicherungen im Blick."
                backTo={`/servers/${guildId}/modules`}
                backLabel="Modulübersicht"
            />

            {error ? (
                <SettingsCard>
                    <div className="flex flex-col items-center gap-3 py-8 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/10 text-rose-400">
                            <AlertTriangle className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="font-semibold text-[#dbe3ff]">
                                Backups konnten nicht geladen werden
                            </p>
                            <p className="mt-1 max-w-lg text-sm text-[#8b8fad]">
                                {error}
                            </p>
                        </div>
                        <StyledButton
                            size="sm"
                            variant="secondary"
                            leftIcon={<RefreshCw className="h-4 w-4" />}
                            onClick={() => void loadData()}
                        >
                            Erneut versuchen
                        </StyledButton>
                    </div>
                </SettingsCard>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        <StatCard
                            label="Gespeicherte Backups"
                            value={total}
                            description="Vorhandene Sicherungen"
                            icon={<Archive className="h-5 w-5" />}
                            tone="purple"
                        />
                        <StatCard
                            label="Backup-Status"
                            value={statusLabel}
                            description={
                                running
                                    ? 'Aktuell wird ein Vorgang ausgeführt.'
                                    : 'Aktueller Status des Backup-Dienstes'
                            }
                            icon={<Activity className="h-5 w-5" />}
                            tone={running ? 'warning' : 'cyan'}
                        />
                        <StatCard
                            label="Letzte Sicherung"
                            value={
                                last
                                    ? new Date(last.created_at).toLocaleString('de-DE')
                                    : 'Noch keine'
                            }
                            description={
                                last
                                    ? last.name || last.code
                                    : 'Es wurde noch kein Backup erstellt.'
                            }
                            icon={<Clock className="h-5 w-5" />}
                            tone={last ? 'success' : 'neutral'}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
                        <div className="min-w-0 space-y-4">
                            <SettingsCard
                                header={
                                    <CardHeading
                                        icon={<Archive className="h-4 w-4" />}
                                        title="Letzte Sicherungen"
                                        description="Die zuletzt gespeicherten Backups dieses Servers."
                                    />
                                }
                            >
                                {total === 0 ? (
                                    <EmptyState
                                        icon={<Archive className="h-6 w-6" />}
                                        title="Noch keine Backups vorhanden"
                                        description="Für diesen Server wurden bisher keine Sicherungen gespeichert."
                                    />
                                ) : (
                                    <div className="divide-y divide-[#252a40]">
                                        {backups.slice(0, 5).map((backup) => (
                                            <div
                                                key={backup.code}
                                                className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                                            >
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-astra-cyan/15 bg-astra-cyan/10 text-astra-cyan">
                                                    <HardDrive className="h-4 w-4" />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-semibold text-[#dbe3ff]">
                                                        {backup.name || backup.code}
                                                    </p>
                                                    <p className="mt-1 text-xs text-[#858ba8]">
                                                        {new Date(backup.created_at).toLocaleString('de-DE')}
                                                        {' · '}
                                                        {typeof backup.size === 'number'
                                                            ? `${(backup.size / 1024 / 1024).toFixed(1)} MB`
                                                            : 'Größe unbekannt'}
                                                    </p>
                                                </div>

                                                <span className="hidden rounded-lg border border-[#303650] bg-[#171b2d] px-2.5 py-1 text-xs text-[#9ba2c0] sm:inline-flex">
                          {backup.code}
                        </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </SettingsCard>

                            <SettingsCard
                                header={
                                    <CardHeading
                                        icon={<Activity className="h-4 w-4" />}
                                        title="Status & Hinweise"
                                        description="Informationen zum aktuellen Backup-Vorgang."
                                    />
                                }
                            >
                                <div
                                    className={cn(
                                        'flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between',
                                        running
                                            ? 'border-amber-500/20 bg-amber-500/[0.06]'
                                            : 'border-emerald-500/15 bg-emerald-500/[0.04]',
                                    )}
                                >
                                    <div className="flex min-w-0 items-start gap-3">
                                        <div
                                            className={cn(
                                                'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
                                                running
                                                    ? 'border-amber-500/20 bg-amber-500/10 text-amber-400'
                                                    : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
                                            )}
                                        >
                                            {running ? (
                                                <AlertTriangle className="h-4 w-4" />
                                            ) : (
                                                <CheckCircle2 className="h-4 w-4" />
                                            )}
                                        </div>

                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-[#dbe3ff]">
                                                {running
                                                    ? 'Ein Vorgang läuft aktuell'
                                                    : 'Kein laufender Backup-Vorgang'}
                                            </p>
                                            <p className="mt-1 text-xs leading-relaxed text-[#8b8fad]">
                                                {running
                                                    ? 'Bitte warte, bis der aktuelle Vorgang abgeschlossen ist.'
                                                    : 'Aktuell wird kein Backup-Vorgang als laufend gemeldet.'}
                                            </p>
                                        </div>
                                    </div>

                                    <Link
                                        to={`/servers/${guildId}/modules/backups/manage`}
                                        className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-astra-cyan transition-colors hover:text-astra-cyan/75"
                                    >
                                        Details ansehen
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </SettingsCard>
                        </div>

                        <div className="space-y-4">
                            <SettingsCard
                                header={
                                    <CardHeading
                                        icon={<Settings className="h-4 w-4" />}
                                        title="Verwaltung"
                                        description="Aktionen und weitere Einstellungen."
                                    />
                                }
                            >
                                <div className="space-y-3">
                                    <NavigationTile
                                        to={`/servers/${guildId}/modules/backups/manage`}
                                        title="Backups verwalten"
                                        description="Sicherungen erstellen, wiederherstellen und löschen."
                                        icon={<Settings className="h-5 w-5" />}
                                    />
                                    <NavigationTile
                                        to={`/servers/${guildId}/modules/backups/import-export`}
                                        title="Import & Export"
                                        description="Backups als Datei sichern oder importieren."
                                        icon={<Archive className="h-5 w-5" />}
                                    />
                                </div>
                            </SettingsCard>

                            <SettingsCard>
                                <div className="flex items-start gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-astra-cyan/15 bg-astra-cyan/10 text-astra-cyan">
                                        <HardDrive className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-[#dbe3ff]">
                                            Backup-Sicherheit
                                        </p>
                                        <p className="mt-1 text-xs leading-relaxed text-[#8b8fad]">
                                            Bewahre wichtige Sicherungen zusätzlich außerhalb deines
                                            Discord-Servers auf.
                                        </p>
                                    </div>
                                </div>
                            </SettingsCard>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <StyledButton
                            size="sm"
                            variant="secondary"
                            leftIcon={
                                <RefreshCw
                                    className={cn('h-4 w-4', refreshing && 'animate-spin')}
                                />
                            }
                            disabled={refreshing}
                            onClick={() => void loadData(true)}
                        >
                            Aktualisieren
                        </StyledButton>
                    </div>
                </>
            )}
        </div>
    );
};

interface StatCardProps {
    label: string;
    value: string | number;
    description: string;
    icon: React.ReactNode;
    tone: 'purple' | 'cyan' | 'success' | 'warning' | 'neutral';
}

const StatCard: React.FC<StatCardProps> = ({
                                               label,
                                               value,
                                               description,
                                               icon,
                                               tone,
                                           }) => {
    const toneClasses = {
        purple: 'border-astra-purple/20 bg-astra-purple/10 text-astra-purple',
        cyan: 'border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan',
        success: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
        warning: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
        neutral: 'border-[#303650] bg-[#1a1f33] text-[#9299b8]',
    };

    return (
        <div className="relative min-w-0 overflow-hidden rounded-2xl border border-[#2d3246] bg-[#141728] p-5 transition-colors hover:border-[#3a4060]">
            <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#858ba8]">
                    {label}
                </p>
                <div
                    className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
                        toneClasses[tone],
                    )}
                >
                    {icon}
                </div>
            </div>

            <p className="mt-4 break-words text-xl font-semibold text-white">
                {value}
            </p>
            <p className="mt-1 line-clamp-2 text-xs text-[#858ba8]">
                {description}
            </p>
        </div>
    );
};

const CardHeading: React.FC<{
    icon: React.ReactNode;
    title: string;
    description: string;
}> = ({ icon, title, description }) => (
    <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-astra-cyan/15 bg-astra-cyan/10 text-astra-cyan">
            {icon}
        </div>
        <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#dbe3ff]">{title}</h3>
            <p className="mt-0.5 text-xs text-[#858ba8]">{description}</p>
        </div>
    </div>
);

const EmptyState: React.FC<{
    icon: React.ReactNode;
    title: string;
    description: string;
}> = ({ icon, title, description }) => (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#303650] bg-[#0f1220]/60 px-5 py-9 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#303650] bg-[#171b2d] text-[#858ba8]">
            {icon}
        </div>
        <p className="text-sm font-semibold text-[#dbe3ff]">{title}</p>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#858ba8]">
            {description}
        </p>
    </div>
);

const NavigationTile: React.FC<{
    to: string;
    title: string;
    description: string;
    icon: React.ReactNode;
}> = ({ to, title, description, icon }) => (
    <Link
        to={to}
        className="group flex items-start gap-3 rounded-xl border border-[#2d3246] bg-[#0f1220]/60 p-3.5 transition-all hover:border-astra-purple/40 hover:bg-astra-purple/[0.06]"
    >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#303650] bg-[#171b2d] text-[#9299b8] transition-colors group-hover:border-astra-purple/30 group-hover:bg-astra-purple/10 group-hover:text-astra-purple">
            {icon}
        </div>
        <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#dbe3ff] transition-colors group-hover:text-white">
                {title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#858ba8]">
                {description}
            </p>
        </div>
        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#626987] transition-all group-hover:translate-x-0.5 group-hover:text-astra-cyan" />
    </Link>
);

export default BackupsOverviewPage;
