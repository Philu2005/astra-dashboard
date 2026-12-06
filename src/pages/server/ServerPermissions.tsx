import React, { useEffect, useState } from 'react';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import { AlertTriangle, CheckCircle2, Loader2, RefreshCw, Shield, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { permissionsApi } from '@/services/permissions-api';
import type { PermModuleSummary, PermissionsDetailsResponse, PermissionsSummaryResponse } from '@/types/permissions';
import { cn } from '@/lib/utils';

const statusColors: Record<'ok'|'warning'|'error', string> = {
  ok: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  warning: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  error: 'border-red-500/30 bg-red-500/10 text-red-300',
};

const ServerPermissions: React.FC = () => {
  const params = useParams();
  const guildId = params.serverId || params.guildId || params.id as string | undefined;
  const [summary, setSummary] = useState<PermissionsSummaryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detailsFor, setDetailsFor] = useState<string | null>(null);
  const [details, setDetails] = useState<PermissionsDetailsResponse | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    if (!guildId) return;
    let mounted = true;
    setLoading(true);
    permissionsApi.getSummary(guildId)
      .then((s) => { if (mounted) { setSummary(s); setError(null); } })
      .catch((e) => { if (mounted) setError(e.message || 'Berechtigungen konnten nicht geladen werden'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false };
  }, [guildId]);

  const handleRefresh = async () => {
    if (!guildId) return;
    setLoading(true);
    try {
      const s = await permissionsApi.getSummary(guildId, { force: true });
      setSummary(s);
      setError(null);
    } catch (e: any) {
      setError(e.message || 'Aktualisierung fehlgeschlagen');
    } finally {
      setLoading(false);
    }
  };

  const openDetails = async (mod: string) => {
    if (!guildId) return;
    setDetailsFor(mod);
    setLoadingDetails(true);
    try {
      const d = await permissionsApi.getDetails(guildId, mod);
      setDetails(d);
    } catch (e: any) {
      setDetails(null);
    } finally {
      setLoadingDetails(false);
    }
  };

  return (
    <div className="space-y-5">
      <SettingsPageHeader
        heading="Berechtigungen"
        description={summary ? `Stand: ${new Date(summary.generatedAt).toLocaleString()}` : 'Serverweite Rechte & Checks je Modul'}
      />

      <div className="flex justify-end">
        <button
          onClick={handleRefresh}
          disabled={loading}
          className={cn('inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[0.9rem] transition-colors',
            loading ? 'bg-[#171a2b] border-[#2a2f45] text-[#8a90ad] cursor-wait' : 'bg-[#0f1220] border-[#2a2f45] text-[#cdd3ea] hover:border-astra-purple/40')}
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          Aktualisieren
        </button>
      </div>

      {/* Overall status */}
      <SettingsCard>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {summary?.overall.status === 'ok' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
            {summary?.overall.status === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-400" />}
            {summary?.overall.status === 'error' && <ShieldAlert className="w-5 h-5 text-red-400" />}
            <div>
              <p className="text-[0.92rem] text-white font-semibold">Gesamtstatus</p>
              <p className="text-[0.85rem] text-[#9aa1c0]">{summary ? summary.overall.status.toUpperCase() : '—'}</p>
            </div>
          </div>
          <div className="flex gap-2">
            {summary?.overall.issues?.slice(0,3).map((i) => (
              <span key={i.code} className="px-2 py-1 rounded-md border text-[0.75rem] border-[#2a2f45] text-[#9aa1c0]">{i.code}</span>
            ))}
          </div>
        </div>
      </SettingsCard>

      {/* Modules grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading && !summary && (
          <SettingsCard>
            <div className="py-8 text-center text-[#8a90ad] flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin"/>Lade…</div>
          </SettingsCard>
        )}
        {error && (
          <SettingsCard>
            <div className="py-4 text-red-400">{error}</div>
          </SettingsCard>
        )}
        {summary?.modules.map((m) => (
          <SettingsCard key={m.module} onClick={() => openDetails(m.module)} header={
            <div className="flex items-center justify-between">
              <span className="text-[#dbe3ff] font-medium">{m.module}</span>
              <span className={cn('px-2 py-0.5 rounded-md text-[0.75rem] border', statusColors[m.status])}>{m.status.toUpperCase()}</span>
            </div>
          }>
            <div className="space-y-2">
              {m.notes && <p className="text-[0.85rem] text-[#9aa1c0]">{m.notes}</p>}
              {m.missing?.length ? (
                <div>
                  <p className="text-[0.82rem] text-[#8d92a8] mb-1">Fehlend:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {m.missing.map((k) => (
                      <span key={k} className="px-2 py-1 rounded-md border text-[0.75rem] border-[#2a2f45] text-[#9aa1c0]">{k}</span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-[0.85rem] text-[#8fd4b2] flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> Alles erfüllt</p>
              )}
              <button className="mt-1 inline-flex items-center gap-2 text-[0.85rem] text-astra-cyan hover:underline" onClick={() => openDetails(m.module)}>Details ansehen</button>
            </div>
          </SettingsCard>
        ))}
      </div>

      {/* Details modal/sheet */}
      {detailsFor && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end md:items-center justify-center p-4" onClick={() => { setDetailsFor(null); setDetails(null); }}>
          <div className="w-full max-w-3xl bg-[#161a2d] border border-layout-divider rounded-2xl shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-3 border-b border-layout-divider flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-astra-purple"/>
                <span className="text-white font-semibold">{detailsFor} – Details</span>
              </div>
              <button onClick={() => { setDetailsFor(null); setDetails(null); }} className="text-[#9aa1c0] hover:text-white">Schließen</button>
            </div>
            <div className="p-5 max-h-[70vh] overflow-auto">
              {loadingDetails && <div className="text-[#8a90ad] flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin"/>Lade…</div>}
              {details && (
                <div className="space-y-5">
                  <div>
                    <p className="text-[0.9rem] text-white font-semibold mb-2">Prüfungen</p>
                    <ul className="space-y-2">
                      {details.checks.map((c, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className={cn('px-2 py-0.5 rounded-md text-[0.72rem] border shrink-0', c.present ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-red-500/30 bg-red-500/10 text-red-300')}>{c.present ? 'OK' : (c.required === 'required' ? 'FEHLT' : 'OPTIONAL FEHLT')}</span>
                          <div>
                            <div className="text-[0.9rem] text-white font-medium">{c.key} <span className="ml-2 text-[0.72rem] text-[#9aa1c0]">({c.type}/{c.required})</span></div>
                            {c.explanation && <div className="text-[0.85rem] text-[#9aa1c0]">{c.explanation}</div>}
                            <div className="text-[0.78rem] text-[#6d7395]">Quelle: {c.source}</div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {details.recommendations?.length > 0 && (
                    <div>
                      <p className="text-[0.9rem] text-white font-semibold mb-2">Empfehlungen</p>
                      <div className="flex flex-wrap gap-1.5">
                        {details.recommendations.map((r, idx) => (
                          <span key={idx} className="px-2 py-1 rounded-md border text-[0.78rem] border-[#2a2f45] text-[#9aa1c0]" title={r.reason}>{r.key}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {details.affectedResources?.length > 0 && (
                    <div>
                      <p className="text-[0.9rem] text-white font-semibold mb-2">Betroffene Ressourcen</p>
                      <ul className="space-y-1.5">
                        {details.affectedResources.map((ar, idx) => (
                          <li key={idx} className="text-[0.85rem] text-[#9aa1c0]">
                            {ar.type === 'channel' ? (
                              <span>Kanal {('name' in ar && ar.name) ? `#${ar.name}` : ar.id}: {('denied' in ar && ar.denied?.length) ? `deny: ${ar.denied.join(', ')}` : ('missing' in ar && ar.missing?.length) ? `missing: ${ar.missing.join(', ')}` : '—'}</span>
                            ) : (
                              <span>Rollenhierarchie blockiert: {('blockedRoleIds' in ar) ? (ar as any).blockedRoleIds.join(', ') : ''}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default ServerPermissions;
