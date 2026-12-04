import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Search, ChevronDown, Clock, Laugh, Users, PawPrint, Utensils,
  Trophy, Navigation, Package, Asterisk, Flag, Hash, X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { serversApi, type ServerEmoji } from '@/services/servers-api';
import { serverApi } from '@/services/server-api';

type PickerValue = string;

export interface EmojiPickerProps {
  guildId: string;
  value: PickerValue;
  onChange: (val: PickerValue) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

interface UnicodeEmojiMeta {
  char: string;
  name: string;
  keywords?: string[];
  group: keyof typeof CATEGORY_ORDER_MAP;
  subgroup?: string;
}

const CATEGORY_ORDER_MAP = {
  recent: { icon: Clock, label: 'Zuletzt verwendet' },
  custom: { icon: Hash, label: 'Server-Emojis' },
  smileys: { icon: Laugh, label: 'Smileys & Emotionen' },
  people: { icon: Users, label: 'Menschen & Körper' },
  animals: { icon: PawPrint, label: 'Tiere & Natur' },
  food: { icon: Utensils, label: 'Essen & Trinken' },
  activities: { icon: Trophy, label: 'Aktivitäten' },
  travel: { icon: Navigation, label: 'Reisen & Orte' },
  objects: { icon: Package, label: 'Objekte' },
  symbols: { icon: Asterisk, label: 'Symbole' },
  flags: { icon: Flag, label: 'Flaggen' },
} as const;

type CategoryKey = keyof typeof CATEGORY_ORDER_MAP;
const RECENTS_KEY = 'astra.emoji.recents';
const CATEGORY_ORDER: CategoryKey[] = [
  'recent', 'custom', 'smileys', 'people', 'animals', 'food',
  'activities', 'travel', 'objects', 'symbols', 'flags',
];

function useRecents() {
  const [recents, setRecents] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(RECENTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, 30) : [];
    } catch {
      return [];
    }
  });

  const push = useCallback((value: string) => {
    setRecents((current) => {
      const next = [value, ...current.filter((item) => item !== value)].slice(0, 30);
      try {
        window.localStorage.setItem(RECENTS_KEY, JSON.stringify(next));
      } catch {
        // Recent emojis are a convenience; storage can be unavailable.
      }
      return next;
    });
  }, []);

  return { recents, push };
}

async function loadUnicodeMeta(): Promise<UnicodeEmojiMeta[] | null> {
  try {
    const response = await fetch('/unicode-emoji-meta.json');
    if (!response.ok) return null;
    const data: unknown = await response.json();
    return Array.isArray(data) ? (data as UnicodeEmojiMeta[]) : null;
  } catch {
    return null;
  }
}

export const EmojiPicker: React.FC<EmojiPickerProps> = ({
                                                          guildId,
                                                          value,
                                                          onChange,
                                                          placeholder = 'Emoji auswählen',
                                                          disabled = false,
                                                          className,
                                                        }) => {
  const [open, setOpen] = useState(false);
  const [serverEmojis, setServerEmojis] = useState<ServerEmoji[]>([]);
  const [unicodeMeta, setUnicodeMeta] = useState<UnicodeEmojiMeta[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState<CategoryKey>('recent');
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const [serverIcon, setServerIcon] = useState<string | null>(null);
  const [serverName, setServerName] = useState<string>('');
  const scrollingByClickRef = useRef(false);
  const [randomEmoji, setRandomEmoji] = useState<string>('👏');

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const sectionsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const { recents, push } = useRecents();

  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches;

  const unicodeMap = useMemo(() => {
    // Normalisierung: Flaggen sicher als echte Emoji-Regionalsymbol-Sequenzen ausgeben
    const toFlagEmoji = (code: string) => {
      // Wandelt z. B. "DE" in 🇩🇪 um
      if (!/^[A-Za-z]{2}$/.test(code)) return code;
      const upper = code.toUpperCase();
      const base = 0x1f1e6; // Regional Indicator Symbol Letter A
      const chars = Array.from(upper).map((c) => String.fromCodePoint(base + (c.charCodeAt(0) - 65)));
      return chars.join('');
    };

    const normalizeChar = (item: UnicodeEmojiMeta) => {
      if (item.group === 'flags') {
        // Falls Datensatz nur Ländercodes liefert, umwandeln
        if (/^[A-Za-z]{2}$/.test(item.char)) return toFlagEmoji(item.char);
      }
      return item.char;
    };

    const map = new Map<string, UnicodeEmojiMeta>();
    unicodeMeta?.forEach((item) => {
      const norm = normalizeChar(item);
      map.set(norm, { ...item, char: norm });
    });
    return map;
  }, [unicodeMeta]);

  const selectedLabel = useMemo(() => {
    if (!value) return '';
    if (value.startsWith(':')) return `:${value.split(':')[1] || 'emoji'}:`;
    return unicodeMap.get(value)?.name || value;
  }, [value, unicodeMap]);

  // Random‑Emoji für den Clap‑Button bestimmen (Unicode only)
  useEffect(() => {
    if (!open) return;
    const pool = (unicodeMeta ?? []).map((u) => u.char);
    if (pool.length === 0) return;
    const pick = () => setRandomEmoji(pool[Math.floor(Math.random() * pool.length)]);
    pick();
    const id = setInterval(pick, 5000);
    return () => clearInterval(id);
  }, [open, unicodeMeta]);

  const selectedCustomEmoji = useMemo(() => {
    if (!value.startsWith(':')) return undefined;
    const [, , id] = value.split(':');
    return serverEmojis.find((emoji) => emoji.id === id);
  }, [value, serverEmojis]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger || typeof window === 'undefined') return;

    const rect = trigger.getBoundingClientRect();
    const mobile = window.matchMedia('(max-width: 639px)').matches;
    const viewportPadding = 8;

    if (mobile) {
      // Mobile: als Bottom-Sheet darstellen und dynamisch oberhalb der Tastatur positionieren
      const vv = window.visualViewport;
      const viewportHeight = vv?.height ?? window.innerHeight;
      const keyboardInset = vv ? Math.max(0, (window.innerHeight - (vv.height + vv.offsetTop))) : 0;
      const safeBottom = viewportPadding + keyboardInset; // Abstand über Tastatur

      setDropdownStyle({
        position: 'fixed',
        left: viewportPadding,
        right: viewportPadding,
        bottom: safeBottom,
        width: 'auto',
        height: `min(68dvh, ${Math.max(240, viewportHeight - 24)}px)`,
        maxHeight: `min(68dvh, ${Math.max(240, viewportHeight - 24)}px)`,
        zIndex: 50000,
        transform: 'translateZ(0)',
        pointerEvents: 'auto',
        userSelect: 'none',
      });
      return;
    }

    const width = Math.min(420, window.innerWidth - viewportPadding * 2);
    const left = Math.min(
        Math.max(viewportPadding, rect.left),
        window.innerWidth - width - viewportPadding,
    );
    const availableBelow = window.innerHeight - rect.bottom - 12;
    const availableAbove = rect.top - 12;
    const openAbove = availableBelow < 360 && availableAbove > availableBelow;
    const maxHeight = Math.max(240, Math.min(500, openAbove ? availableAbove : availableBelow));

    setDropdownStyle({
      position: 'fixed',
      left,
      width,
      maxHeight,
      zIndex: 50000,
      ...(openAbove
          ? { bottom: window.innerHeight - rect.top + 8 }
          : { top: rect.bottom + 8 }),
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (dropdownRef.current?.contains(target)) return;
      if (triggerRef.current?.contains(target)) return;
      setOpen(false);
    };

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    const vv = window.visualViewport;
    vv?.addEventListener('resize', updatePosition);
    vv?.addEventListener('scroll', updatePosition);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      vv?.removeEventListener('resize', updatePosition);
      vv?.removeEventListener('scroll', updatePosition);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    let active = true;

    const load = async () => {
      setLoading(true);
      setError(null);
      const [serverResult, metaResult, detailsResult] = await Promise.allSettled([
        serversApi.getServerEmojis(guildId),
        loadUnicodeMeta(),
        serverApi.getServer(guildId),
      ]);

      if (!active) return;

      if (serverResult.status === 'fulfilled') {
        setServerEmojis(serverResult.value.server_emojis || []);
      } else {
        setError('Server-Emojis konnten nicht geladen werden.');
      }

      if (metaResult.status === 'fulfilled') {
        setUnicodeMeta(metaResult.value);
      } else {
        setUnicodeMeta(null);
      }

      if (detailsResult.status === 'fulfilled') {
        const icon = detailsResult.value?.server?.icon ?? null;
        const name = detailsResult.value?.server?.name ?? '';
        setServerName(name);
        if (icon) {
          const animated = icon.startsWith('a_');
          const ext = animated ? 'gif' : 'png';
          const url = `https://cdn.discordapp.com/icons/${guildId}/${icon}.${ext}?size=64`;
          setServerIcon(url);
        } else {
          setServerIcon(null);
        }
      }

      setLoading(false);
    };

    load().catch(() => {
      if (!active) return;
      setError('Emojis konnten nicht geladen werden.');
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [open, guildId]);

  const customById = useMemo(
      () => new Map(serverEmojis.map((emoji) => [emoji.id, emoji])),
      [serverEmojis],
  );

  const unicodeGroups = useMemo(() => {
    const groups: Record<string, string[]> = {};
    unicodeMeta?.forEach((emoji) => {
      const group = emoji.group || 'symbols';
      const norm = unicodeMap.get(emoji.char)?.char || emoji.char;
      (groups[group] ||= []).push(norm);
    });
    return groups;
  }, [unicodeMeta, unicodeMap]);

  const searchResults = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return null;

    const unicode: string[] = [];
    const custom: ServerEmoji[] = [];

    unicodeMeta?.forEach((emoji) => {
      const haystack = [emoji.name, ...(emoji.keywords || [])].join(' ').toLocaleLowerCase();
      const norm = unicodeMap.get(emoji.char)?.char || emoji.char;
      if (haystack.includes(query) || norm.includes(query)) unicode.push(norm);
    });

    serverEmojis.forEach((emoji) => {
      if (emoji.name.toLocaleLowerCase().includes(query)) custom.push(emoji);
    });

    return { unicode, custom };
  }, [search, unicodeMeta, serverEmojis]);

  const onPick = useCallback((selected: string) => {
    onChange(selected);
    push(selected);
    setOpen(false);
    setSearch('');
  }, [onChange, push]);

  const scrollToCategory = (category: CategoryKey) => {
    const element = sectionsRef.current[category];
    const scroller = dropdownRef.current?.querySelector('.emoji-picker-scroll');
    if (!element || !scroller) return;
    // Exaktes Ausrichten: bis direkt VOR den Section-Header scrollen, damit darunter sofort das Grid beginnt.
    // Wir nutzen getBoundingClientRect relativ zum Scroller statt offsetTop (robuster bei Sticky-Headern).
    const scrollerEl = scroller as HTMLDivElement;
    const sectionTopInDocument = element.getBoundingClientRect().top + window.scrollY;
    const scrollerTopInDocument = scrollerEl.getBoundingClientRect().top + window.scrollY;
    const relativeTop = sectionTopInDocument - scrollerTopInDocument; // Oberkante der Section relativ zum Scroller
    // Ziehe die Header-Höhe wieder ab, so dass nach dem Scrollen der Grid-Anfang direkt sichtbar ist.
    const stickyHeader = element.querySelector('.emoji-section-header') as HTMLElement | null;
    const stickyHeight = stickyHeader ? stickyHeader.offsetHeight : 0;
    const target = relativeTop + stickyHeight + scrollerEl.scrollTop;
    scrollingByClickRef.current = true;
    scrollerEl.scrollTo({ top: target, behavior: 'smooth' });
    setActiveCat(category);
  };

  useEffect(() => {
    if (!open) return;
    const scroller = dropdownRef.current?.querySelector('.emoji-picker-scroll') as HTMLDivElement | null;
    if (!scroller) return;

    // IntersectionObserver für flüssige Kategorie-Erkennung beim Scrollen
    const observer = new IntersectionObserver((entries) => {
      if (scrollingByClickRef.current) return; // während programmgesteuertem Scroll nicht aktualisieren
      // Wähle die Section mit dem kleinsten positiven top bzw. die zuletzt negative
      const visible = entries
        .map((e) => ({
          key: Object.entries(sectionsRef.current).find(([, el]) => el === e.target)?.[0] as CategoryKey,
          top: (e.target as HTMLElement).getBoundingClientRect().top,
        }))
        .filter((v) => v.key) as { key: CategoryKey; top: number }[];

      if (visible.length === 0) return;
      const rootTop = (dropdownRef.current?.querySelector('.emoji-picker-scroll') as HTMLDivElement | null)?.getBoundingClientRect().top ?? 0;
      const above = visible.filter((v) => v.top <= rootTop + 8);
      const below = visible.filter((v) => v.top > rootTop + 8);
      const candidate = below.sort((a, b) => a.top - b.top)[0] ?? above.sort((a, b) => b.top - a.top)[0];
      if (candidate && candidate.key !== activeCat) setActiveCat(candidate.key);
    }, {
      root: scroller,
      rootMargin: '0px 0px -70% 0px',
      threshold: [0, 0.05, 0.2],
    });

    CATEGORY_ORDER.forEach((category) => {
      const el = sectionsRef.current[category];
      if (el) observer.observe(el);
    });

    let scrollEndTimer: number | null = null;
    const onScroll = () => {
      if (scrollingByClickRef.current) {
        if (scrollEndTimer) window.clearTimeout(scrollEndTimer);
        scrollEndTimer = window.setTimeout(() => { scrollingByClickRef.current = false; }, 120);
      }
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      scroller.removeEventListener('scroll', onScroll);
    };
  }, [open, activeCat]);

  const renderEmojiButton = (
      key: string,
      emojiValue: string,
      label: string,
      imageUrl?: string,
  ) => (
      <button
          key={key}
          type="button"
          onClick={() => onPick(emojiValue)}
          title={label}
          aria-label={label}
          className="group flex h-9 w-9 items-center justify-center rounded-lg text-[#e9ebf7] transition-colors hover:bg-[#292d4b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff]/60"
      >
        {imageUrl ? (
            <img src={imageUrl} alt="" loading="lazy" className="h-6 w-6 object-contain transition-transform group-hover:scale-110" />
        ) : (
            <span
              className="text-[22px] leading-none"
              style={{ fontFamily: "'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji','EmojiOne Color','Twemoji Mozilla',sans-serif" }}
            >
              {emojiValue}
            </span>
        )}
      </button>
  );

  const renderEmojiSection = (
      category: CategoryKey,
      title: string,
      children: React.ReactNode,
  ) => (
      <section
          key={category}
          ref={(element) => { // @ts-ignore
            sectionsRef.current[category] = element; }}
          className="scroll-mt-2 relative"
      >
        <div className="emoji-section-header sticky top-0 z-20 mb-1 bg-[#101326]/95 px-1 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#858baa] backdrop-blur shadow-[0_1px_0_rgba(255,255,255,0.03)_inset,0_6px_12px_-10px_rgba(0,0,0,0.6)]">
          {title}
        </div>
        <div className="grid grid-cols-6 gap-0.5 min-[420px]:grid-cols-7">
          {children}
        </div>
      </section>
  );

  const hasSelection = Boolean(value);

  return (
      <div className={cn('relative w-full min-w-0', className)}>
        <button
            ref={triggerRef}
            type="button"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => {
              if (!disabled) {
                setOpen((current) => !current);
                setSearch('');
              }
            }}
            className={cn(
                'flex h-9 w-full min-w-0 items-center gap-2 rounded-lg border px-2.5 text-left text-xs transition-all',
                'border-[#303653] bg-[#0d1020] text-[#e9ebf7] hover:border-[#5550a8]/80 hover:bg-[#11162a]',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7de3ff]/30',
                open && 'border-[#625de0] ring-2 ring-[#4b46c8]/20',
                disabled && 'cursor-not-allowed opacity-50',
            )}
        >
          {hasSelection ? (
              <>
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/[0.04]">
              {selectedCustomEmoji ? (
                  <img src={selectedCustomEmoji.url} alt="" className="h-5 w-5 object-contain" />
              ) : (
                  <span className="text-lg leading-none">{value}</span>
              )}
            </span>
                <span className="min-w-0 flex-1 truncate">{selectedLabel}</span>
              </>
          ) : (
              <span className="min-w-0 flex-1 truncate text-[#737b9c]">{placeholder}</span>
          )}
          <ChevronDown className={cn('h-3.5 w-3.5 shrink-0 text-[#7f86a6] transition-transform', open && 'rotate-180')} />
        </button>

        {open && typeof document !== 'undefined' && createPortal(
            <>
              <button
                  type="button"
                  aria-label="Emoji-Auswahl schließen"
                  onClick={() => setOpen(false)}
                  className="fixed inset-0 z-[49999] bg-black/45 sm:hidden"
              />
              <div
                  ref={dropdownRef}
                  role="dialog"
                  aria-label="Emoji auswählen"
                  style={dropdownStyle}
                  className="fixed z-[50000] flex min-h-0 flex-col overflow-hidden rounded-2xl border border-[#2c3350] bg-[#0e1224] shadow-[0_24px_80px_rgba(0,0,0,0.6),0_2px_0_rgba(255,255,255,0.02)_inset] animate-in fade-in zoom-in-[0.98] duration-150"
              >
                <div className="flex shrink-0 items-center gap-2 border-b border-[#252b46] p-2.5">
                  <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7d86aa]" />
                    <input
                        autoFocus={!isMobile}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Emojis suchen…"
                        aria-label="Emojis suchen"
                        className="h-10 w-full rounded-xl border border-[#2b3352] bg-[#0a0f21] pl-10 pr-3 text-[13px] text-white outline-none placeholder:text-[#7b84a6] focus:border-[#6a65ff]/70 focus:ring-2 focus:ring-[#6a65ff]/20"
                    />
                  </div>
                  {/* Random Emoji / Clap Button */}
                  <button
                      type="button"
                      onClick={() => onPick(randomEmoji)}
                      title="Zufälliges Emoji wählen"
                      aria-label="Zufälliges Emoji wählen"
                      className="hidden sm:flex h-10 items-center justify-center rounded-full border border-[#2b3352] bg-[#101735] px-3 text-base shadow-[0_0_0_1px_rgba(255,255,255,0.02)_inset] hover:border-[#6a65ff]/50 hover:bg-[#111a3a] transition"
                  >
                    <span className="leading-none" style={{ fontFamily: "'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji','EmojiOne Color','Twemoji Mozilla',sans-serif" }}>{randomEmoji}</span>
                  </button>
                  <button
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label="Schließen"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#858baa] transition hover:bg-white/[0.06] hover:text-white sm:hidden"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <span className="hidden shrink-0 text-[10px] text-[#626987] sm:block">ESC</span>
                </div>

                {error && (
                    <div className="shrink-0 border-b border-amber-500/15 bg-amber-500/[0.06] px-3 py-2 text-[10px] text-amber-300">
                      {error}
                    </div>
                )}

                <div className="flex min-h-0 flex-1">
                  <nav aria-label="Emoji-Kategorien" className="flex w-10 shrink-0 flex-col items-center gap-1 overflow-y-auto border-r border-[#252b46] py-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    {CATEGORY_ORDER.map((category) => {
                      const Icon = CATEGORY_ORDER_MAP[category].icon;
                      const active = activeCat === category;
                      return (
                          <button
                              key={category}
                              type="button"
                              onClick={() => scrollToCategory(category)}
                              title={CATEGORY_ORDER_MAP[category].label}
                              aria-label={CATEGORY_ORDER_MAP[category].label}
                              aria-current={active ? 'true' : undefined}
                              className={cn(
                                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#8a92b6] transition-all duration-150 hover:text-white hover:scale-[1.04]',
                                  active
                                      ? 'bg-[#5b56ff]/25 text-[#d0ccff] ring-1 ring-[#6a65ff]/40 shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset,0_6px_18px_-8px_rgba(90,85,255,0.6)]'
                                      : 'bg-transparent',
                              )}
                          >
                            <Icon className="h-4 w-4" />
                          </button>
                      );
                    })}
                  </nav>

                  <div className="emoji-picker-scroll min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain p-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    {serverIcon && (
                      <div className="mb-2 flex items-center gap-2 px-1">
                        <button
                          type="button"
                          onClick={() => { setActiveCat('custom'); scrollingByClickRef.current = true; scrollToCategory('custom'); }}
                          className="flex items-center gap-2 rounded-full border border-[#2b3352] bg-[#0d1226] px-3 py-1.5 text-[11px] text-[#aab1cc] hover:border-[#6a65ff]/50 hover:text-white transition"
                          title="Server-Emojis anzeigen"
                          aria-label="Server-Emojis anzeigen"
                        >
                          <img src={serverIcon} alt="" className="h-5 w-5 rounded-full" />
                          <span className="whitespace-nowrap">{serverName || 'Server'}</span>
                        </button>
                      </div>
                    )}
                    {loading && serverEmojis.length === 0 && !unicodeMeta ? (
                        <div className="flex h-28 items-center justify-center text-xs text-[#858baa]">
                          Emojis werden geladen…
                        </div>
                    ) : searchResults ? (
                        <section>
                          <div className="mb-1 px-1 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#858baa]">
                            Suchergebnisse
                          </div>
                          {searchResults.custom.length === 0 && searchResults.unicode.length === 0 ? (
                              <div className="py-10 text-center text-xs text-[#737b9c]">Keine Emojis gefunden.</div>
                          ) : (
                              <div className="grid grid-cols-6 gap-0.5 min-[420px]:grid-cols-7">
                                {searchResults.custom.map((emoji) =>
                                    renderEmojiButton(
                                        `search-custom-${emoji.id}`,
                                        `:${emoji.name}:${emoji.id}`,
                                        `:${emoji.name}:`,
                                        emoji.url,
                                    ),
                                )}
                                {searchResults.unicode.map((emoji, index) =>
                                    renderEmojiButton(
                                        `search-unicode-${index}-${emoji}`,
                                        emoji,
                                        unicodeMap.get(emoji)?.name || emoji,
                                    ),
                                )}
                              </div>
                          )}
                        </section>
                    ) : (
                        <div className="space-y-3">
                          {recents.length > 0 && renderEmojiSection(
                              'recent',
                              CATEGORY_ORDER_MAP.recent.label,
                              recents.map((recent, index) => {
                                if (recent.startsWith(':')) {
                                  const [, name, id] = recent.split(':');
                                  const emoji = customById.get(id);
                                  return emoji
                                      ? renderEmojiButton(`recent-custom-${id}`, recent, `:${name}:`, emoji.url)
                                      : null;
                                }
                                return renderEmojiButton(
                                    `recent-unicode-${index}-${recent}`,
                                    recent,
                                    unicodeMap.get(recent)?.name || recent,
                                );
                              }),
                          )}

                          {serverEmojis.length > 0 && renderEmojiSection(
                              'custom',
                              CATEGORY_ORDER_MAP.custom.label,
                              serverEmojis.map((emoji) =>
                                  renderEmojiButton(
                                      `custom-${emoji.id}`,
                                      `:${emoji.name}:${emoji.id}`,
                                      `:${emoji.name}:`,
                                      emoji.url,
                                  ),
                              ),
                          )}

                          {unicodeMeta ? (
                              (['smileys', 'people', 'animals', 'food', 'activities', 'travel', 'objects', 'symbols', 'flags'] as CategoryKey[])
                                  .map((category) => {
                                    let emojis = unicodeGroups[category] || [];
                                    if (category === 'flags') {
                                      const unique = new Map<string, string>();
                                      emojis.forEach((emoji) => {
                                        const normalized = Array.from(emoji)
                                            .filter((character) => character.charCodeAt(0) !== 0xfe0f)
                                            .join('');
                                        if (!unique.has(normalized)) unique.set(normalized, emoji);
                                      });
                                      emojis = Array.from(unique.values());
                                    }
                                    return renderEmojiSection(
                                        category,
                                        CATEGORY_ORDER_MAP[category].label,
                                        emojis.map((emoji, index) =>
                                            renderEmojiButton(
                                                `${category}-${index}-${emoji}`,
                                                emoji,
                                                unicodeMap.get(emoji)?.name || emoji,
                                            ),
                                        ),
                                    );
                                  })
                          ) : (
                              <div className="py-8 text-center text-xs text-[#737b9c]">
                                Unicode-Emoji-Metadaten sind nicht verfügbar.
                              </div>
                          )}
                        </div>
                    )}
                  </div>
                </div>

                <div className="flex min-h-10 shrink-0 items-center gap-2 border-t border-[#292f49] bg-[#0c1020] px-3 py-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/[0.04]">
                {selectedCustomEmoji ? (
                    <img src={selectedCustomEmoji.url} alt="" className="h-5 w-5 object-contain" />
                ) : value ? (
                    <span className="text-lg leading-none">{value}</span>
                ) : (
                    <Laugh className="h-3.5 w-3.5 text-[#69718f]" />
                )}
              </span>
                  <span className="min-w-0 flex-1 truncate text-[11px] text-[#9ba2bd]">
                {selectedLabel || 'Wähle ein Emoji aus'}
              </span>
                  {value && (
                      <button
                          type="button"
                          onClick={() => onPick('')}
                          className="shrink-0 rounded-md px-2 py-1 text-[10px] font-medium text-[#8d94b1] transition hover:bg-white/[0.06] hover:text-white"
                      >
                        Entfernen
                      </button>
                  )}
                </div>
              </div>
            </>,
            document.body,
        )}
      </div>
  );
};

export default EmojiPicker;
