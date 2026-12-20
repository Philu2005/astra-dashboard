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
    Copy,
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

    // Klarere Aktivitätsanzeige statt verwirrendem "Backup-Status"
    const hasStatus = Boolean(status?.status);
    const activityValue = running
        ? 'Vorgang läuft'
        : hasStatus
        ? 'Leerlauf'
        : 'Leerlauf (unbekannt)';
    const activityDescription = running
        ? 'Ein Backup/Restore ist aktiv.'
        : hasStatus
        ? 'Der Backup-Dienst ist erreichbar.'
        : 'Dienststatus konnte nicht ermittelt werden.';

    // Gesamtüberblick: Anzahl, Gesamtgröße, Zeitraum (ältestes ↔ jüngstes)
    const totalBytes = backups.reduce((sum, b) => sum + (typeof b.size === 'number' ? b.size : 0), 0);
    const hasKnownTotalSize = totalBytes > 0;
    const totalSizeLabel = hasKnownTotalSize ? formatBytes(totalBytes) : '';
    const dates = backups
        .map((b) => parseAstraDate(b.created_at))
        .filter((d) => !Number.isNaN(d.getTime()));
    const newest = dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : null;
    const oldest = dates.length ? new Date(Math.min(...dates.map((d) => d.getTime()))) : null;
    // Nur einen Zeitraum anzeigen, wenn es wirklich einen gibt (mind. 2 unterschiedliche Zeitpunkte)
    const hasRealRange = Boolean(oldest && newest && oldest.getTime() !== newest.getTime());
    const dateRangeLabel = hasRealRange
        ? `${oldest!.toLocaleDateString('de-DE')} – ${newest!.toLocaleDateString('de-DE')}`
        : '';
    // Beschreibung für die Übersicht dynamisch zusammensetzen; keine verwirrenden Platzhalter
    const overviewDescription = [totalSizeLabel, dateRangeLabel].filter(Boolean).join(' · ') || 'Keine Angaben';

    if (loading) {
        return (
            <div className="space-y-4 pb-8">
                <SettingsPageHeader
                    heading="Backups"
                    description="Sichere deinen Serverzustand und behalte deine Sicherungen im Blick."
                    backTo={`/servers/${guildId}/modules`}
                    backLabel="Modulübersicht"
                />

                <div className="flex h-64 items-center justify-center rounded-2xl border border-[#2a2f45] bg-[#131625]">
                    <div className="flex flex-col items-center gap-3">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-astra-purple border-t-transparent" />
                        <span className="text-[0.82rem] text-[#8b8fad]">Übersicht wird geladen...</span>
                    </div>
                </div>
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
                    <div className="rounded-md border border-red-500/40 bg-red-500/10 p-4 text-[0.85rem] text-red-200">
                        {error}
                    </div>
                    <div className="mt-3 flex justify-end">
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
                        {/* Kreativer Teaser statt redundanter Übersicht */}
                        <StatCard
                            label="Automatische Backups"
                            value={total > 0 ? 'Bald verfügbar' : 'In Planung'}
                            description={
                                total > 0
                                    ? 'Zeitgesteuerte Sicherungen & Aufbewahrungsregeln'
                                    : 'Feature-Preview: Plane wiederkehrende Server-Backups'
                            }
                            icon={<Clock className="h-5 w-5" />}
                            tone={total > 0 ? 'cyan' : 'neutral'}
                        />
                        <StatCard
                            label="Letzte Sicherung"
                            value={
                                last
                                    ? parseAstraDate(last.created_at).toLocaleString('de-DE')
                                    : 'Noch keine'
                            }
                            description={last ? 'Server-Backup' : 'Es wurde noch kein Backup erstellt.'}
                            icon={<Clock className="h-5 w-5" />}
                            tone={last ? 'success' : 'neutral'}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
                        <div className="min-w-0 space-y-3">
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
                                        {backups.slice(0, 5).map((item) => (
                                            <BackupListItem key={item.code} backup={item} />
                                        ))}
                                    </div>
                                )}
                            </SettingsCard>

                            <SettingsCard
                                header={
                                    <CardHeading
                                        icon={<Activity className="h-4 w-4" />}
                                        title="Status"
                                        description="Aktueller Dienststatus und letzte Sicherung."
                                    />
                                }
                            >
                                <div className="space-y-3">
                                    <StatusItem
                                        title="Backup-Dienst"
                                        description={
                                            running
                                                ? 'Ein Vorgang läuft aktuell.'
                                                : 'Kein laufender Backup-Vorgang.'
                                        }
                                        status={running ? 'warn' : 'ok'}
                                        link={`/servers/${guildId}/modules/backups/manage`}
                                        linkText="Details ansehen"
                                    />

                                    <StatusItem
                                        title="Letzte Sicherung"
                                        description={
                                            last
                                                ? `${parseAstraDate(last.created_at).toLocaleString('de-DE')}`
                                                : 'Es wurde noch keine Sicherung erstellt.'
                                        }
                                        status={last ? 'ok' : 'neutral'}
                                        link={`/servers/${guildId}/modules/backups/manage`}
                                        linkText={last ? 'Im Verlauf öffnen' : 'Backup erstellen'}
                                    />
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
        className="group flex items-start gap-4 rounded-2xl border border-[#2a2d4a] bg-[#13152a]/60 p-5 transition-all hover:border-astra-purple/40 hover:bg-astra-purple/5"
    >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#2a2f45] bg-[#1a1f33] text-[#8b8fad] transition-colors group-hover:border-astra-purple/30 group-hover:bg-astra-purple/20 group-hover:text-astra-purple">
            {icon}
        </div>
        <div className="min-w-0 flex-1">
            <p className="text-[1.05rem] font-bold text-[#dbe3ff] transition-colors group-hover:text-white">
                {title}
            </p>
            <p className="mt-1 text-[0.85rem] leading-relaxed text-[#8b8fad] transition-colors group-hover:text-[#a0a8cc]">
                {description}
            </p>
        </div>
        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#626987] transition-all group-hover:translate-x-0.5 group-hover:text-astra-cyan" />
    </Link>
);

export default BackupsOverviewPage;

/* ── Components (aligned with reference pages) ─────────────────── */

interface StatusItemProps {
    title: string;
    description: string;
    status: 'ok' | 'warn' | 'neutral';
    link: string;
    linkText: string;
}

const StatusItem: React.FC<StatusItemProps> = ({ title, description, status, link, linkText }) => (
    <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[#2a2d4a] bg-[#0f111d] p-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div
                className={cn(
                    'h-3 w-3 rounded-full shrink-0',
                    status === 'ok'
                        ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]'
                        : status === 'warn'
                            ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                            : 'bg-[#3a3d5a] shadow-transparent',
                )}
            />
            <div className="min-w-0">
                <p className="text-xs font-medium text-white">{title}</p>
                <p className="text-xs leading-relaxed text-[#8b8fad]">{description}</p>
            </div>
        </div>
        <Link
            to={link}
            className="flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-astra-purple hover:text-astra-purple/80"
        >
            {linkText} <ArrowRight className="h-4 w-4" />
        </Link>
    </div>
);

// Datums-Parser: akzeptiert ISO-Strings, Sekunden- oder Millisekunden-Timestamps
function parseAstraDate(input: string | number | Date): Date {
    if (input instanceof Date) return input;
    if (typeof input === 'number') {
        // Sekunden vs. Millisekunden erkennen
        const ms = input < 1e12 ? input * 1000 : input;
        return new Date(ms);
    }
    // string
    const trimmed = input.trim();
    // numerischer String?
    if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) {
        const num = Number(trimmed);
        const ms = Math.abs(num) < 1e12 ? num * 1000 : num; // Sekunden -> ms
        return new Date(ms);
    }
    // sonst normales Date-Parsing (ISO, RFC2822, etc.)
    return new Date(trimmed);
}

// Byte-Größen formatiert (B, KB, MB, GB, TB)
function formatBytes(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'] as const;
    let i = 0;
    let val = bytes;
    while (val >= 1024 && i < units.length - 1) {
        val = val / 1024;
        i++;
    }
    const digits = i === 0 ? 0 : 1; // Bytes ohne Nachkommastellen, ab KB eine Nachkommastelle
    return `${val.toFixed(digits)} ${units[i]}`;
}

// Hilfsfunktion: "Backup vom 21. Dezember 2026"
function formatDisplayName(dateIso: string): string {
    try {
        const d = parseAstraDate(dateIso);
        if (Number.isNaN(d.getTime())) return 'Backup';
        const formatted = d.toLocaleDateString('de-DE', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
        return `Backup vom ${formatted}`;
    } catch {
        return 'Backup';
    }
}

// Einzelnes Listenelement mit Spoiler für den Backup-Code
const BackupListItem: React.FC<{ backup: import('@/services/backups-api').Backup }> = ({ backup }) => {
    const [revealed, setRevealed] = React.useState(false);
    const [copied, setCopied] = React.useState(false);

    const onReveal = () => {
        setRevealed(true);
    };

    const onCopy = async () => {
        try {
            await navigator.clipboard.writeText(backup.code);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
        } catch {
            // ignore silently
        }
    };

    const displayName = formatDisplayName(backup.created_at);

    return (
        <div className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-astra-cyan/15 bg-astra-cyan/10 text-astra-cyan">
                <HardDrive className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#dbe3ff]">{displayName}</p>

                {/* Zeile: Backup-Code (Spoiler) */}
                <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5 text-xs">
                    <span className="shrink-0 text-[#858ba8]">Backup-Code</span>
                    <button
                        type="button"
                        onClick={onReveal}
                        className="inline-flex min-w-0 items-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-left transition-colors hover:border-astra-cyan/30 hover:bg-astra-cyan/5"
                        title="Backup-Code anzeigen"
                    >
                        <span
                            className={`min-w-0 break-all rounded-sm px-1 py-0.5 font-mono text-[0.72rem] tracking-wide ${
                                revealed
                                    ? 'bg-[#252b43] text-[#dbe3ff]'
                                    : 'bg-[#252b43] text-transparent [text-shadow:0_0_8px_rgba(219,227,255,0.9)]'
                            }`}
                        >
                            {backup.code}
                        </span>
                    </button>
                    <button
                        type="button"
                        onClick={onCopy}
                        className="inline-flex items-center justify-center rounded-md border border-transparent p-1 transition-colors hover:border-astra-cyan/30 hover:bg-astra-cyan/5"
                        title="Backup-Code kopieren"
                    >
                        {copied ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                            <Copy className="h-3.5 w-3.5 text-[#858ba8]" />
                        )}
                    </button>
                </div>

                {/* Zeile: Datum + Größe */}
                <p className="mt-1 text-xs text-[#858ba8]">
                    {parseAstraDate(backup.created_at).toLocaleString('de-DE')}
                    {' · '}
                    {typeof backup.size === 'number'
                        ? `${(backup.size / 1024 / 1024).toFixed(1)} MB`
                        : 'Größe unbekannt'}
                </p>
            </div>
        </div>
    );
};
