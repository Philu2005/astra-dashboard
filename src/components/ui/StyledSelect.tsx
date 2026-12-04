import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  description?: string;
  type?: 'option' | 'group';
}

export interface StyledSelectProps {
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  label?: React.ReactNode;
  hint?: string;
  error?: string;
  searchable?: boolean;
  externalSearch?: string;
  renderTrigger?: (props: {
    open: boolean;
    selected: SelectOption | null;
    disabled?: boolean;
    placeholder: string;
    onClick: () => void;
    ref: React.Ref<HTMLDivElement>;
    onKeyDown: (e: React.KeyboardEvent) => void;
  }) => React.ReactNode;
  keepOpenOnSelect?: boolean;
  selectedValues?: string[];
}

const MOBILE_BREAKPOINT = 640;
const DESKTOP_MAX_HEIGHT = 340;

function filterGroupedOptions(options: SelectOption[], query: string): SelectOption[] {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return options;

  const result: SelectOption[] = [];
  let pendingGroup: SelectOption | null = null;
  let matchingChildren: SelectOption[] = [];

  const flushGroup = () => {
    if (pendingGroup && matchingChildren.length > 0) result.push(pendingGroup);
    result.push(...matchingChildren);
    pendingGroup = null;
    matchingChildren = [];
  };

  for (const option of options) {
    if (option.type === 'group') {
      flushGroup();
      pendingGroup = option;
      continue;
    }

    const matches =
        option.label.toLocaleLowerCase().includes(normalized) ||
        Boolean(option.description?.toLocaleLowerCase().includes(normalized));

    if (matches) {
      if (pendingGroup) matchingChildren.push(option);
      else result.push(option);
    }
  }

  flushGroup();
  return result;
}

export const StyledSelect: React.FC<StyledSelectProps> = ({
                                                            value,
                                                            defaultValue = null,
                                                            onChange,
                                                            options,
                                                            placeholder = 'Auswählen…',
                                                            className,
                                                            disabled = false,
                                                            label,
                                                            hint,
                                                            error,
                                                            searchable,
                                                            externalSearch,
                                                            renderTrigger,
                                                            keepOpenOnSelect = false,
                                                            selectedValues,
                                                          }) => {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string | null>(defaultValue);
  const currentValue = isControlled ? value ?? null : internalValue;

  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const [isMobile, setIsMobile] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const search = externalSearch !== undefined ? externalSearch : searchValue;
  const setSearch = useCallback(
      (next: string) => {
        if (externalSearch === undefined) setSearchValue(next);
      },
      [externalSearch],
  );

  const selected = useMemo(
      () => options.find((option) => option.type !== 'group' && option.value === currentValue) ?? null,
      [options, currentValue],
  );

  const checkedValues = useMemo(() => {
    if (selectedValues) return new Set(selectedValues);
    return new Set(currentValue ? [currentValue] : []);
  }, [selectedValues, currentValue]);

  const filteredOptions = useMemo(
      () => filterGroupedOptions(options, search),
      [options, search],
  );

  const selectableOptions = useMemo(
      () => filteredOptions.filter((option) => option.type !== 'group' && !option.disabled),
      [filteredOptions],
  );

  const showSearch = searchable ?? options.filter((option) => option.type !== 'group').length > 7;

  const closeDropdown = useCallback((restoreFocus = false) => {
    setOpen(false);
    setSearch('');
    setActiveIndex(-1);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        (triggerRef.current || buttonRef.current)?.focus();
      });
    }
  }, [setSearch]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current || buttonRef.current;
    if (!trigger) return;

    const mobile = window.innerWidth <= MOBILE_BREAKPOINT;
    setIsMobile(mobile);

    if (mobile) {
      setDropdownStyle({
        position: 'fixed',
        left: 10,
        right: 10,
        bottom: 10,
        width: 'auto',
        maxHeight: 'min(72dvh, 560px)',
        zIndex: 10001,
      });
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const viewportPadding = 12;
    const availableWidth = window.innerWidth - viewportPadding * 2;
    const width = Math.min(Math.max(rect.width, 240), Math.min(420, availableWidth));
    const left = Math.min(
        Math.max(viewportPadding, rect.left),
        window.innerWidth - width - viewportPadding,
    );
    const spaceBelow = window.innerHeight - rect.bottom - 8;
    const spaceAbove = rect.top - 8;
    const openAbove = spaceBelow < Math.min(DESKTOP_MAX_HEIGHT, 220) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(140, Math.min(DESKTOP_MAX_HEIGHT, openAbove ? spaceAbove : spaceBelow));

    setDropdownStyle({
      position: 'fixed',
      left,
      width,
      zIndex: 10001,
      ...(openAbove
          ? { bottom: window.innerHeight - rect.top + 6 }
          : { top: rect.bottom + 6 }),
      maxHeight,
    });
  }, []);

  useEffect(() => {
    if (!open) return;

    updatePosition();
    const handleViewportChange = () => updatePosition();
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    const observer = triggerRef.current
        ? new ResizeObserver(handleViewportChange)
        : null;
    if (triggerRef.current && observer) observer.observe(triggerRef.current);

    return () => {
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
      observer?.disconnect();
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open || !showSearch) return;
    const frame = requestAnimationFrame(() => {
      searchRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [open, showSearch]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target)) return;
      if (dropdownRef.current?.contains(target)) return;
      closeDropdown();
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDropdown(true);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, closeDropdown]);

  const toggleOpen = useCallback(() => {
    if (disabled) return;
    setOpen((current) => {
      if (current) {
        setSearch('');
        return false;
      }
      setActiveIndex(-1);
      return true;
    });
  }, [disabled, setSearch]);

  const commit = useCallback(
      (nextValue: string) => {
        if (!isControlled) setInternalValue(nextValue);
        onChange?.(nextValue);

        if (!keepOpenOnSelect) {
          closeDropdown(true);
        }
      },
      [isControlled, onChange, keepOpenOnSelect, closeDropdown],
  );

  const handleKeyDown = useCallback(
      (event: React.KeyboardEvent) => {
        if (!open) {
          if (['ArrowDown', 'Enter', ' '].includes(event.key)) {
            event.preventDefault();
            setOpen(true);
            const selectedIndex = filteredOptions.findIndex(
                (option) => option.type !== 'group' && option.value === currentValue,
            );
            setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
          }
          return;
        }

        if (event.key === 'Escape') {
          event.preventDefault();
          closeDropdown(true);
          return;
        }

        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          const direction = event.key === 'ArrowDown' ? 1 : -1;
          setActiveIndex((current) => {
            let index = current;
            for (let count = 0; count < filteredOptions.length; count += 1) {
              index = (index + direction + filteredOptions.length) % filteredOptions.length;
              const candidate = filteredOptions[index];
              if (candidate?.type !== 'group' && !candidate?.disabled) return index;
            }
            return current;
          });
        }

        if (event.key === 'Enter') {
          const option = filteredOptions[activeIndex];
          if (option && option.type !== 'group' && !option.disabled) {
            event.preventDefault();
            commit(option.value);
          }
        }
      },
      [open, filteredOptions, currentValue, activeIndex, closeDropdown, commit],
  );

  useEffect(() => {
    if (activeIndex < 0) return;
    const activeOption = dropdownRef.current?.querySelector<HTMLElement>(
        `[data-option-index="${activeIndex}"]`,
    );
    activeOption?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const dropdown = open
      ? createPortal(
          <>
            {isMobile && (
                <button
                    type="button"
                    aria-label="Auswahl schließen"
                    className="fixed inset-0 z-[10000] bg-black/65 backdrop-blur-[2px]"
                    onClick={() => closeDropdown()}
                />
            )}
            <div
                ref={dropdownRef}
                role="listbox"
                aria-label={typeof label === 'string' ? label : 'Optionen'}
                style={dropdownStyle}
                className={cn(
                    'box-border flex min-w-0 flex-col overflow-hidden border border-[#303653] bg-[#111528] text-white',
                    'shadow-[0_18px_55px_-18px_rgba(0,0,0,0.8),0_0_0_1px_rgba(75,70,200,0.08)]',
                    isMobile
                        ? 'rounded-2xl animate-in slide-in-from-bottom-3 fade-in-0 duration-200'
                        : 'rounded-xl animate-in fade-in-0 slide-in-from-top-1 duration-150',
                )}
                onKeyDown={handleKeyDown}
            >
              {isMobile && (
                  <div className="flex shrink-0 items-center justify-between border-b border-[#292f49] px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#f2f3ff]">
                        {typeof label === 'string' ? label : 'Auswählen'}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#858baa]">
                        {selectableOptions.length} Optionen
                      </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => closeDropdown()}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#343a59] bg-[#191e34] text-[#aeb5d0] transition hover:text-white"
                        aria-label="Schließen"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
              )}

              {showSearch && (
                  <div className="shrink-0 border-b border-[#292f49] bg-[#111528] p-2.5">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737c9d]" />
                      <input
                          ref={searchRef}
                          type="search"
                          value={search}
                          onChange={(event) => {
                            setSearch(event.target.value);
                            setActiveIndex(-1);
                          }}
                          onKeyDown={handleKeyDown}
                          placeholder="Optionen suchen…"
                          className={cn(
                              'h-10 w-full rounded-lg border border-[#303653] bg-[#0b0f20] pl-9 pr-3',
                              'text-sm text-white outline-none placeholder:text-[#69718f]',
                              'transition focus:border-[#6963dc] focus:ring-2 focus:ring-[#4b46c8]/25',
                          )}
                      />
                    </div>
                  </div>
              )}

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5">
                {selectableOptions.length === 0 ? (
                    <div className="px-3 py-8 text-center">
                      <p className="text-sm font-medium text-[#c5cbe0]">Keine Ergebnisse</p>
                      <p className="mt-1 text-xs text-[#737c9d]">Passe deinen Suchbegriff an.</p>
                    </div>
                ) : (
                    filteredOptions.map((option, index) => {
                      if (option.type === 'group') {
                        return (
                            <div
                                key={`group-${index}-${option.label}`}
                                aria-hidden="true"
                                className="px-2.5 pb-1 pt-3 first:pt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#737c9d]"
                            >
                              {option.label}
                            </div>
                        );
                      }

                      const checked = checkedValues.has(option.value);
                      const active = activeIndex === index;

                      return (
                          <button
                              key={option.value}
                              type="button"
                              role="option"
                              aria-selected={checked}
                              disabled={option.disabled}
                              data-option-index={index}
                              onMouseEnter={() => setActiveIndex(index)}
                              onClick={() => commit(option.value)}
                              className={cn(
                                  'group flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left',
                                  'transition-colors duration-100',
                                  option.disabled && 'cursor-not-allowed opacity-40',
                                  !option.disabled && active && 'bg-[#202642]',
                                  !option.disabled && checked && 'bg-[#4b46c8]/15',
                                  !option.disabled && !active && !checked && 'hover:bg-white/[0.045]',
                              )}
                          >
                            {option.icon && (
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/[0.045] text-[#aaa5ff] [&>svg]:h-4 [&>svg]:w-4">
                          {option.icon}
                        </span>
                            )}
                            <span className="min-w-0 flex-1">
                        <span className={cn('block truncate text-[13px] font-medium', checked ? 'text-white' : 'text-[#d4d8e9]')}>
                          {option.label}
                        </span>
                              {option.description && (
                                  <span className="mt-0.5 block truncate text-[11px] text-[#7f87a6]">
                            {option.description}
                          </span>
                              )}
                      </span>
                            {checked && <Check className="h-4 w-4 shrink-0 text-[#9b95ff]" />}
                          </button>
                      );
                    })
                )}
              </div>

              {keepOpenOnSelect && checkedValues.size > 0 && (
                  <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#292f49] bg-[#0e1223] px-3 py-2.5">
                <span className="text-xs text-[#929ab7]">
                  {checkedValues.size} ausgewählt
                </span>
                    <button
                        type="button"
                        onClick={() => closeDropdown(true)}
                        className="rounded-lg bg-[#4b46c8] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5a55d8]"
                    >
                      Fertig
                    </button>
                  </div>
              )}
            </div>
          </>,
          document.body,
      )
      : null;

  const helperText = error || hint;

  return (
      <div ref={rootRef} className={cn('w-full min-w-0', disabled && 'opacity-60', className)}>
        {label && (
            <label className="mb-1.5 block text-[11px] font-semibold tracking-wide text-[#aab1cc]">
              {label}
            </label>
        )}

        {renderTrigger ? (
            renderTrigger({
              open,
              selected,
              disabled,
              placeholder,
              onClick: toggleOpen,
              ref: triggerRef,
              onKeyDown: handleKeyDown,
            })
        ) : (
            <button
                ref={buttonRef}
                type="button"
                role="combobox"
                aria-expanded={open}
                aria-haspopup="listbox"
                aria-disabled={disabled}
                disabled={disabled}
                onClick={toggleOpen}
                onKeyDown={handleKeyDown}
                className={cn(
                    'flex min-h-10 w-full min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left',
                    'max-[374px]:px-2',
                    'bg-[#0d1022] text-[13px] text-white transition duration-150',
                    error
                        ? 'border-rose-500/60 focus-visible:ring-2 focus-visible:ring-rose-500/20'
                        : open
                            ? 'border-[#6963dc] ring-2 ring-[#4b46c8]/20'
                            : 'border-[#303653] hover:border-[#4b5275]',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4b46c8]/30',
                    disabled && 'cursor-not-allowed',
                )}
            >
          <span className={cn('flex min-w-0 flex-1 items-center gap-2', !selected && 'text-[#747c9b]')}>
            {selected?.icon && (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/[0.045] text-[#aaa5ff] [&>svg]:h-4 [&>svg]:w-4">
                {selected.icon}
              </span>
            )}
            <span className="truncate whitespace-nowrap">{selected?.label ?? placeholder}</span>
          </span>
          <ChevronDown className={cn('h-4 w-4 shrink-0 text-[#858baa] transition-transform duration-200', open && 'rotate-180')} />
        </button>
        )}

        {dropdown}

        {helperText && (
            <p className={cn('mt-1.5 text-[11px] leading-4', error ? 'text-rose-300' : 'text-[#7f87a6]')}>
              {helperText}
            </p>
        )}
      </div>
  );
};

export default StyledSelect;
