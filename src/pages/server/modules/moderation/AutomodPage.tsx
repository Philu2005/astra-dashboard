import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { moderationApi } from '@/services/moderation-api';
import type { AutomodConfig, AutomodRule } from '@/types/moderation';
import { SettingsPageHeader } from '@/components/settings/SettingsPageHeader';
import SettingsCard from '@/components/settings/SettingsCard';
import SettingsSection from '@/components/settings/SettingsSection';
import SettingsSaveBar from '@/components/settings/SettingsSaveBar';
import { StyledSwitch } from '@/components/ui/StyledSwitch';
import { StyledNumberInput } from '@/components/ui/StyledNumberInput';
import { StyledSelect } from '@/components/ui/StyledSelect';
import { StyledButton } from '@/components/ui/StyledButton';
import { StyledBadge } from '@/components/ui/StyledBadge';
import { StatCard } from '@/components/StatCard';
import { CaseSensitive, ListChecks, ShieldAlert, Plus, Trash2, HelpCircle, ChevronDown, X, Loader2 } from 'lucide-react';
import { StyledTooltip } from '@/components/ui/StyledTooltip';
import { StyledInput } from '@/components/ui/StyledInput';

type SaveState = 'idle' | 'saving' | 'success' | 'error';

const AutomodPage: React.FC = () => {
  const { guildId } = useParams<{ guildId: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');

  const [rules, setRules] = useState<AutomodRule[]>([]);

  const [capsEnabled, setCapsEnabled] = useState<boolean>(false);
  const [capsPercent, setCapsPercent] = useState<number | ''>('');

  const [profanityEnabled, setProfanityEnabled] = useState<boolean>(false);
  const [blacklistExpanded, setBlacklistExpanded] = useState(false);
  const [blacklistWords, setBlacklistWords] = useState<string[]>([]);
  const [loadingWords, setLoadingWords] = useState(false);
  const [newWord, setNewWord] = useState('');
  const [wordActionLoading, setWordActionLoading] = useState<string | null>(null);
  const [addingWord, setAddingWord] = useState(false);

  const ACTION_OPTIONS = useMemo(
    () => [
      { value: 'timeout', label: 'Timeout' },
      { value: 'kick', label: 'Kick' },
      { value: 'ban', label: 'Ban' },
    ],
    [],
  );

  const buildConfig = useCallback((): Record<string, any> => {
    // Payload-Struktur entspricht der internen Astra-API:
    // { rules, capslock: {enabled, percent}, blacklist: {enabled} }
    const capsPercentNum = capsPercent === '' ? undefined : Number(capsPercent);
    return {
      rules: rules
        .filter((r) => Number.isFinite(r.warns) && r.action)
        .sort((a, b) => a.warns - b.warns)
        .map((r) => ({
          warns: Number(r.warns),
          action: r.action,
          ...(r.action === 'timeout' && r.timeout_seconds ? { timeout_seconds: Number(r.timeout_seconds) } : {}),
        })),
      capslock: {
        enabled: capsEnabled,
        percent: capsPercentNum,
      },
      blacklist: {
        enabled: Boolean(profanityEnabled),
      },
    };
  }, [rules, capsEnabled, capsPercent, profanityEnabled]);

  const normalizeAction = (a: any): string => {
    const v = String(a ?? '').toLowerCase();
    return ['timeout', 'kick', 'ban'].includes(v) ? v : '';
  };

  const parseRules = (cfg: any): AutomodRule[] => {
    const rawRules: any = cfg?.rules;
    let nextRules: AutomodRule[] = [];
    if (Array.isArray(rawRules)) {
      nextRules = rawRules
        .map((r: any) => ({
          warns: Number(r?.warns ?? 0),
          action: normalizeAction(r?.action),
          ...(r?.timeout_seconds != null ? { timeout_seconds: Number(r.timeout_seconds) } : {}),
        }))
        .filter((r: AutomodRule) => r.warns > 0 && r.action);
    } else if (rawRules && typeof rawRules === 'object') {
      nextRules = [{
        warns: Number(rawRules.warns ?? 0),
        action: normalizeAction(rawRules.action),
        ...(rawRules.timeout_seconds != null ? { timeout_seconds: Number(rawRules.timeout_seconds) } : {}),
      }].filter((r) => r.warns > 0 && r.action);
    }
    return nextRules.sort((a, b) => a.warns - b.warns);
  };

  const toBool = (v: any): boolean => {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    if (typeof v === 'string') return v === 'true' || v === '1';
    return Boolean(v);
  };

  const applyConfig = (cfg: any) => {
    setRules(parseRules(cfg));
    // capslock: { enabled, percent } aus der internen API
    const capsEn = cfg?.capslock?.enabled ?? false;
    setCapsEnabled(toBool(capsEn));
    setCapsPercent(cfg?.capslock?.percent ?? '');
    // blacklist: { enabled } aus der internen API
    const profEn = cfg?.blacklist?.enabled ?? false;
    setProfanityEnabled(toBool(profEn));
  };

  const loadBlacklistWords = useCallback(async () => {
    if (!guildId) return;
    setLoadingWords(true);
    try {
      const res = await moderationApi.getBlacklistWords(guildId);
      setBlacklistWords(res.words || []);
    } catch (e: any) {
      console.error('Failed to load blacklist words:', e);
    } finally {
      setLoadingWords(false);
    }
  }, [guildId]);

  useEffect(() => {
    if (blacklistExpanded && blacklistWords.length === 0) {
      loadBlacklistWords();
    }
  }, [blacklistExpanded, loadBlacklistWords]);

  const toggleBlacklistStatus = async (enabled: boolean) => {
    if (!guildId) return;
    // Wir setzen es sofort lokal für schnelles Feedback
    setProfanityEnabled(enabled);
    try {
      await moderationApi.updateBlacklistStatus(guildId, enabled);
    } catch (e: any) {
      // Bei Fehler zurückrollen
      setProfanityEnabled(!enabled);
      setError(e?.message || 'Status konnte nicht aktualisiert werden.');
    }
  };

  const addWord = async () => {
    const word = newWord.trim().toLowerCase();
    if (!word || !guildId) return;
    if (blacklistWords.includes(word)) {
      setNewWord('');
      return;
    }

    setAddingWord(true);
    try {
      await moderationApi.addBlacklistWords(guildId, [word]);
      setBlacklistWords(prev => [...prev, word]);
      setNewWord('');
    } catch (e: any) {
      setError(e?.message || 'Wort konnte nicht hinzugefügt werden.');
    } finally {
      setAddingWord(false);
    }
  };

  const removeWord = async (word: string) => {
    if (!guildId) return;
    setWordActionLoading(word);
    try {
      await moderationApi.deleteBlacklistWords(guildId, [word]);
      setBlacklistWords(prev => prev.filter(w => w !== word));
    } catch (e: any) {
      setError(e?.message || 'Wort konnte nicht entfernt werden.');
    } finally {
      setWordActionLoading(null);
    }
  };

  useEffect(() => {
    let active = true;
    async function load() {
      if (!guildId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await moderationApi.getAutomod(guildId);
        if (!active) return;
        applyConfig(res.config || {});
      } catch (e: any) {
        if (!active) return;
        setError(e?.message || 'Fehler beim Laden der AutoMod‑Konfiguration.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [guildId]);

  const onSave = async () => {
    if (!guildId) return;
    setSaveState('saving');
    setError(null);
    try {
      const payload = buildConfig();
      await moderationApi.putAutomod(guildId, payload);
      setSaveState('success');
      setTimeout(() => setSaveState('idle'), 1600);
      try {
        const fresh = await moderationApi.getAutomod(guildId);
        const cfg = fresh.config || {};
        applyConfig(cfg);
        const snap = JSON.stringify({
          rules: parseRules(cfg),
          capsEnabled: toBool(cfg?.capslock?.enabled ?? false),
          capsPercent: cfg?.capslock?.percent ?? '',
          profanityEnabled: toBool(cfg?.blacklist?.enabled ?? false),
        });
        setInitialSnapshot(snap);
      } catch {
        // Nutzer sieht success
      }
    } catch (e: any) {
      setSaveState('error');
      setError(e?.message || 'Speichern fehlgeschlagen.');
    }
  };

  const [initialSnapshot, setInitialSnapshot] = useState<string>('');
  useEffect(() => {
    if (!loading) {
      const snap = JSON.stringify({ rules, capsEnabled, capsPercent, profanityEnabled });
      if (!initialSnapshot) setInitialSnapshot(snap);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const isDirty = useMemo(() => {
    const current = JSON.stringify({ rules, capsEnabled, capsPercent, profanityEnabled });
    return current !== initialSnapshot;
  }, [rules, capsEnabled, capsPercent, profanityEnabled, initialSnapshot]);

  const addRule = () => {
    const next: AutomodRule = { warns: Math.max(1, (rules.at(-1)?.warns || 0) + 1), action: 'timeout', timeout_seconds: 60 };
    setRules((prev) => [...prev, next]);
  };
  const updateRule = (index: number, patch: Partial<AutomodRule>) => {
    setRules((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  };
  const removeRule = (index: number) => {
    setRules((prev) => prev.filter((_, i) => i !== index));
  };
  const sortedRules = useMemo(() => [...rules].sort((a, b) => a.warns - b.warns), [rules]);

  return (
    <div className="space-y-5">
      <SettingsPageHeader
        heading="AutoMod"
        description="Konfiguriere die automatischen Moderationsfunktionen für deinen Server. Regeln legen fest, welche Aktion bei einer bestimmten Anzahl von Verwarnungen ausgeführt wird."
        backTo={`/servers/${guildId}/modules`}
        backLabel="Modulübersicht"
        actions={
          <StyledBadge variant={isDirty ? 'purple' : 'default'}>{isDirty ? 'Änderungen nicht gespeichert' : 'Aktuell'}</StyledBadge>
        }
      />

      {loading && (
        <SettingsCard>
          <div className="text-[0.95rem] text-[#c1c7de]">Wird geladen…</div>
        </SettingsCard>
      )}
      {error && (
        <SettingsCard>
          <div className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-[0.95rem] text-red-200">{error}</div>
        </SettingsCard>
      )}

      {!loading && (
        <>
          {/* Statistikkarten */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard title="Regeln" value={String(rules.length)} icon={ListChecks} />
            <StatCard title="Capslock" value={capsEnabled ? 'Aktiv' : 'Inaktiv'} icon={CaseSensitive} />
            <StatCard title="Beleidigungsfilter" value={profanityEnabled ? 'Aktiv' : 'Inaktiv'} icon={ShieldAlert} />
          </div>

          {/* Hauptlayout */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,58%)_1fr] min-w-0">
            {/* Linke Spalte: Regeln */}
            <div className="space-y-4 min-w-0">
              <SettingsCard
                header={
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[#dbe3ff] font-medium">Moderationsregeln</span>
                      <p className="text-[0.82rem] sm:text-[0.85rem] text-muted-foreground mt-0.5">Lege fest, welche Aktion bei einer bestimmten Anzahl von Verwarnungen automatisch ausgeführt wird.</p>
                    </div>
                    <StyledButton 
                      variant="secondary" 
                      size="sm" 
                      onClick={addRule} 
                      leftIcon={<Plus className="w-4 h-4" />}
                      className="w-full sm:w-auto shrink-0"
                    >
                      Regel hinzufügen
                    </StyledButton>
                  </div>
                }
              >
                <div className="space-y-2">
                  {sortedRules.length === 0 && (
                    <div className="rounded-md border border-dashed border-border bg-secondary p-4 text-[0.95rem] text-muted-foreground text-center">
                      Noch keine Regeln vorhanden. Füge oben deine erste Regel hinzu, um automatische Moderationsaktionen zu aktivieren.
                    </div>
                  )}
                  {sortedRules.map((rule, idx) => (
                    <div key={`${rule.warns}-${idx}`} className="rounded-lg border border-border bg-secondary p-4 shadow-astra hover:border-astra-purple/40 transition-colors relative min-w-0">
                      <div className="flex flex-col lg:flex-row lg:items-end gap-3 min-w-0">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 flex-1 min-w-0">
                          {/* Warnungen */}
                          <div className="w-full sm:w-[100px] shrink-0">
                            <div className="mb-1.5 text-[0.82rem] text-muted-foreground font-medium flex items-center gap-1">
                              Warnungen
                              <StyledTooltip content="Anzahl der Verwarnungen, ab der die festgelegte Moderationsaktion automatisch ausgeführt wird." side="top" className="w-56">
                                <span className="cursor-help"><HelpCircle className="w-3.5 h-3.5 text-muted-foreground/60" /></span>
                              </StyledTooltip>
                            </div>
                            <StyledNumberInput
                              value={rule.warns as any}
                              onChange={(e) => {
                                const raw = (e.target as any).value;
                                if (raw === '') return;
                                const n = Number(raw);
                                updateRule(idx, { warns: Number.isFinite(n) ? Math.max(1, n) : (rule.warns as any) });
                              }}
                              min={1}
                              className="w-full h-11 sm:h-10"
                            />
                          </div>
                          {/* Aktion */}
                          <div className="flex-1 min-w-0">
                            <div className="mb-1.5 text-[0.82rem] text-muted-foreground font-medium flex items-center gap-1">
                              Aktion
                              <StyledTooltip content="Legt fest, welche Maßnahme bei Erreichen der Verwarnungsanzahl ausgeführt wird. Timeout: Mitglied kann für die festgelegte Dauer nicht kommunizieren. Kick: Mitglied wird vom Server entfernt. Ban: Mitglied wird dauerhaft ausgeschlossen." side="top" className="w-64">
                                <span className="cursor-help"><HelpCircle className="w-3.5 h-3.5 text-muted-foreground/60" /></span>
                              </StyledTooltip>
                            </div>
                            <StyledSelect
                              value={rule.action}
                              onChange={(val) => {
                                const patch: Partial<AutomodRule> = { action: val };
                                if (val === 'timeout' && !rule.timeout_seconds) {
                                  patch.timeout_seconds = 60;
                                }
                                if (val !== 'timeout') {
                                  patch.timeout_seconds = undefined;
                                }
                                updateRule(idx, patch);
                              }}
                              options={ACTION_OPTIONS}
                              placeholder="— auswählen —"
                              className="h-11 sm:h-10"
                            />
                          </div>
                        </div>

                        {/* Timeout-Dauer & Einheit */}
                        {rule.action === 'timeout' && (
                          <div className="flex items-end gap-2 w-full lg:w-auto min-w-0">
                            <div className="flex-1 lg:w-[100px] min-w-0">
                              <div className="mb-1.5 text-[0.82rem] text-muted-foreground font-medium flex items-center gap-1">
                                Dauer
                              </div>
                              {(() => {
                                const secs = Number(rule.timeout_seconds ?? 0);
                                const unit: 's' | 'm' | 'h' = secs % 3600 === 0 ? 'h' : secs % 60 === 0 ? 'm' : 's';
                                const displayVal = unit === 'h' ? Math.floor(secs / 3600) : unit === 'm' ? Math.floor(secs / 60) : secs;
                                return (
                                  <StyledNumberInput
                                    value={(displayVal as any)}
                                    onChange={(e) => {
                                      const raw = (e.target as any).value;
                                      const n = raw === '' ? NaN : Number(raw);
                                      if (Number.isNaN(n)) return;
                                      const secsNext = unit === 'h' ? Math.max(0, n * 3600) : unit === 'm' ? Math.max(0, n * 60) : Math.max(0, n);
                                      updateRule(idx, { timeout_seconds: secsNext });
                                    }}
                                    min={0}
                                    className="w-full h-11 lg:h-10"
                                  />
                                );
                              })()}
                            </div>
                            <div className="w-[110px] xs:w-[130px] lg:w-[110px] shrink-0">
                              <div className="mb-1.5 text-[0.82rem] text-transparent select-none hidden lg:block">Einheit</div>
                              {(() => {
                                const secs = Number(rule.timeout_seconds ?? 0);
                                const unit: 's' | 'm' | 'h' = secs % 3600 === 0 ? 'h' : secs % 60 === 0 ? 'm' : 's';
                                return (
                                  <StyledSelect
                                    value={unit}
                                    onChange={(u) => {
                                      const fromUnit: 's' | 'm' | 'h' = unit;
                                      const toUnit = (u as 's' | 'm' | 'h');
                                      const displayVal = fromUnit === 'h' ? Math.floor(secs / 3600) : fromUnit === 'm' ? Math.floor(secs / 60) : secs;
                                      const nextSecs = toUnit === 'h' ? displayVal * 3600 : toUnit === 'm' ? displayVal * 60 : displayVal;
                                      updateRule(idx, { timeout_seconds: nextSecs });
                                    }}
                                    options={[
                                      { value: 's', label: 'Sek.' },
                                      { value: 'm', label: 'Min.' },
                                      { value: 'h', label: 'Std.' },
                                    ]}
                                    className="h-11 lg:h-10"
                                  />
                                );
                              })()}
                            </div>
                          </div>
                        )}
                        
                        {/* Entfernen-Button */}
                        <div className="w-full lg:w-auto shrink-0">
                          <StyledButton 
                            variant="danger" 
                            size="sm" 
                            onClick={() => removeRule(idx)} 
                            title="Regel entfernen" 
                            leftIcon={<Trash2 className="w-4 h-4" />}
                            className="h-11 w-full lg:h-10 lg:w-auto px-4 lg:px-3"
                          >
                            <span className="lg:hidden font-medium">Löschen</span>
                          </StyledButton>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </SettingsCard>
            </div>

            {/* Rechte Spalte */}
            <div className="space-y-4">
              {/* Profanity Status Card */}
              <SettingsCard header={<div className="flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-[#7c83ac]" /><span>Beleidigungsfilter</span></div>}>
                <div className="flex items-start gap-4">
                  <div className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center border ${profanityEnabled ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-[#1d2238] border-[#353c56] text-[#9b95ff]'} transition-colors`}>
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-[1rem] font-semibold text-white truncate">Beleidigungsfilter</h3>
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[0.75rem] font-semibold shrink-0 ${profanityEnabled ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-[#1d2238] text-[#9ca2be] border border-[#353c56]'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${profanityEnabled ? 'bg-emerald-400' : 'bg-[#6b7194]'}`} />
                        {profanityEnabled ? 'Aktiv' : 'Inaktiv'}
                      </span>
                    </div>
                    <p className="text-[0.88rem] text-muted-foreground mb-3">
                      Erkennt Beleidigungen automatisch und berücksichtigt den Zusammenhang einer Nachricht, um harmlose Aussagen nicht unnötig zu bestrafen.
                    </p>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-[0.85rem] text-[#9ca2be] truncate">Filter aktivieren</span>
                      <StyledSwitch checked={profanityEnabled} onChange={(v) => toggleBlacklistStatus(v)} className="shrink-0" />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-border">
                  <button 
                    onClick={() => setBlacklistExpanded(!blacklistExpanded)}
                    className="flex items-center justify-between w-full group transition-colors"
                  >
                    <div className="text-[0.82rem] font-medium text-[#dbe3ff]">Manuelle Wort-Blacklist</div>
                    <ChevronDown className={`w-4 h-4 text-[#6b7194] group-hover:text-white transition-transform duration-200 ${blacklistExpanded ? 'rotate-180' : ''}`} />
                  </button>

                  {blacklistExpanded && (
                    <div className="mt-3 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="flex gap-2">
                        <StyledInput 
                          placeholder="Neues Wort..." 
                          value={newWord}
                          onChange={(e) => setNewWord(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && addWord()}
                          className="h-9 text-[0.85rem]"
                          disabled={addingWord}
                        />
                        <StyledButton 
                          size="sm" 
                          onClick={addWord} 
                          disabled={addingWord || !newWord.trim()}
                          className="h-9 px-3 shrink-0"
                        >
                          {addingWord ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                        </StyledButton>
                      </div>

                      <div className="min-h-[40px]">
                        {loadingWords ? (
                          <div className="flex items-center justify-center py-4">
                            <Loader2 className="w-5 h-5 text-astra-purple animate-spin" />
                          </div>
                        ) : blacklistWords.length === 0 ? (
                          <p className="text-[0.8rem] text-muted-foreground text-center py-2 italic">
                            Noch keine eigenen Wörter hinterlegt.
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {blacklistWords.map((word) => (
                              <div 
                                key={word} 
                                className="group flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-md bg-[#1d2238] border border-[#353c56] hover:border-astra-purple/40 transition-colors"
                              >
                                <span className="text-[0.82rem] text-[#c1c7de]">{word}</span>
                                <button 
                                  onClick={() => removeWord(word)}
                                  disabled={wordActionLoading === word}
                                  className="p-0.5 rounded-sm hover:bg-red-500/20 text-[#6b7194] hover:text-red-400 transition-colors disabled:opacity-50"
                                >
                                  {wordActionLoading === word ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <X className="w-3 h-3" />
                                  )}
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-border">
                  <div className="text-[0.82rem] font-medium text-[#dbe3ff] mb-2">Erkennungsmöglichkeiten</div>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                    <div className="rounded-md border border-border bg-background/40 p-2">
                      <div className="text-[0.82rem] font-medium text-foreground">Automatisch</div>
                      <div className="text-[0.78rem] text-muted-foreground">Eindeutige Beleidigungen werden sofort behandelt.</div>
                    </div>
                    <div className="rounded-md border border-border bg-background/40 p-2">
                      <div className="text-[0.82rem] font-medium text-foreground">Manuell prüfen</div>
                      <div className="text-[0.78rem] text-muted-foreground">Unklare Fälle werden Moderatoren vorgelegt.</div>
                    </div>
                    <div className="rounded-md border border-border bg-background/40 p-2">
                      <div className="text-[0.82rem] font-medium text-foreground">Ignorieren</div>
                      <div className="text-[0.78rem] text-muted-foreground">Harmlose Aussagen bleiben unbeachtet.</div>
                    </div>
                  </div>
                  <p className="mt-2 text-[0.8rem] text-muted-foreground">
                    <span className="font-medium text-foreground">Mehrsprachig</span> · Unterstützt Deutsch, Englisch und weitere Sprachen.
                  </p>
                </div>
              </SettingsCard>

              {/* Capslock */}
              <SettingsCard header={
                <div>
                  <span className="text-[#dbe3ff] font-medium">Capslock-Erkennung</span>
                  <p className="text-[0.85rem] text-muted-foreground mt-0.5">Erkennt Nachrichten, die überwiegend in Großbuchstaben geschrieben wurden.</p>
                </div>
              }>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between min-w-0">
                  <div className="flex items-center gap-3 shrink-0">
                    <StyledSwitch checked={capsEnabled} onChange={(v) => setCapsEnabled(v)} />
                    <span className="text-[0.9rem] text-muted-foreground">Erkennung aktivieren</span>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[0.85rem] text-muted-foreground truncate flex-shrink">Schwelle (%)</span>
                    <StyledNumberInput
                      value={(capsPercent as any)}
                      onChange={(e) => setCapsPercent((e.target as any).value === '' ? '' : Math.max(0, Math.min(100, Number((e.target as any).value))))}
                      min={0}
                      max={100}
                      className="w-20 shrink-0"
                    />
                  </div>
                </div>
              </SettingsCard>
            </div>
          </div>
        </>
      )}

      <SettingsSaveBar
        dirty={isDirty}
        saving={saveState === 'saving'}
        onSave={onSave}
        onCancel={() => {
          if (initialSnapshot) {
            const data = JSON.parse(initialSnapshot);
            setRules(data.rules);
            setCapsEnabled(data.capsEnabled);
            setCapsPercent(data.capsPercent);
            setProfanityEnabled(data.profanityEnabled);
          }
        }}
      />
    </div>
  );
};

export default AutomodPage;
