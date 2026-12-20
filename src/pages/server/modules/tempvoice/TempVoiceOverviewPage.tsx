
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    Activity,
    AlertTriangle,
    Archive,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Clock,
    Database,
    Download,
    FileText,
    FolderTree,
    HardDrive,
    Hash,
    Info,
    Layers3,
    Loader2,
    Plus,
    RefreshCw,
    RotateCcw,
    Server,
    Shield,
    ShieldCheck,
    Trash2,
} from 'lucide-react';

import {
    backupsApi,
    BackupsApiError,
    type Backup,
    type FullBackupDataMeta,
    type BackupRoleEntry,
    type BackupCategoryEntry,
    type BackupChannelEntry,
} from '@/services/backups-api';

import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleSettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { StyledButton } from '@/components/ui/StyledButton';
import { AstraConfirmDialog } from '@/components/ui/AstraConfirmDialog';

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

interface StatusRowProps {
    title: string;
    description: string;
    status: 'active' | 'inactive' | 'warning';
    action?: () => void;
    actionLabel?: string;
}

const StatusRow: React.FC<StatusRowProps> = ({
                                                 title,
                                                 description,
                                                 status,
                                                 action,
                                                 actionLabel,
                                             }) => {
    const statusClasses = {
        active: 'bg-emerald-400 shadow-emerald-400/40',
        inactive: 'bg-[#737b98]',
        warning: 'bg-amber-400 shadow-amber-400/40',
    };

    return (
        <div className="flex flex-col gap-3 rounded-xl border border-[#2d3246] bg-[#101321]/80 p-3.5 transition-colors hover:border-[#3a4060] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
        <span
            className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full shadow-[0_0_8px] ${statusClasses[status]}`}
        />

                <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#dbe3ff]">{title}</p>
                    <p className="mt-0.5 break-words text-xs leading-relaxed text-[#8b8fad]">
                        {description}
                    </p>
                </div>
            </div>

            {action && actionLabel && (
                <button
                    type="button"
                    onClick={action}
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-astra-cyan transition-colors hover:text-white sm:ml-4"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
};

interface DetailState {
    loading: boolean;
    error: string | null;
    data: FullBackupDataMeta | null;
}

const BackupsPage: React.FC = () => {
    const { guildId } = useParams<{ guildId: string }>();

    const [backups, setBackups] = useState<Backup[]>([]);
    const [statusInfo, setStatusInfo] = useState<{
        status?: string;
        progress?: number;
        error?: string;
    } | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [feedback, setFeedback] = useState<{
        type: 'success' | 'error';
        message: string;
    } | null>(null);

    const [expandedCode, setExpandedCode] = useState<string | null>(null);
    const [detailMap, setDetailMap] = useState<Record<string, DetailState>>({});
    const [fullView, setFullView] = useState<Record<string, boolean>>({});

    const [creating, setCreating] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<Backup | null>(null);
    const [restoreTarget, setRestoreTarget] = useState<Backup | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    const activeGuildRef = useRef(guildId);
    const requestIdRef = useRef(0);

    const loadData = useCallback(async (gid: string) => {
        const requestId = ++requestIdRef.current;

        setLoading(true);
        setError(null);

        try {
            const [backupResponse, statusResponse] = await Promise.all([
                backupsApi.list(gid),
                backupsApi.status(gid).catch(() => null),
            ]);

            if (
                activeGuildRef.current !== gid ||
                requestIdRef.current !== requestId
            ) {
                return;
            }

            setBackups(backupResponse.backups || []);
            setStatusInfo(statusResponse);
        } catch (err) {
            if (
                activeGuildRef.current !== gid ||
                requestIdRef.current !== requestId
            ) {
                return;
            }

            setError(
                err instanceof BackupsApiError
                    ? err.message
                    : 'Backups konnten nicht geladen werden.',
            );
        } finally {
            if (
                activeGuildRef.current === gid &&
                requestIdRef.current === requestId
            ) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        activeGuildRef.current = guildId;
        setExpandedCode(null);
        setDetailMap({});
        setFullView({});
        setFeedback(null);

        if (guildId) {
            void loadData(guildId);
        } else {
            setLoading(false);
        }

        return () => {
            requestIdRef.current += 1;
        };
    }, [guildId, loadData]);

    const handleCreate = async () => {
        if (!guildId || creating || isRunning) return;

        setCreating(true);
        setFeedback(null);

        try {
            await backupsApi.create(guildId);
            await loadData(guildId);

            setFeedback({
                type: 'success',
                message: 'Backup wurde zur Erstellung eingereiht.',
            });
        } catch (err) {
            setFeedback({
                type: 'error',
                message:
                    err instanceof BackupsApiError
                        ? err.message
                        : 'Fehler beim Erstellen des Backups.',
            });
        } finally {
            setCreating(false);
        }
    };

    const handleDelete = async () => {
        if (!guildId || !deleteTarget || actionLoading) return;

        setActionLoading(true);

        try {
            await backupsApi.remove(guildId, deleteTarget.code);

            setDeleteTarget(null);
            setExpandedCode((current) =>
                current === deleteTarget.code ? null : current,
            );

            setDetailMap((current) => {
                const next = { ...current };
                delete next[deleteTarget.code];
                return next;
            });

            await loadData(guildId);

            setFeedback({
                type: 'success',
                message: 'Backup wurde erfolgreich gelöscht.',
            });
        } catch (err) {
            setFeedback({
                type: 'error',
                message:
                    err instanceof BackupsApiError
                        ? err.message
                        : 'Fehler beim Löschen des Backups.',
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleRestore = async () => {
        if (!guildId || !restoreTarget || actionLoading) return;

        setActionLoading(true);

        try {
            await backupsApi.restore(guildId, restoreTarget.code);
            setRestoreTarget(null);

            await loadData(guildId);

            setFeedback({
                type: 'success',
                message: 'Wiederherstellung wurde gestartet.',
            });
        } catch (err) {
            setFeedback({
                type: 'error',
                message:
                    err instanceof BackupsApiError
                        ? err.message
                        : 'Fehler bei der Wiederherstellung.',
            });
        } finally {
            setActionLoading(false);
        }
    };

    const toggleExpand = async (code: string) => {
        if (!guildId) return;

        if (expandedCode === code) {
            setExpandedCode(null);
            return;
        }

        setExpandedCode(code);

        if (detailMap[code]?.data || detailMap[code]?.loading) return;

        setDetailMap((current) => ({
            ...current,
            [code]: {
                loading: true,
                error: null,
                data: null,
            },
        }));

        try {
            const response = await backupsApi.detailFull(guildId, code);

            if (activeGuildRef.current !== guildId) return;

            setDetailMap((current) => ({
                ...current,
                [code]: {
                    loading: false,
                    error: null,
                    data: response.data,
                },
            }));

            setFullView((current) => ({
                ...current,
                [code]: current[code] ?? false,
            }));
        } catch (err) {
            if (activeGuildRef.current !== guildId) return;

            setDetailMap((current) => ({
                ...current,
                [code]: {
                    loading: false,
                    error:
                        err instanceof BackupsApiError
                            ? err.message
                            : 'Details konnten nicht geladen werden.',
                    data: null,
                },
            }));
        }
    };

    const retryDetails = async (code: string) => {
        if (!guildId) return;

        setDetailMap((current) => ({
            ...current,
            [code]: {
                loading: true,
                error: null,
                data: null,
            },
        }));

        try {
            const response = await backupsApi.detailFull(guildId, code);

            if (activeGuildRef.current !== guildId) return;

            setDetailMap((current) => ({
                ...current,
                [code]: {
                    loading: false,
                    error: null,
                    data: response.data,
                },
            }));
        } catch (err) {
            setDetailMap((current) => ({
                ...current,
                [code]: {
                    loading: false,
                    error:
                        err instanceof BackupsApiError
                            ? err.message
                            : 'Details konnten nicht geladen werden.',
                    data: null,
                },
            }));
        }
    };

    const humanizeBytes = (n?: number) => {
        if (n === undefined || n === null) return '–';

        const units = ['B', 'KB', 'MB', 'GB', 'TB'];
        let value = n;
        let unitIndex = 0;

        while (value >= 1024 && unitIndex < units.length - 1) {
            value /= 1024;
            unitIndex++;
        }

        return `${value.toFixed(value < 10 && unitIndex > 0 ? 1 : 0)} ${units[unitIndex]}`;
    };

    const formatDate = (date: string) => {
        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) return date;

        return parsed.toLocaleString('de-DE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const channelTypeLabel = (type?: number) => {
        if (type === 0) return 'Text';
        if (type === 2) return 'Voice';
        if (type === 4) return 'Kategorie';
        if (type === 5) return 'Ankündigung';
        if (type === 13) return 'Stage';
        if (type === 15) return 'Forum';
        return `Typ ${type ?? '-'}`;
    };

    const isNSFW = (nsfw?: boolean) =>
        nsfw ? (
            <span className="ml-1.5 inline-flex items-center rounded-full border border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 text-[9px] text-rose-300">
        NSFW
      </span>
        ) : null;

    const overwriteBadge = (count: number) => (
        <span className="ml-1.5 inline-flex items-center rounded-md border border-[#353c56] bg-[#1d2238] px-1.5 py-0.5 text-[9px] text-[#b8bfdd]">
      {count} Rechte-Einträge
    </span>
    );

    const isRunning = statusInfo?.status === 'running';

    const totalSize = backups.reduce(
        (total, backup) => total + (backup.size ?? 0),
        0,
    );

    const latestBackup = backups.length
        ? [...backups].sort(
            (a, b) =>
                new Date(b.created_at).getTime() -
                new Date(a.created_at).getTime(),
        )[0]
        : null;

    const completedCount = backups.filter(
        (backup) => backup.status === 'completed',
    ).length;

    if (loading) {
        return (
            <div className="flex min-h-56 flex-col items-center justify-center gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-astra-purple border-t-transparent" />
                <span className="text-xs text-[#8b8fad]">
          Aktuelle Backup-Daten werden geladen …
        </span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="space-y-4 pb-8">
                <SettingsPageHeader
                    heading="Backups"
                    description="Verwalte die Server-Sicherungen deines Discord-Servers."
                    backTo={`/servers/${guildId}/modules`}
                    backLabel="Modulübersicht"
                />

                <ModuleSettingsCard size="md">
                    <div className="flex items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-500/[0.07] p-4">
                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                        <div>
                            <p className="text-sm font-semibold text-rose-300">
                                Backups konnten nicht geladen werden
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-rose-200/80">
                                {error}
                            </p>
                            <button
                                type="button"
                                onClick={() => guildId && void loadData(guildId)}
                                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-astra-cyan hover:text-white"
                            >
                                <RefreshCw className="h-3.5 w-3.5" />
                                Erneut versuchen
                            </button>
                        </div>
                    </div>
                </ModuleSettingsCard>
            </div>
        );
    }

    return (
        <div className="space-y-4 pb-8">
            <SettingsPageHeader
                heading="Backups"
                description="Erstelle und verwalte Server-Backups. Sichere wichtige Serverstrukturen und stelle sie bei Bedarf wieder her."
                backTo={`/servers/${guildId}/modules`}
                backLabel="Modulübersicht"
            />

            {feedback && (
                <div
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
                        feedback.type === 'success'
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                            : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                    }`}
                >
                    {feedback.type === 'success' ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                    )}
                    <span>{feedback.message}</span>
                    <button
                        type="button"
                        onClick={() => setFeedback(null)}
                        className="ml-auto text-xs opacity-70 hover:opacity-100"
                    >
                        Schließen
                    </button>
                </div>
            )}

            {/* Statistics – same structure as AutoMod */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <StatCard
                    label="Gespeicherte Backups"
                    value={String(backups.length)}
                    description="Vorhandene Serversicherungen."
                    icon={<Archive className="h-5 w-5" />}
                    accent="purple"
                />

                <StatCard
                    label="Gesamter Speicher"
                    value={humanizeBytes(totalSize)}
                    description="Speicherbedarf aller Backups."
                    icon={<Database className="h-5 w-5" />}
                    accent="cyan"
                />

                <StatCard
                    label="Erfolgreiche Backups"
                    value={String(completedCount)}
                    description="Abgeschlossene Sicherungen."
                    icon={<ShieldCheck className="h-5 w-5" />}
                    accent="green"
                />
            </div>

            {/* Main layout – same two-column structure as AutoMod */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
                <div className="min-w-0 space-y-4">
                    {/* Backup collection */}
                    <ModuleSettingsCard
                        size="md"
                        header={
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan">
                                        <Archive className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                            Gespeicherte Backups
                                        </h3>
                                        <p className="text-xs text-[#8b8fad]">
                                            Übersicht und Verwaltung deiner Sicherungen
                                        </p>
                                    </div>
                                </div>

                                <span className="rounded-full border border-[#353c56] bg-[#1d2238] px-2.5 py-1 text-[10px] font-semibold text-[#b8bfdd]">
                  {backups.length} {backups.length === 1 ? 'Backup' : 'Backups'}
                </span>
                            </div>
                        }
                    >
                        <div className="space-y-2.5">
                            {backups.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-[#353c56] bg-[#101321]/70 px-4 py-10 text-center">
                                    <Archive className="mx-auto mb-3 h-8 w-8 text-[#555d7c]" />
                                    <p className="text-sm font-semibold text-[#cbd2eb]">
                                        Noch keine Backups vorhanden
                                    </p>
                                    <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-[#8b8fad]">
                                        Erstelle dein erstes Backup, um den aktuellen Zustand
                                        deines Servers zu sichern.
                                    </p>
                                    <div className="mt-4 flex justify-center">
                                        <StyledButton
                                            size="sm"
                                            onClick={() => void handleCreate()}
                                            disabled={creating || isRunning}
                                            leftIcon={<Plus className="h-4 w-4" />}
                                        >
                                            Backup erstellen
                                        </StyledButton>
                                    </div>
                                </div>
                            ) : (
                                backups.map((backup) => {
                                    const expanded = expandedCode === backup.code;
                                    const detail = detailMap[backup.code];
                                    const data = detail?.data;
                                    const payload = data?.payload;
                                    const isFullView = !!fullView[backup.code];

                                    return (
                                        <div
                                            key={backup.code}
                                            className={`overflow-hidden rounded-xl border bg-[#101321]/80 transition-all duration-200 ${
                                                expanded
                                                    ? 'border-astra-purple/40'
                                                    : 'border-[#2d3246] hover:border-[#3a4060]'
                                            }`}
                                        >
                                            {/* Backup row */}
                                            <div className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan">
                                                        <HardDrive className="h-4 w-4" />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => void toggleExpand(backup.code)}
                                                            className="flex w-full min-w-0 items-center gap-2 text-left"
                                                        >
                              <span className="truncate text-sm font-semibold text-[#dbe3ff] transition-colors hover:text-astra-cyan">
                                {backup.name || `Backup ${backup.code}`}
                              </span>

                                                            {backup.status && (
                                                                <span
                                                                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                                                                        backup.status === 'completed'
                                                                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                                                            : backup.status === 'failed'
                                                                                ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                                                                                : 'border-[#353c56] bg-[#1d2238] text-[#929bb8]'
                                                                    }`}
                                                                >
                                  {backup.status}
                                </span>
                                                            )}

                                                            <span className="ml-auto shrink-0 text-[#7b82a8]">
                                {expanded ? (
                                    <ChevronUp className="h-4 w-4" />
                                ) : (
                                    <ChevronDown className="h-4 w-4" />
                                )}
                              </span>
                                                        </button>

                                                        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#858ba8]">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                  {formatDate(backup.created_at)}
                              </span>
                                                            {backup.size !== undefined && (
                                                                <span className="flex items-center gap-1">
                                  <HardDrive className="h-3 w-3" />
                                                                    {humanizeBytes(backup.size)}
                                </span>
                                                            )}
                                                            {backup.channels !== undefined && (
                                                                <span className="flex items-center gap-1">
                                  <Layers3 className="h-3 w-3" />
                                                                    {backup.channels} Kanäle
                                </span>
                                                            )}
                                                            {backup.roles !== undefined && (
                                                                <span className="flex items-center gap-1">
                                  <Shield className="h-3 w-3" />
                                                                    {backup.roles} Rollen
                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex shrink-0 gap-2 pl-[52px] sm:pl-0">
                                                    <StyledButton
                                                        size="sm"
                                                        variant="secondary"
                                                        onClick={() => setRestoreTarget(backup)}
                                                        disabled={actionLoading || isRunning}
                                                        leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                                                    >
                                                        Wiederherstellen
                                                    </StyledButton>

                                                    <StyledButton
                                                        size="sm"
                                                        variant="danger"
                                                        onClick={() => setDeleteTarget(backup)}
                                                        disabled={actionLoading}
                                                        leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                                                    >
                                                        Löschen
                                                    </StyledButton>
                                                </div>
                                            </div>

                                            {/* Expanded details */}
                                            {expanded && (
                                                <div className="border-t border-[#2d3246] bg-[#0e1120]/70 p-3.5 sm:p-4">
                                                    {detail?.loading && (
                                                        <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#9aa3c7]">
                                                            <Loader2 className="h-4 w-4 animate-spin text-astra-cyan" />
                                                            Backup-Details werden geladen …
                                                        </div>
                                                    )}

                                                    {detail?.error && (
                                                        <div className="flex flex-col items-center gap-3 py-6 text-center">
                                                            <AlertTriangle className="h-5 w-5 text-rose-400" />
                                                            <p className="text-xs text-rose-300">
                                                                {detail.error}
                                                            </p>
                                                            <StyledButton
                                                                size="sm"
                                                                variant="secondary"
                                                                onClick={() => void retryDetails(backup.code)}
                                                                leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                                                            >
                                                                Erneut laden
                                                            </StyledButton>
                                                        </div>
                                                    )}

                                                    {data && (
                                                        <div className="space-y-3.5">
                                                            {/* Metadata */}
                                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                                                <MetaItem
                                                                    icon={<Hash className="h-4 w-4" />}
                                                                    label="Code"
                                                                    value={data.code || backup.code}
                                                                />
                                                                <MetaItem
                                                                    icon={<Clock className="h-4 w-4" />}
                                                                    label="Erstellt"
                                                                    value={
                                                                        data.created_at
                                                                            ? formatDate(data.created_at)
                                                                            : '–'
                                                                    }
                                                                />
                                                                <MetaItem
                                                                    icon={<HardDrive className="h-4 w-4" />}
                                                                    label="Größe"
                                                                    value={humanizeBytes(data.size_bytes)}
                                                                />
                                                                <MetaItem
                                                                    icon={<Shield className="h-4 w-4" />}
                                                                    label="Version"
                                                                    value={String(data.version ?? '–')}
                                                                />
                                                                {data.hash && (
                                                                    <MetaItem
                                                                        icon={<FileText className="h-4 w-4" />}
                                                                        label="Hash"
                                                                        value={`${data.hash.slice(0, 16)}…`}
                                                                    />
                                                                )}
                                                            </div>

                                                            {/* Included content */}
                                                            {data.includes_list &&
                                                                data.includes_list.length > 0 && (
                                                                    <div className="flex flex-wrap gap-1.5">
                                                                        {data.includes_list.map((item) => (
                                                                            <span
                                                                                key={item}
                                                                                className="rounded-md border border-[#353c56] bg-[#1d2238] px-2 py-1 text-[10px] text-[#b8bfdd]"
                                                                            >
                                        {item}
                                      </span>
                                                                        ))}
                                                                    </div>
                                                                )}

                                                            {/* Exports */}
                                                            {data.export?.urls && (
                                                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-[#8b8fad]">
                                    Exportieren
                                  </span>

                                                                    {(['zst', 'gz', 'json'] as const).map(
                                                                        (format) => {
                                                                            const url = data.export?.urls?.[format];

                                                                            return (
                                                                                <a
                                                                                    key={format}
                                                                                    href={
                                                                                        url ||
                                                                                        (guildId
                                                                                            ? backupsApi.getExportUrl(
                                                                                                guildId,
                                                                                                backup.code,
                                                                                                format,
                                                                                            )
                                                                                            : '#')
                                                                                    }
                                                                                    target="_blank"
                                                                                    rel="noopener noreferrer"
                                                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#2d3246] bg-[#171b2d] px-2.5 py-1.5 text-[11px] font-medium text-[#c1c7de] transition-colors hover:border-astra-cyan/30 hover:text-astra-cyan"
                                                                                >
                                                                                    <Download className="h-3 w-3" />
                                                                                    Export {format.toUpperCase()}
                                                                                </a>
                                                                            );
                                                                        },
                                                                    )}
                                                                </div>
                                                            )}

                                                            {/* Backup payload */}
                                                            {payload && (
                                                                <div className="space-y-3">
                                                                    <div className="flex items-center justify-between border-t border-[#252a40] pt-3">
                                                                        <div>
                                                                            <p className="text-xs font-semibold text-[#dbe3ff]">
                                                                                Backup-Inhalt
                                                                            </p>
                                                                            <p className="mt-0.5 text-[10px] text-[#8b8fad]">
                                                                                Ansicht:{' '}
                                                                                {isFullView
                                                                                    ? 'Vollständig'
                                                                                    : 'Vorschau'}
                                                                            </p>
                                                                        </div>

                                                                        <StyledButton
                                                                            size="sm"
                                                                            variant="secondary"
                                                                            onClick={() =>
                                                                                setFullView((current) => ({
                                                                                    ...current,
                                                                                    [backup.code]: !current[backup.code],
                                                                                }))
                                                                            }
                                                                        >
                                                                            {isFullView
                                                                                ? 'Vorschau zeigen'
                                                                                : 'Alle anzeigen'}
                                                                        </StyledButton>
                                                                    </div>

                                                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                                                        {/* Roles */}
                                                                        <div className="min-w-0 rounded-xl border border-[#2d3246] bg-[#101321] p-3.5">
                                                                            <div className="mb-3 flex items-center justify-between">
                                                                                <div className="flex items-center gap-2">
                                                                                    <Shield className="h-3.5 w-3.5 text-astra-cyan" />
                                                                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#aeb7d5]">
                                                                                        Rollen
                                                                                    </p>
                                                                                </div>
                                                                                <span className="rounded-md bg-[#1d2238] px-1.5 py-0.5 text-[10px] text-[#929bb8]">
                                          {payload.roles?.length ?? 0}
                                        </span>
                                                                            </div>

                                                                            {payload.roles?.length ? (
                                                                                <ul className="space-y-1.5">
                                                                                    {(isFullView
                                                                                            ? payload.roles
                                                                                            : payload.roles.slice(0, 5)
                                                                                    ).map(
                                                                                        (
                                                                                            role: BackupRoleEntry,
                                                                                            index: number,
                                                                                        ) => (
                                                                                            <li
                                                                                                key={`${role.name}-${index}`}
                                                                                                className="flex items-center gap-2 text-xs text-[#c1c7de]"
                                                                                            >
                                                                                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-astra-cyan" />
                                                                                                <span className="truncate">
                                                  {role.name}
                                                </span>
                                                                                            </li>
                                                                                        ),
                                                                                    )}

                                                                                    {!isFullView &&
                                                                                        payload.roles.length > 5 && (
                                                                                            <li className="pt-1 text-[10px] text-[#8b8fad]">
                                                                                                … und {payload.roles.length - 5}{' '}
                                                                                                weitere
                                                                                            </li>
                                                                                        )}
                                                                                </ul>
                                                                            ) : (
                                                                                <p className="text-xs text-[#8b8fad]">
                                                                                    Keine Rollen im Backup.
                                                                                </p>
                                                                            )}
                                                                        </div>

                                                                        {/* Channel structure */}
                                                                        <div className="min-w-0 rounded-xl border border-[#2d3246] bg-[#101321] p-3.5">
                                                                            <div className="mb-3 flex items-center justify-between">
                                                                                <div className="flex items-center gap-2">
                                                                                    <FolderTree className="h-3.5 w-3.5 text-astra-cyan" />
                                                                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#aeb7d5]">
                                                                                        Kanalstruktur
                                                                                    </p>
                                                                                </div>
                                                                                <span className="rounded-md bg-[#1d2238] px-1.5 py-0.5 text-[10px] text-[#929bb8]">
                                          {payload.categories?.length ?? 0}{' '}
                                                                                    Kategorien
                                        </span>
                                                                            </div>

                                                                            <div className="max-h-[440px] overflow-y-auto pr-1">
                                                                                {payload.categories?.length ? (
                                                                                    <ul className="space-y-3">
                                                                                        {(isFullView
                                                                                                ? payload.categories
                                                                                                : payload.categories.slice(0, 2)
                                                                                        ).map(
                                                                                            (
                                                                                                category: BackupCategoryEntry,
                                                                                                categoryIndex: number,
                                                                                            ) => (
                                                                                                <li
                                                                                                    key={`${category.name}-${categoryIndex}`}
                                                                                                >
                                                                                                    <div className="flex items-center gap-2">
                                                                                                        <FolderTree className="h-3.5 w-3.5 shrink-0 text-astra-cyan" />
                                                                                                        <span className="truncate text-xs font-semibold text-[#cbd3eb]">
                                                      {category.name}
                                                    </span>
                                                                                                        <span className="text-[10px] text-[#737b9c]">
                                                      ({category.channels?.length ?? 0})
                                                    </span>
                                                                                                    </div>

                                                                                                    {category.channels?.length ? (
                                                                                                        <ul className="ml-5 mt-2 space-y-2 border-l border-[#303750] pl-3">
                                                                                                            {(isFullView
                                                                                                                    ? category.channels
                                                                                                                    : category.channels.slice(
                                                                                                                        0,
                                                                                                                        3,
                                                                                                                    )
                                                                                                            ).map(
                                                                                                                (
                                                                                                                    channel: BackupChannelEntry,
                                                                                                                    index: number,
                                                                                                                ) => (
                                                                                                                    <li
                                                                                                                        key={`${category.name}-${index}`}
                                                                                                                        className="min-w-0"
                                                                                                                    >
                                                                                                                        <div className="flex min-w-0 items-center gap-1">
                                                              <span className="shrink-0 text-[10px] font-medium text-astra-cyan">
                                                                {channelTypeLabel(
                                                                    channel.type,
                                                                )}
                                                              </span>
                                                                                                                            <span className="truncate text-xs text-[#c1c7de]">
                                                                {channel.name}
                                                              </span>
                                                                                                                            {isNSFW(channel.nsfw)}
                                                                                                                            {channel.overwrites?.length
                                                                                                                                ? overwriteBadge(
                                                                                                                                    channel
                                                                                                                                        .overwrites
                                                                                                                                        .length,
                                                                                                                                )
                                                                                                                                : null}
                                                                                                                        </div>
                                                                                                                        {channel.topic && (
                                                                                                                            <p className="mt-0.5 truncate text-[10px] text-[#737b9c]">
                                                                                                                                {channel.topic}
                                                                                                                            </p>
                                                                                                                        )}
                                                                                                                    </li>
                                                                                                                ),
                                                                                                            )}

                                                                                                            {!isFullView &&
                                                                                                                category.channels.length >
                                                                                                                3 && (
                                                                                                                    <li className="text-[10px] text-[#737b9c]">
                                                                                                                        … und{' '}
                                                                                                                        {category.channels
                                                                                                                            .length - 3}{' '}
                                                                                                                        weitere Kanäle
                                                                                                                    </li>
                                                                                                                )}
                                                                                                        </ul>
                                                                                                    ) : null}
                                                                                                </li>
                                                                                            ),
                                                                                        )}

                                                                                        {!isFullView &&
                                                                                            payload.categories.length > 2 && (
                                                                                                <li className="text-[10px] text-[#737b9c]">
                                                                                                    … und{' '}
                                                                                                    {payload.categories.length - 2}{' '}
                                                                                                    weitere Kategorien
                                                                                                </li>
                                                                                            )}
                                                                                    </ul>
                                                                                ) : (
                                                                                    <p className="text-xs text-[#8b8fad]">
                                                                                        Keine Kategorien im Backup.
                                                                                    </p>
                                                                                )}

                                                                                {payload.uncategorized?.length ? (
                                                                                    <div className="mt-3 border-t border-[#252a40] pt-3">
                                                                                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#8b8fad]">
                                                                                            Ohne Kategorie
                                                                                        </p>
                                                                                        <ul className="space-y-2">
                                                                                            {(isFullView
                                                                                                    ? payload.uncategorized
                                                                                                    : payload.uncategorized.slice(
                                                                                                        0,
                                                                                                        3,
                                                                                                    )
                                                                                            ).map(
                                                                                                (
                                                                                                    channel: BackupChannelEntry,
                                                                                                    index: number,
                                                                                                ) => (
                                                                                                    <li
                                                                                                        key={`uncategorized-${index}`}
                                                                                                        className="min-w-0"
                                                                                                    >
                                                                                                        <div className="flex min-w-0 items-center gap-1">
                                                      <span className="shrink-0 text-[10px] text-astra-cyan">
                                                        {channelTypeLabel(
                                                            channel.type,
                                                        )}
                                                      </span>
                                                                                                            <span className="truncate text-xs text-[#c1c7de]">
                                                        {channel.name}
                                                      </span>
                                                                                                            {isNSFW(channel.nsfw)}
                                                                                                            {channel.overwrites?.length
                                                                                                                ? overwriteBadge(
                                                                                                                    channel.overwrites
                                                                                                                        .length,
                                                                                                                )
                                                                                                                : null}
                                                                                                        </div>
                                                                                                        {channel.topic && (
                                                                                                            <p className="mt-0.5 truncate text-[10px] text-[#737b9c]">
                                                                                                                {channel.topic}
                                                                                                            </p>
                                                                                                        )}
                                                                                                    </li>
                                                                                                ),
                                                                                            )}
                                                                                        </ul>
                                                                                    </div>
                                                                                ) : null}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </ModuleSettingsCard>

                    {/* Information */}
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
                                        Über die Backup-Funktion
                                    </p>
                                </div>
                            </div>
                        }
                    >
                        <p className="text-xs leading-relaxed text-[#9ca2be]">
                            Server-Backups sichern die vorhandenen Serverstrukturen. Die
                            gespeicherten Sicherungen können exportiert oder zur
                            Wiederherstellung verwendet werden.
                        </p>

                        <div className="mt-4 flex items-start gap-3 rounded-xl border border-astra-purple/15 bg-astra-purple/[0.06] p-3.5">
                            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-astra-purple" />
                            <p className="text-xs leading-relaxed text-[#9ca2be]">
                                Bewahre wichtige Sicherungen auf und überprüfe vor einer
                                Wiederherstellung den Inhalt des jeweiligen Backups.
                            </p>
                        </div>
                    </ModuleSettingsCard>
                </div>

                {/* Right sidebar – same structure as AutoMod */}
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
                                        Backup-Status
                                    </h3>
                                    <p className="text-xs text-[#8b8fad]">
                                        Aktueller Systemzustand
                                    </p>
                                </div>
                            </div>
                        }
                    >
                        <div className="space-y-2.5">
                            <StatusRow
                                title="Backup-System"
                                description="Verwaltung und Speicherung der Server-Backups."
                                status={backups.length > 0 ? 'active' : 'inactive'}
                                action={() => guildId && void loadData(guildId)}
                                actionLabel="Aktualisieren"
                            />

                            <StatusRow
                                title="Laufender Vorgang"
                                description={
                                    isRunning
                                        ? `Ein Backup-Vorgang läuft${statusInfo?.progress !== undefined ? ` (${statusInfo.progress}%)` : '.'}`
                                        : 'Aktuell wird kein Backup-Vorgang ausgeführt.'
                                }
                                status={isRunning ? 'warning' : 'inactive'}
                            />

                            <StatusRow
                                title="Letzte Sicherung"
                                description={
                                    latestBackup
                                        ? formatDate(latestBackup.created_at)
                                        : 'Bisher wurde noch kein Backup erstellt.'
                                }
                                status={latestBackup ? 'active' : 'inactive'}
                            />
                        </div>

                        {isRunning && statusInfo?.progress !== undefined && (
                            <div className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-3">
                                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-amber-200">
                    Fortschritt
                  </span>
                                    <span className="text-xs font-semibold tabular-nums text-amber-300">
                    {statusInfo.progress}%
                  </span>
                                </div>
                                <div className="h-1.5 overflow-hidden rounded-full bg-[#292538]">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300"
                                        style={{
                                            width: `${Math.min(100, Math.max(0, statusInfo.progress))}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        {statusInfo?.error && (
                            <div className="mt-3 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-300">
                                {statusInfo.error}
                            </div>
                        )}
                    </ModuleSettingsCard>

                    <ModuleSettingsCard
                        size="md"
                        header={
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-astra-purple/20 bg-astra-purple/10 text-astra-purple">
                                    <Server className="h-4 w-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                        Backup-Verwaltung
                                    </h3>
                                    <p className="text-xs text-[#8b8fad]">
                                        Aktionen und Einstellungen
                                    </p>
                                </div>
                            </div>
                        }
                    >
                        <p className="text-xs leading-relaxed text-[#8b8fad]">
                            Erstelle eine neue Sicherung oder aktualisiere die Übersicht,
                            um den aktuellen Stand abzurufen.
                        </p>

                        <div className="mt-4 space-y-2.5">
                            <div className="flex items-center justify-between rounded-lg border border-[#2d3246] bg-[#0f1220]/70 px-3 py-2.5">
                <span className="text-xs text-[#8b8fad]">
                  Gespeicherte Backups
                </span>
                                <span className="text-xs font-semibold text-[#dbe3ff]">
                  {backups.length}
                </span>
                            </div>

                            <div className="flex items-center justify-between rounded-lg border border-[#2d3246] bg-[#0f1220]/70 px-3 py-2.5">
                <span className="text-xs text-[#8b8fad]">
                  Gesamter Speicher
                </span>
                                <span className="text-xs font-semibold text-[#dbe3ff]">
                  {humanizeBytes(totalSize)}
                </span>
                            </div>

                            <button
                                type="button"
                                onClick={() => void handleCreate()}
                                disabled={creating || isRunning}
                                className="flex w-full items-center justify-between gap-3 rounded-xl border border-astra-purple/30 bg-astra-purple/10 px-4 py-3 text-sm font-semibold text-[#dbe3ff] transition-colors hover:border-astra-purple/50 hover:bg-astra-purple/15 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                <span className="flex items-center gap-2">
                  {creating ? (
                      <Loader2 className="h-4 w-4 animate-spin text-astra-cyan" />
                  ) : (
                      <Plus className="h-4 w-4 text-astra-cyan" />
                  )}
                    {creating ? 'Backup wird erstellt …' : 'Neues Backup erstellen'}
                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => guildId && void loadData(guildId)}
                                disabled={loading}
                                className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#2d3246] bg-[#0f1220]/70 px-4 py-3 text-xs font-semibold text-[#aeb7d5] transition-colors hover:border-[#414b6d] hover:text-white disabled:opacity-50"
                            >
                <span className="flex items-center gap-2">
                  <RefreshCw className="h-3.5 w-3.5" />
                  Übersicht aktualisieren
                </span>
                            </button>
                        </div>
                    </ModuleSettingsCard>

                    <ModuleSettingsCard
                        size="md"
                        header={
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan">
                                    <Info className="h-4 w-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-[#dbe3ff]">
                                        Hinweise
                                    </h3>
                                    <p className="text-xs text-[#8b8fad]">
                                        Wichtige Informationen
                                    </p>
                                </div>
                            </div>
                        }
                    >
                        <div className="space-y-3 text-xs leading-relaxed text-[#8b8fad]">
                            <div className="flex items-start gap-2.5">
                                <Download className="mt-0.5 h-4 w-4 shrink-0 text-astra-cyan" />
                                <p>Backups können in verschiedenen Formaten exportiert werden.</p>
                            </div>
                            <div className="flex items-start gap-2.5">
                                <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-astra-cyan" />
                                <p>Bei einer Wiederherstellung können bestehende Serverdaten überschrieben werden.</p>
                            </div>
                            <div className="flex items-start gap-2.5">
                                <Trash2 className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                                <p>Gelöschte Backups können nicht wiederhergestellt werden.</p>
                            </div>
                        </div>
                    </ModuleSettingsCard>
                </div>
            </div>

            {/* Confirmation dialogs */}
            <AstraConfirmDialog
                open={!!deleteTarget}
                title="Backup löschen"
                description={`Möchtest du das Backup „${deleteTarget?.name || deleteTarget?.code}“ wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
                confirmLabel="Löschen"
                cancelLabel="Abbrechen"
                loading={actionLoading}
                onConfirm={() => void handleDelete()}
                onCancel={() => !actionLoading && setDeleteTarget(null)}
            />

            <AstraConfirmDialog
                open={!!restoreTarget}
                title="Backup wiederherstellen"
                description={`Möchtest du das Backup „${restoreTarget?.name || restoreTarget?.code}“ wirklich wiederherstellen? Aktuelle Servereinstellungen können überschrieben werden.`}
                confirmLabel="Wiederherstellen"
                cancelLabel="Abbrechen"
                loading={actionLoading}
                onConfirm={() => void handleRestore()}
                onCancel={() => !actionLoading && setRestoreTarget(null)}
            />
        </div>
    );
};

const MetaItem: React.FC<{
    icon: React.ReactNode;
    label: string;
    value: string;
}> = ({ icon, label, value }) => (
    <div className="flex min-w-0 items-center gap-2.5">
        <div className="shrink-0 text-astra-cyan">{icon}</div>
        <div className="min-w-0">
            <p className="text-[10px] text-[#8a90ad]">{label}</p>
            <p className="truncate text-xs text-[#c1c7de]" title={value}>
                {value}
            </p>
        </div>
    </div>
);

export default BackupsPage;
