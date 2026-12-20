import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import { ModuleSettingsCard as SettingsCard } from '@/components/module-ui/ModuleSettingsCard';
import { backupsApi, type Backup, type BackupsResponse, BackupsApiError } from '@/services/backups-api';
import { StyledButton } from '@/components/ui/StyledButton';
import { Loader2, Archive, Download, Upload, HardDrive, Info, CheckCircle2, AlertTriangle } from 'lucide-react';

const BackupsImportExportPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backups, setBackups] = useState<Backup[]>([]);

  // Import state
  const [file, setFile] = useState<File | null>(null);
  const [overwrite, setOverwrite] = useState(false);
  const [importing, setImporting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!guildId) return;
      setLoading(true);
      setError(null);
      try {
        const list: BackupsResponse = await backupsApi.list(guildId);
        if (!active) return;
        setBackups(list.backups ?? []);
      } catch (e: any) {
        if (!active) return;
        const msg = e instanceof BackupsApiError ? e.message : 'Backups konnten nicht geladen werden.';
        setError(msg);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [guildId]);

  const handleExport = (code: string, fmt: 'zst' | 'gz' | 'json') => {
    if (!guildId) return;
    const url = backupsApi.getExportUrl(guildId, code, fmt);
    // Trigger browser download
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const canImport = useMemo(() => !!file && !!guildId, [file, guildId]);

  const handleImport = async () => {
    if (!guildId || !file || importing) return;
    setImporting(true);
    setFeedback(null);
    try {
      const res = await backupsApi.importFile(guildId, file, overwrite);
      const msg = res.code ? `Backup importiert (Code: ${res.code}).` : 'Backup importiert.';
      setFeedback({ type: 'success', message: msg });
      // reload list to show the new code at top
      const list = await backupsApi.list(guildId);
      setBackups(list.backups ?? []);
      setFile(null);
      setOverwrite(false);
    } catch (e: any) {
      const msg = e instanceof BackupsApiError ? e.message : 'Fehler beim Import.';
      setFeedback({ type: 'error', message: msg });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-4 pb-8">
      <SettingsPageHeader
        heading="Backups – Import & Export"
        description="Exportiere vorhandene Backups als Datei oder importiere eine Sicherung."
        backTo={`/servers/${guildId}/modules/backups`}
        backLabel="Übersicht"
      />

      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-[#7de3ff]" /></div>
      ) : error ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[0.9rem] text-rose-200">{error}</div>
      ) : (
        <>
          {feedback && (
            <div className={`rounded-xl border px-4 py-3 text-[0.9rem] ${feedback.type === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>{feedback.message}</div>
          )}

          {/* Export */}
          <SettingsCard
            header={
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-astra-cyan/20 bg-astra-cyan/10 text-astra-cyan"><Download className="h-4 w-4" /></div>
                <div><h3 className="text-sm font-semibold text-[#dbe3ff]">Export</h3><p className="text-xs text-[#8b8fad]">Sichere Backups als Datei (zst, gz, json)</p></div>
              </div>
            }
          >
            {backups.length === 0 ? (
              <div className="text-center py-8">
                <Archive className="h-10 w-10 text-[#3d4260] mx-auto mb-3" />
                <p className="text-[#6b7194] text-[0.88rem]">Keine Backups vorhanden.</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {backups.map((b) => (
                  <li key={b.code} className="rounded-xl border border-[#2d3246] bg-[#0e1120] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <HardDrive className="h-4 w-4 text-[#7de3ff]" />
                          <span className="text-white font-medium truncate">{b.name || b.code}</span>
                        </div>
                        <div className="flex flex-wrap gap-3 text-[0.78rem] text-[#6b7194]">
                          <span className="flex items-center gap-1"><Info className="h-3.5 w-3.5" />{new Date(b.created_at).toLocaleString('de-DE')}</span>
                          {typeof b.size === 'number' && <span className="flex items-center gap-1"><Info className="h-3.5 w-3.5" />{Math.round((b.size/1024/1024)*10)/10} MB</span>}
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <StyledButton size="sm" variant="secondary" onClick={() => handleExport(b.code, 'zst')}>.zst</StyledButton>
                        <StyledButton size="sm" variant="secondary" onClick={() => handleExport(b.code, 'gz')}>.gz</StyledButton>
                        <StyledButton size="sm" variant="secondary" onClick={() => handleExport(b.code, 'json')}>.json</StyledButton>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SettingsCard>

          {/* Import */}
          <SettingsCard
            header={
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400"><Upload className="h-4 w-4" /></div>
                <div><h3 className="text-sm font-semibold text-[#dbe3ff]">Import</h3><p className="text-xs text-[#8b8fad]">Importiere eine Backup‑Datei (json, gz, zst)</p></div>
              </div>
            }
          >
            <div className="space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="file"
                  className="block w-full text-sm text-[#c1c7de] file:mr-4 file:rounded-md file:border file:border-[#2d3246] file:bg-[#131625] file:px-3 file:py-1.5 file:text-sm file:text-[#c1c7de] hover:file:border-[#3a4060]"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  accept=".json,.gz,.zst,application/json,application/gzip,application/zstd"
                />
                <label className="inline-flex items-center gap-2 text-sm text-[#c1c7de]">
                  <input type="checkbox" className="h-4 w-4 rounded border-[#2d3246] bg-transparent text-astra-purple" checked={overwrite} onChange={(e) => setOverwrite(e.target.checked)} />
                  Überschreiben erlauben
                </label>
                <StyledButton onClick={handleImport} disabled={!canImport || importing} leftIcon={importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}>
                  {importing ? 'Importiere…' : 'Import starten'}
                </StyledButton>
              </div>
              <div className="rounded-xl border border-[#2d3246] bg-[#0e1120] p-3 text-[0.82rem] text-[#8b8fad]">
                <p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Unterstützte Formate: JSON (optional komprimiert als .gz oder .zst)</p>
                <p className="mt-1 flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-400" /> Große Dateien können abhängig von der Serverkonfiguration abgewiesen werden.</p>
              </div>
            </div>
          </SettingsCard>
        </>
      )}
    </div>
  );
};

export default BackupsImportExportPage;
