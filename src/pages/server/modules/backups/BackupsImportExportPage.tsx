
import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Loader2,
  Archive,
  Download,
  Upload,
  HardDrive,
  Info,
  CheckCircle2,
  AlertTriangle,
  FileArchive,
  FileJson,
  File,
  RefreshCw,
  X,
} from 'lucide-react';

import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import {
  backupsApi,
  type Backup,
  type BackupsResponse,
  BackupsApiError,
} from '@/services/backups-api';
import { StyledButton } from '@/components/ui/StyledButton';

const BackupsImportExportPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backups, setBackups] = useState<Backup[]>([]);

  const [file, setFile] = useState<File | null>(null);
  const [overwrite, setOverwrite] = useState(false);
  const [importing, setImporting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [exportingCode, setExportingCode] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);
  // Upload‑Sicherheitsparameter
  const MAX_UPLOAD_BYTES = 64 * 1024 * 1024; // 64 MiB Obergrenze clientseitig
  const ALLOWED_EXTENSIONS = ['.json', '.gz', '.zst'] as const;
  const ALLOWED_MIME = [
    'application/json',
    'text/json',
    'application/gzip',
    'application/x-gzip',
    'application/zstd', // nicht standardisiert, aber einige Backends nutzen das
    'application/x-zstd',
    'application/octet-stream', // als Fallback erlaubt, wird zusätzlich per Magic geprüft
  ];

  useEffect(() => {
    const currentRequest = ++requestId.current;
    let active = true;

    setLoading(true);
    setError(null);
    setBackups([]);
    setFeedback(null);
    setFile(null);
    setOverwrite(false);

    if (!guildId) {
      setLoading(false);
      return;
    }

    const load = async () => {
      try {
        const list: BackupsResponse = await backupsApi.list(guildId);

        if (!active || currentRequest !== requestId.current) return;
        setBackups(list.backups ?? []);
      } catch (e: unknown) {
        if (!active || currentRequest !== requestId.current) return;

        setError(
            e instanceof BackupsApiError
                ? e.message
                : 'Backups konnten nicht geladen werden.',
        );
      } finally {
        if (active && currentRequest === requestId.current) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
      requestId.current += 1;
    };
  }, [guildId]);

  const handleExport = (code: string, format: 'zst' | 'gz' | 'json') => {
    if (!guildId || exportingCode) return;

    setExportingCode(`${code}:${format}`);

    try {
      const url = backupsApi.getExportUrl(guildId, code, format);
      window.open(url, '_blank', 'noopener,noreferrer');
    } finally {
      window.setTimeout(() => setExportingCode(null), 800);
    }
  };

  const handleImport = async () => {
    if (!guildId || !file || importing) return;

    const currentGuildId = guildId;

    setImporting(true);
    setFeedback(null);

    try {
      const result = await backupsApi.importFile(
          currentGuildId,
          file,
          overwrite,
      );

      const message = result.code
          ? `Das Backup wurde erfolgreich importiert. Backup-Code: ${result.code}`
          : 'Das Backup wurde erfolgreich importiert.';

      setFeedback({ type: 'success', message });
      setFile(null);
      setOverwrite(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      try {
        const list = await backupsApi.list(currentGuildId);

        if (currentGuildId === guildId) {
          setBackups(list.backups ?? []);
        }
      } catch {
        setFeedback({
          type: 'success',
          message: `${message} Die Backup-Liste konnte anschließend nicht aktualisiert werden.`,
        });
      }
    } catch (e: unknown) {
      setFeedback({
        type: 'error',
        message:
            e instanceof BackupsApiError
                ? e.message
                : 'Beim Import ist ein Fehler aufgetreten.',
      });
    } finally {
      setImporting(false);
    }
  };

  const removeSelectedFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Magic-Byte-Check für gzip und zstd; JSON wird über die ersten sichtbaren Zeichen geprüft
  const checkMagicBytes = async (f: File): Promise<boolean> => {
    try {
      const head = await f.slice(0, 256).arrayBuffer();
      const bytes = new Uint8Array(head);
      // gzip: 1F 8B
      if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) return true;
      // zstd: 28 B5 2F FD
      if (
        bytes.length >= 4 &&
        bytes[0] === 0x28 &&
        bytes[1] === 0xb5 &&
        bytes[2] === 0x2f &&
        bytes[3] === 0xfd
      )
        return true;
      // json: erstes nicht‑Whitespace Zeichen ist { oder [
      for (let i = 0; i < bytes.length; i++) {
        const c = bytes[i];
        // whitespace
        if (c === 0x20 || c === 0x09 || c === 0x0a || c === 0x0d) continue;
        if (c === 0x7b /* { */ || c === 0x5b /* [ */) return true;
        return false;
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setFeedback(null);
    const f = event.target.files?.[0] ?? null;
    if (!f) {
      setFile(null);
      return;
    }

    // Hartes Single‑File
    if (event.target.files && event.target.files.length > 1) {
      setFeedback({ type: 'error', message: 'Bitte nur eine Datei auswählen.' });
      event.target.value = '';
      setFile(null);
      return;
    }

    // Größe prüfen
    if (typeof f.size === 'number' && f.size > MAX_UPLOAD_BYTES) {
      setFeedback({
        type: 'error',
        message: `Die Datei ist zu groß (max. ${formatSize(MAX_UPLOAD_BYTES)}).`,
      });
      event.target.value = '';
      setFile(null);
      return;
    }

    // Extension prüfen
    const lowerName = (f.name || '').toLowerCase();
    const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!hasAllowedExt) {
      setFeedback({
        type: 'error',
        message: 'Ungültiger Dateityp. Erlaubt sind: .json, .gz oder .zst.',
      });
      event.target.value = '';
      setFile(null);
      return;
    }

    // MIME hint prüfen (nicht allein vertrauen)
    const mime = f.type || 'application/octet-stream';
    if (!ALLOWED_MIME.includes(mime)) {
      // Wir erlauben dennoch, wenn Magic‑Bytes valide sind
      const ok = await checkMagicBytes(f);
      if (!ok) {
        setFeedback({
          type: 'error',
          message: 'Die ausgewählte Datei scheint kein gültiges Backup zu enthalten.',
        });
        event.target.value = '';
        setFile(null);
        return;
      }
    } else {
      // Wenn MIME ok ist, prüfen wir zusätzlich Magic‑Bytes zur Sicherheit
      const ok = await checkMagicBytes(f);
      if (!ok) {
        setFeedback({
          type: 'error',
          message: 'Die Datei konnte nicht als gültiges Backup erkannt werden.',
        });
        event.target.value = '';
        setFile(null);
        return;
      }
    }

    // Wenn alle Prüfungen bestanden sind
    setFile(f);
  };

  const formatSize = (size: number) => {
    if (size < 1024) return `${size} Bytes`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
      <div className="space-y-5 pb-8">
        <SettingsPageHeader
            heading="Backups – Import & Export"
            description="Exportiere vorhandene Sicherungen oder importiere ein Backup aus einer Datei."
            backTo={`/servers/${guildId}/modules/backups`}
            backLabel="Übersicht"
        />

        {loading ? (
            <SettingsCard>
              <div className="flex min-h-52 flex-col items-center justify-center gap-3">
                <Loader2 className="h-7 w-7 animate-spin text-astra-cyan" />
                <p className="text-sm text-[#8b8fad]">
                  Backups werden geladen …
                </p>
              </div>
            </SettingsCard>
        ) : error ? (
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
              </div>
            </SettingsCard>
        ) : (
            <>
              {feedback && (
                  <div
                      className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${
                          feedback.type === 'success'
                              ? 'border-emerald-500/20 bg-emerald-500/[0.06]'
                              : 'border-rose-500/20 bg-rose-500/[0.06]'
                      }`}
                  >
                    {feedback.type === 'success' ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                    ) : (
                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                    )}
                    <p
                        className={`min-w-0 flex-1 text-sm leading-relaxed ${
                            feedback.type === 'success'
                                ? 'text-emerald-300'
                                : 'text-rose-300'
                        }`}
                    >
                      {feedback.message}
                    </p>
                    <button
                        type="button"
                        onClick={() => setFeedback(null)}
                        className="shrink-0 rounded-md p-1 text-[#858ba8] transition-colors hover:bg-white/5 hover:text-white"
                        aria-label="Meldung schließen"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
              )}

              <SettingsCard
                  header={
                    <CardHeading
                        icon={<Download className="h-4 w-4" />}
                        title="Backups exportieren"
                        description="Lade eine vorhandene Sicherung in einem passenden Format herunter."
                    />
                  }
              >
                {backups.length === 0 ? (
                    <EmptyState
                        icon={<Archive className="h-6 w-6" />}
                        title="Keine Backups vorhanden"
                        description="Sobald Sicherungen erstellt wurden, kannst du sie hier exportieren."
                    />
                ) : (
                    <div className="space-y-3">
                      {backups.map((backup) => (
                          <div
                              key={backup.code}
                              className="rounded-xl border border-[#2d3246] bg-[#0f1220]/60 p-4 transition-colors hover:border-[#3a4060]"
                          >
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                              <div className="flex min-w-0 items-start gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-astra-cyan/15 bg-astra-cyan/10 text-astra-cyan">
                                  <HardDrive className="h-4 w-4" />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-semibold text-[#dbe3ff]">
                                    {backup.name || backup.code}
                                  </p>
                                  <p className="mt-1 break-all text-xs text-[#858ba8]">
                                    {backup.code}
                                  </p>
                                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#858ba8]">
                            <span className="inline-flex items-center gap-1.5">
                              <Info className="h-3.5 w-3.5" />
                              {(() => {
                                const val = backup.created_at as unknown as string | number;
                                const parse = (input: string | number): Date => {
                                  if (typeof input === 'number') {
                                    const ms = input < 1e12 ? input * 1000 : input;
                                    return new Date(ms);
                                  }
                                  const trimmed = input.trim();
                                  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) {
                                    const num = Number(trimmed);
                                    const ms = Math.abs(num) < 1e12 ? num * 1000 : num;
                                    return new Date(ms);
                                  }
                                  return new Date(trimmed);
                                };
                                const d = parse(val);
                                return d.toLocaleString('de-DE');
                              })()}
                            </span>
                                    {typeof backup.size === 'number' && (
                                        <span className="inline-flex items-center gap-1.5">
                                <HardDrive className="h-3.5 w-3.5" />
                                          {formatSize(backup.size)}
                              </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="grid grid-cols-3 gap-2 lg:flex lg:shrink-0">
                                {(['zst', 'gz', 'json'] as const).map((format) => {
                                  const isExporting =
                                      exportingCode === `${backup.code}:${format}`;

                                  return (
                                      <StyledButton
                                          key={format}
                                          size="sm"
                                          variant="secondary"
                                          disabled={exportingCode !== null}
                                          leftIcon={
                                            isExporting ? (
                                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            ) : (
                                                <Download className="h-3.5 w-3.5" />
                                            )
                                          }
                                          onClick={() => handleExport(backup.code, format)}
                                      >
                                        .{format}
                                      </StyledButton>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                      ))}
                    </div>
                )}
              </SettingsCard>

              <SettingsCard
                  header={
                    <CardHeading
                        icon={<Upload className="h-4 w-4" />}
                        title="Backup importieren"
                        description="Stelle eine Sicherung aus einer vorhandenen Datei bereit."
                    />
                  }
              >
                <div className="space-y-5">
                  <div>
                    <p className="mb-2 text-sm font-medium text-[#dbe3ff]">
                      Backup-Datei auswählen
                    </p>

                    <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        onChange={handleFileChange}
                        accept=".json,.gz,.zst,application/json,application/gzip,application/zstd"
                        multiple={false}
                        aria-label="Backup-Datei auswählen (.json, .gz, .zst)"
                        disabled={importing}
                    />

                    {file ? (
                        <div className="flex flex-col gap-3 rounded-xl border border-astra-cyan/20 bg-astra-cyan/[0.04] p-4 sm:flex-row sm:items-center">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan">
                            {file.name.endsWith('.json') ? (
                                <FileJson className="h-5 w-5" />
                            ) : (
                                <FileArchive className="h-5 w-5" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#dbe3ff]">
                              {file.name}
                            </p>
                            <p className="mt-1 text-xs text-[#858ba8]">
                              {formatSize(file.size)}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <StyledButton
                                size="sm"
                                variant="secondary"
                                disabled={importing}
                                onClick={() => fileInputRef.current?.click()}
                            >
                              Datei ändern
                            </StyledButton>
                            <StyledButton
                                size="sm"
                                variant="secondary"
                                disabled={importing}
                                onClick={removeSelectedFile}
                                leftIcon={<X className="h-3.5 w-3.5" />}
                            >
                              Entfernen
                            </StyledButton>
                          </div>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={importing}
                            className="group flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#3a4060] bg-[#0f1220]/60 px-5 py-9 text-center transition-all hover:border-astra-cyan/40 hover:bg-astra-cyan/[0.03] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#303650] bg-[#171b2d] text-[#9299b8] transition-colors group-hover:border-astra-cyan/20 group-hover:bg-astra-cyan/10 group-hover:text-astra-cyan">
                            <Upload className="h-5 w-5" />
                          </div>
                          <p className="text-sm font-semibold text-[#dbe3ff]">
                            Backup-Datei auswählen
                          </p>
                          <p className="mt-1 text-xs text-[#858ba8]">
                            JSON, GZ oder ZST
                          </p>
                        </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-4 rounded-xl border border-[#2d3246] bg-[#0f1220]/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                          type="checkbox"
                          className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#3a4060] bg-[#171b2d] text-astra-purple focus:ring-astra-purple/30"
                          checked={overwrite}
                          onChange={(event) => setOverwrite(event.target.checked)}
                          disabled={importing}
                      />
                      <span>
                    <span className="block text-sm font-medium text-[#dbe3ff]">
                      Überschreiben erlauben
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-[#858ba8]">
                      Erlaube dem Import, vorhandene Daten zu überschreiben,
                      sofern die Importfunktion dies unterstützt.
                    </span>
                  </span>
                    </label>

                    <StyledButton
                        disabled={!file || importing}
                        loading={importing}
                        leftIcon={
                          importing ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                              <Upload className="h-4 w-4" />
                          )
                        }
                        onClick={() => void handleImport()}
                    >
                      {importing ? 'Importiere …' : 'Import starten'}
                    </StyledButton>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <InfoBox
                        icon={<CheckCircle2 className="h-4 w-4" />}
                        tone="success"
                        title="Unterstützte Formate"
                        description="JSON-Dateien sowie komprimierte JSON-Backups im GZ- oder ZST-Format."
                    />
                    <InfoBox
                        icon={<AlertTriangle className="h-4 w-4" />}
                        tone="warning"
                        title="Dateigröße beachten"
                        description="Große Dateien können abhängig von der Serverkonfiguration abgewiesen werden."
                    />
                  </div>
                </div>
              </SettingsCard>
            </>
        )}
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

const InfoBox: React.FC<{
  icon: React.ReactNode;
  tone: 'success' | 'warning';
  title: string;
  description: string;
}> = ({ icon, tone, title, description }) => (
    <div
        className={`flex items-start gap-3 rounded-xl border p-3 ${
            tone === 'success'
                ? 'border-emerald-500/15 bg-emerald-500/[0.04]'
                : 'border-amber-500/15 bg-amber-500/[0.04]'
        }`}
    >
      <div
          className={`mt-0.5 shrink-0 ${
              tone === 'success' ? 'text-emerald-400' : 'text-amber-400'
          }`}
      >
        {icon}
      </div>
      <div>
        <p className="text-xs font-semibold text-[#dbe3ff]">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-[#858ba8]">
          {description}
        </p>
      </div>
    </div>
);

export default BackupsImportExportPage;
