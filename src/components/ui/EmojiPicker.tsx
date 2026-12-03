import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search, ChevronDown, Hash, Clock, Laugh, Users, PawPrint, Utensils, Trophy, Navigation, Package, Asterisk, Flag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { serversApi, type ServerEmoji } from '@/services/servers-api';

type PickerValue = string; // Unicode direkt, Custom als ":name:id"

export interface EmojiPickerProps {
  guildId: string;
  value: PickerValue;
  onChange: (val: PickerValue) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

// Unicode Metadaten-Typen (kompakt)
interface UnicodeEmojiMeta {
  char: string; // das Unicode-Zeichen (inkl. ZWJ-Sequence)
  name: string; // Kurzname aus CLDR
  keywords?: string[];
  group: keyof typeof CATEGORY_ORDER_MAP; // Oberkategorie
  subgroup?: string;
  skins?: string[]; // Hauttöne falls vorhanden (als einzelne Unicode-Zeichen/Sequenzen)
}

// Kategorien in Discord-ähnlicher Reihenfolge
const CATEGORY_ORDER_MAP = {
  recent: { icon: Clock, label: 'Häufig verwendet' },
  smileys: { icon: Laugh, label: 'Smileys & Emotionen' },
  people: { icon: Users, label: 'Menschen & Körper' },
  animals: { icon: PawPrint, label: 'Tiere & Natur' },
  food: { icon: Utensils, label: 'Essen & Trinken' },
  activities: { icon: Trophy, label: 'Aktivitäten' },
  travel: { icon: Navigation, label: 'Reisen & Orte' },
  objects: { icon: Package, label: 'Objekte' },
  symbols: { icon: Asterisk, label: 'Symbole' },
  flags: { icon: Flag, label: 'Flaggen' },
  custom: { icon: Hash, label: 'Custom Emojis' },
} as const;

type CategoryKey = keyof typeof CATEGORY_ORDER_MAP;

// LocalStorage Key für häufig verwendet
const RECENTS_KEY = 'astra.emoji.recents';

function useRecents() {
  const [recents, setRecents] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECENTS_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.slice(0, 30) : [];
    } catch {
      return [];
    }
  });
  const push = useCallback((val: string) => {
    setRecents((prev) => {
      const next = [val, ...prev.filter((v) => v !== val)].slice(0, 30);
      try { localStorage.setItem(RECENTS_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);
  return { recents, push };
}

// Lazy Load Unicode Metadaten (optional), sichtbare Fehlermeldung wenn nicht vorhanden
async function loadUnicodeMeta(): Promise<UnicodeEmojiMeta[] | null> {
  try {
    // Die Datei wird im Build gebundled, wenn vorhanden. Falls 404 → null und UI zeigt Warnung.
    const res = await fetch('/unicode-emoji-meta.json');
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data)) return null;
    return data as UnicodeEmojiMeta[];
  } catch {
    return null;
  }
}

export const EmojiPicker: React.FC<EmojiPickerProps> = ({ guildId, value, onChange, placeholder = 'Emoji wählen…', disabled, className }) => {
  const [open, setOpen] = useState(false);
  const [serverEmojis, setServerEmojis] = useState<ServerEmoji[] | null>(null);
  const [unicodeMeta, setUnicodeMeta] = useState<UnicodeEmojiMeta[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const searchRef = useRef<number | null>(null);
  const [activeCat, setActiveCat] = useState<CategoryKey>('recent');
  const triggerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});

  const { recents, push } = useRecents();

  const selectedLabel = useMemo(() => {
    if (!value) return '';
    if (value.startsWith(':')) {
      const parts = value.split(':'); // ['', name, id]
      const name = parts[1] || '';
      return name;
    }
    // Unicode – falls Meta vorhanden, Name anzeigen
    const meta = unicodeMeta?.find((m) => m.char === value);
    return meta?.name || value;
  }, [value, unicodeMeta]);

  // Öffnen/Schließen und Position aktualisieren
  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const maxH = 420;
    const openAbove = spaceBelow < maxH && rect.top > spaceBelow;
    setDropdownStyle({
      position: 'fixed',
      left: rect.left,
      width: Math.max(rect.width, 360),
      zIndex: 50_000,
      ...(openAbove ? { bottom: window.innerHeight - rect.top + 8 } : { top: rect.bottom + 8 }),
      maxHeight: maxH,
    });
  }, []);

  useEffect(() => {
    if (open) {
      updatePosition();
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
      window.addEventListener('scroll', updatePosition, true);
      window.addEventListener('resize', updatePosition);
      window.addEventListener('keydown', onKey);
      return () => {
        window.removeEventListener('scroll', updatePosition, true);
        window.removeEventListener('resize', updatePosition);
        window.removeEventListener('keydown', onKey);
      };
    }
  }, [open, updatePosition]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current?.contains(e.target as Node)) return;
      if (triggerRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Laden: Custom‑Emojis (Server) + lokale Unicode‑Metadaten
  useEffect(() => {
    if (!open) return;
    let alive = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [serverRes, meta] = await Promise.allSettled([
          serversApi.getServerEmojis(guildId),
          loadUnicodeMeta(),
        ]);
        if (!alive) return;

        if (serverRes.status === 'fulfilled') {
          setServerEmojis(serverRes.value.server_emojis || []);
        } else {
          setError('Server‑Emojis konnten nicht geladen werden.');
        }

        if (meta.status === 'fulfilled') {
          setUnicodeMeta(meta.value);
        } else {
          // sichtbare, nicht-blockierende Warnung – Kategorien/Suche eingeschränkt
          if (!error) setError('Unicode-Metadaten konnten nicht geladen werden. Kategorien & Suche eingeschränkt.');
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [open, guildId]);

  // Abgeleitete Daten
  const customByServer = useMemo(() => {
    const list = serverEmojis || [];
    return list.length > 0 ? [{ serverName: 'Dieser Server', items: list }] : [];
  }, [serverEmojis]);

  // Vollständige Unicode‑Emojis stammen aus der lokalen Metadatei
  const unicodeList = useMemo(() => (unicodeMeta ? unicodeMeta.map(m => m.char) : []), [unicodeMeta]);

  // Map für schnellen Namen-/Meta-Zugriff ohne O(n) .find pro Render
  const unicodeMap = useMemo(() => {
    const map = new Map<string, UnicodeEmojiMeta>();
    if (unicodeMeta) {
      for (const m of unicodeMeta) map.set(m.char, m);
    }
    return map;
  }, [unicodeMeta]);

  // Normalisierung für Vergleich (insbesondere Flaggen/Text vs. Emoji-Präsentation)
  const normalizeEmoji = useCallback((ch: string) => {
    // Entfernt Variation Selector-16 (FE0F)
    return Array.from(ch).filter((c) => c.charCodeAt(0) !== 0xfe0f).join('');
  }, []);

  // Index für Suche: Unicode (Name+Keywords) + Custom (Name)
  const searchIndex = useMemo(() => {
    const idx: Array<{ key: string; value: string } | { key: string; custom: { name: string; id: string; animated: boolean; url: string } } > = [];
    if (unicodeMeta) {
      for (const m of unicodeMeta) {
        const base = (m.name || '').toLowerCase();
        const kws = (m.keywords || []).map((k) => k.toLowerCase());
        idx.push({ key: [base, ...kws].filter(Boolean).join('|'), value: m.char });
      }
    } else if (unicodeList.length) {
      // Fallback: nur Zeichen selbst indexieren
      for (const ch of unicodeList) idx.push({ key: ch, value: ch });
    }
    for (const ce of serverEmojis || []) {
      idx.push({ key: ce.name.toLowerCase(), custom: ce });
    }
    return idx;
  }, [unicodeMeta, unicodeList, serverEmojis]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null; // kein Filter aktiv
    const out: { unicode: string[]; custom: typeof customByServer[number]['items'] } = { unicode: [], custom: [] };
    for (const entry of searchIndex) {
      if ('value' in entry) {
        if (entry.key.includes(q)) out.unicode.push(entry.value);
      } else {
        if (entry.key.includes(q)) out.custom.push(entry.custom);
      }
    }
    return out;
  }, [search, searchIndex, customByServer]);

  const onPick = (val: string) => {
    onChange(val);
    push(val);
    setOpen(false);
    setSearch('');
  };

  const renderEmojiButton = (key: string, label: string, imgUrl?: string) => (
    <button
      key={key}
      onClick={() => onPick(label)}
      title={label}
      className="flex items-center justify-center rounded-lg hover:bg-[#171b31] focus:bg-[#171b31] outline-none focus:ring-2 focus:ring-astra-purple/40 transition-colors w-11 h-11"
    >
      {imgUrl ? (
        <img src={imgUrl} alt={label} className="w-8 h-8 object-contain" loading="lazy" />
      ) : (
        <span className="text-2xl leading-none will-change-transform">{label}</span>
      )}
    </button>
  );

  const sectionsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const scrollToCat = (k: string) => {
    const el = sectionsRef.current[k];
    if (el && dropdownRef.current) {
      dropdownRef.current.querySelector('.picker-scroll')?.scrollTo({ top: el.offsetTop - 8, behavior: 'smooth' });
    }
  };

  // Aktive Kategorie anhand der Scrollposition bestimmen (flüssige, Discord-ähnliche Navigation)
  useEffect(() => {
    if (!open) return;
    const scroller = dropdownRef.current?.querySelector('.picker-scroll') as HTMLDivElement | null;
    if (!scroller) return;
    const order: CategoryKey[] = ['recent','custom','smileys','people','animals','food','activities','travel','objects','symbols','flags'];

    const onScroll = () => {
      const top = scroller.scrollTop + 12; // kleiner Puffer wegen sticky Header
      let current: CategoryKey | null = null;
      for (const k of order) {
        const el = sectionsRef.current[k as string];
        if (!el) continue;
        if (el.offsetTop <= top) current = k as CategoryKey;
        else break;
      }
      if (current && current !== activeCat) setActiveCat(current);
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    // Initial setzen
    onScroll();
    return () => scroller.removeEventListener('scroll', onScroll as any);
  }, [open, activeCat]);

  const selectedPreview = useMemo(() => {
    if (!value) return null;
    if (value.startsWith(':')) {
      const [, name, id] = value.split(':');
      const ce = (serverEmojis || []).find(e => e.id === id);
      return ce ? { label: `:${name}:`, img: ce.url } : { label: `:${name}:` };
    }
    const meta = unicodeMeta?.find((m) => m.char === value);
    return { label: meta?.name || value };
  }, [value, serverEmojis, unicodeMeta]);

  // UI
  return (
    <div className={cn('relative w-full', className)}>
      <div
        ref={triggerRef}
        onClick={() => !disabled && setOpen(!open)}
        className={cn(
          'flex items-center gap-2 h-10 w-full rounded-xl border bg-[#0d1025] px-3 py-2 text-sm',
          'border-[#252a40] hover:border-[#3a3f5c] transition-colors cursor-pointer',
          open && 'border-astra-purple/50 ring-1 ring-astra-purple/30',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        {value ? (
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {value.startsWith(':') ? (
              (() => {
                const [, , id] = value.split(':');
                const ce = (serverEmojis || []).find(e => e.id === id);
                return ce ? <img src={ce.url} alt={selectedLabel} className="w-6 h-6 object-contain" /> : <span className="text-lg">?</span>;
              })()
            ) : (
              <span className="text-xl leading-none">{value}</span>
            )}
            <span className="truncate text-white">{selectedLabel || placeholder}</span>
          </div>
        ) : (
          <span className="text-[#5c6180] flex-1">{placeholder}</span>
        )}
        <ChevronDown className={cn('w-4 h-4 text-[#5c6180] transition-transform', open && 'rotate-180')} />
      </div>

      {open && createPortal(
        <div
          ref={dropdownRef}
          style={dropdownStyle}
          className="flex bg-[#0d1025] border border-[#252a40] rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100"
        >
          {/* Linke Kategorienleiste */}
          <div className="w-12 border-r border-[#252a40] py-2 flex flex-col gap-2 items-center">
            {Object.entries(CATEGORY_ORDER_MAP).map(([k, v]) => {
              const Icon = v.icon;
              const active = activeCat === (k as CategoryKey);
              return (
                <button
                  key={k}
                  onClick={() => { setActiveCat(k as CategoryKey); scrollToCat(k); }}
                  className={cn('p-2 rounded-md text-[#8a90b4] hover:bg-[#1a1f38] hover:text-white', active && 'bg-[#1a1f38] text-white')}
                  title={v.label}
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
          </div>

          {/* Rechte Content-Fläche */}
          <div className="flex-1 min-w-[320px] max-w-[520px]">
            {/* Suche */}
            <div className="p-2 border-b border-[#252a40]">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5c6180]" />
                <input
                  autoFocus
                  value={search}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (searchRef.current) window.clearTimeout(searchRef.current);
                    searchRef.current = window.setTimeout(() => setSearch(val), 140);
                  }}
                  placeholder="Emoji suchen…"
                  className="w-full bg-[#0a0d1a] border border-[#252a40] rounded-lg py-1.5 pl-9 pr-3 text-sm text-white placeholder-[#5c6180] outline-none focus:border-astra-purple/50"
                />
              </div>
              {error && (
                <div className="mt-2 text-xs text-astra-cyan">{error}</div>
              )}
            </div>

            <div className="picker-scroll overflow-y-auto max-h-[360px] p-2 space-y-3 will-change-scroll">
              {/* Suchergebnisse */}
              {filtered && (
                <div>
                  <div className="sticky top-0 z-10 -mx-2 px-2 py-1 text-xs uppercase tracking-wide text-[#8a90b4] bg-[#0d1025]">Suchergebnisse</div>
                  <div className="grid grid-cols-8 gap-1.5 mt-1">
                    {filtered.custom.map((c) => (
                      <button key={`c-${c.id}`} onClick={() => onPick(`:${c.name}:${c.id}`)} title={`:${c.name}:`} className="w-11 h-11 rounded-lg hover:bg-[#171b31] focus:bg-[#171b31] focus:ring-2 focus:ring-astra-purple/40 flex items-center justify-center">
                        <img src={c.url} alt={c.name} className="w-8 h-8 object-contain" loading="lazy" />
                      </button>
                    ))}
                    {filtered.unicode.map((u, i) => (
                      <button key={`u-${i}-${u}`} onClick={() => onPick(u)} title={unicodeMap.get(u)?.name || u} className="w-11 h-11 rounded-lg hover:bg-[#171b31] focus:bg-[#171b31] focus:ring-2 focus:ring-astra-purple/40 flex items-center justify-center">
                        <span className="text-2xl will-change-transform">{u}</span>
                      </button>
                    ))}
                    {filtered.custom.length === 0 && filtered.unicode.length === 0 && (
                      <div className="col-span-8 py-6 text-center text-[#5c6180] text-sm italic">Keine Treffer</div>
                    )}
                  </div>
                </div>
              )}

              {/* Häufig verwendet */}
              {!filtered && recents.length > 0 && (
                <div ref={(el) => { sectionsRef.current['recent'] = el; }}>
                  <div className="sticky top-0 z-10 -mx-2 px-2 py-1 text-xs uppercase tracking-wide text-[#8a90b4] bg-[#0d1025]">Häufig verwendet</div>
                  <div className="grid grid-cols-8 gap-1.5 mt-1">
                    {recents.map((r, i) => (
                      r.startsWith(':')
                        ? (() => {
                            const [, name, id] = r.split(':');
                            const ce = (serverEmojis || []).find(e => e.id === id);
                            return ce ? (
                              <button key={`cr-${i}-${id}`} onClick={() => onPick(r)} title={`:${name}:`} className="w-11 h-11 rounded-lg hover:bg-[#171b31] focus:bg-[#171b31] focus:ring-2 focus:ring-astra-purple/40 flex items-center justify-center"><img src={ce.url} alt={name} className="w-8 h-8 object-contain" loading="lazy" /></button>
                            ) : null;
                          })()
                        : (
                            <button key={`ur-${i}`} onClick={() => onPick(r)} title={unicodeMap.get(r)?.name || r} className="w-11 h-11 rounded-lg hover:bg-[#171b31] focus:bg-[#171b31] focus:ring-2 focus:ring-astra-purple/40 flex items-center justify-center"><span className="text-2xl will-change-transform">{r}</span></button>
                          )
                    ))}
                  </div>
                </div>
              )}

              {/* Custom Emojis */}
              {!filtered && customByServer.length > 0 && (
                <div ref={(el) => { sectionsRef.current['custom'] = el; }}>
                  <div className="sticky top-0 z-10 -mx-2 px-2 py-1 text-xs uppercase tracking-wide text-[#8a90b4] bg-[#0d1025]">Custom Emojis</div>
                  <div className="grid grid-cols-8 gap-1.5 mt-1">
                    {customByServer[0].items.map((c) => (
                      <button key={`c2-${c.id}`} onClick={() => onPick(`:${c.name}:${c.id}`)} title={`:${c.name}:`} className="w-11 h-11 rounded-lg hover:bg-[#171b31] focus:bg-[#171b31] focus:ring-2 focus:ring-astra-purple/40 flex items-center justify-center">
                        <img src={c.url} alt={c.name} className="w-8 h-8 object-contain" loading="lazy" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Unicode Kategorien */}
              {!filtered && (
                <>
                  {(() => {
                    // Gruppieren per Unicode Metadaten; wenn nicht vorhanden, eine Fallback-Sektion „Alle Emojis“
                    if (!unicodeMeta) {
                      return (
                        <div>
                          <div className="sticky top-0 z-10 -mx-2 px-2 py-1 text-xs uppercase tracking-wide text-[#8a90b4] bg-[#0d1025]">Alle Emojis</div>
                          <div className="grid grid-cols-8 gap-1.5 mt-1">
                            {unicodeList.map((u, i) => (
                              <button key={`u-${i}`} onClick={() => onPick(u)} title={u} className="w-11 h-11 rounded-md hover:bg-[#1a1f38] flex items-center justify-center"><span className="text-2xl">{u}</span></button>
                            ))}
                          </div>
                        </div>
                      );
                    }

                    const groups: Record<string, string[]> = {};
                    // Vollständiger Unicode‑Satz kommt aus den lokalen Metadaten
                    for (const m of unicodeMeta) {
                      const g = m.group || 'symbols';
                      (groups[g] ||= []).push(m.char);
                    }
                    const order: CategoryKey[] = ['smileys','people','animals','food','activities','travel','objects','symbols','flags'];
                    return order.map((g) => (
                      <div key={g} ref={(el) => { sectionsRef.current[g] = el; }}>
                        <div className="sticky top-0 z-10 -mx-2 px-2 py-1 text-xs uppercase tracking-wide text-[#8a90b4] bg-[#0d1025]">{CATEGORY_ORDER_MAP[g].label}</div>
                        <div className="grid grid-cols-8 gap-1.5 mt-1">
                          {(() => {
                            const list = groups[g] || [];
                            // Flags: Dedup via Normalisierung (ohne FE0F) und Priorisierung der Emoji-Präsentation
                            let renderList = list;
                            if (g === 'flags') {
                              const seen = new Map<string, string>();
                              for (const ch of list) {
                                const norm = normalizeEmoji(ch);
                                if (!seen.has(norm)) seen.set(norm, ch);
                              }
                              renderList = Array.from(seen.values());
                            }
                            // Einfache Windowing-Heuristik: pro Sektion max. erste 256 sofort rendern, Rest lazy nach Idle
                            const immediate = renderList.slice(0, 256);
                            const tail = renderList.slice(256);
                            return (
                              <>
                                {immediate.map((u, i) => (
                                  <button key={`${g}-${i}`} onClick={() => onPick(u)} title={unicodeMap.get(u)?.name || u} className="w-11 h-11 rounded-lg hover:bg-[#171b31] focus:bg-[#171b31] focus:ring-2 focus:ring-astra-purple/40 flex items-center justify-center"><span className="text-2xl will-change-transform">{u}</span></button>
                                ))}
                                {tail.length > 0 && tail.map((u, i) => (
                                  <LazyEmoji key={`${g}-lazy-${i}`} title={unicodeMap.get(u)?.name || u} onPick={() => onPick(u)}>
                                    {u}
                                  </LazyEmoji>
                                ))}
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    ));
                  })()}
                </>
              )}
            </div>

            {/* Preview */}
            <div className="border-t border-[#252a40] p-2 text-xs text-[#8a90b4] flex items-center gap-2 min-h-[40px]">
              {selectedPreview ? (
                <>
                  {selectedPreview.img ? (
                    <img src={selectedPreview.img} alt={selectedLabel} className="w-5 h-5 object-contain" />
                  ) : (
                    value && !value.startsWith(':') && <span className="text-xl">{value}</span>
                  )}
                  <span className="truncate">{selectedLabel}</span>
                </>
              ) : (
                <span className="truncate">Emoji auswählen…</span>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default EmojiPicker;

// Lazy-Emoji Button: rendert erst im Idle-Callback, um Ruckler zu reduzieren
const LazyEmoji: React.FC<{ title: string; onPick: () => void; children: React.ReactNode }> = ({ title, onPick, children }) => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let id: number | null = null;
    const schedule = (cb: () => void) => {
      const w: any = window as any;
      if (typeof w.requestIdleCallback === 'function') {
        id = w.requestIdleCallback(cb, { timeout: 300 });
      } else {
        id = w.setTimeout(cb, 0);
      }
    };
    schedule(() => setReady(true));
    return () => {
      if (id != null) {
        const w: any = window as any;
        if (typeof w.cancelIdleCallback === 'function') {
          w.cancelIdleCallback(id);
        } else {
          w.clearTimeout(id);
        }
      }
    };
  }, []);
  if (!ready) return <span className="w-9 h-9 rounded-lg bg-[#0f1328]/60 animate-pulse block" title={title} />;
  return (
    <button onClick={onPick} title={title} className="p-2 rounded-lg hover:bg-[#171b31] focus:bg-[#171b31] focus:ring-2 focus:ring-astra-purple/40">
      <span className="text-xl will-change-transform">{children}</span>
    </button>
  );
};
