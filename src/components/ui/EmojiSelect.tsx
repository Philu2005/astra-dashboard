import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Search, ChevronDown, Check, Smile } from 'lucide-react';
import { cn } from '@/lib/utils';
import { type DiscordEmoji } from '@/services/servers-api';

interface EmojiSelectProps {
  emojis: DiscordEmoji[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const EmojiSelect: React.FC<EmojiSelectProps> = ({
  emojis,
  value,
  onChange,
  placeholder = 'Emoji wählen...',
  disabled,
  className
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const triggerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});

  const filteredEmojis = useMemo(() => {
    if (!search.trim()) return emojis;
    const q = search.toLowerCase();
    return emojis.filter(e => e.name.toLowerCase().includes(q));
  }, [emojis, search]);

  const selectedEmoji = useMemo(() => {
    if (!value) return null;
    return emojis.find(e => {
        if (e.id) return `:${e.name}:${e.id}` === value;
        return e.name === value;
    });
  }, [emojis, value]);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const maxH = 300;
    const openAbove = spaceBelow < maxH && rect.top > spaceBelow;

    setDropdownStyle({
      position: 'fixed',
      left: rect.left,
      width: rect.width,
      zIndex: 9999,
      ...(openAbove 
        ? { bottom: window.innerHeight - rect.top + 5 }
        : { top: rect.bottom + 5 }),
      maxHeight: maxH,
    });
  }, []);

  useEffect(() => {
    if (open) {
      updatePosition();
      window.addEventListener('scroll', updatePosition, true);
      window.addEventListener('resize', updatePosition);
    }
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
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

  const handleSelect = (emoji: DiscordEmoji) => {
    const val = emoji.id ? `:${emoji.name}:${emoji.id}` : emoji.name;
    onChange(val);
    setOpen(false);
    setSearch('');
  };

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
        {selectedEmoji ? (
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {selectedEmoji.url ? (
              <img src={selectedEmoji.url} alt={selectedEmoji.name} className="w-5 h-5 object-contain" />
            ) : (
              <span className="text-lg leading-none">{selectedEmoji.name}</span>
            )}
            <span className="truncate text-white">{selectedEmoji.name}</span>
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
          className="flex flex-col bg-[#0d1025] border border-[#252a40] rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100"
        >
          <div className="p-2 border-b border-[#252a40]">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5c6180]" />
              <input
                autoFocus
                className="w-full bg-[#0a0d1a] border border-[#252a40] rounded-lg py-1.5 pl-9 pr-3 text-sm text-white placeholder-[#5c6180] outline-none focus:border-astra-purple/50"
                placeholder="Emoji suchen..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-1 custom-scrollbar grid grid-cols-6 gap-1 auto-rows-max">
            {filteredEmojis.length === 0 && (
                <div className="col-span-6 py-8 text-center text-[#5c6180] text-sm italic">
                    Keine Emojis gefunden
                </div>
            )}
            {filteredEmojis.map((emoji, idx) => {
              const val = emoji.id ? `:${emoji.name}:${emoji.id}` : emoji.name;
              const isSelected = value === val;
              return (
                <button
                  key={`${emoji.id || emoji.name}-${idx}`}
                  onClick={() => handleSelect(emoji)}
                  title={emoji.name}
                  className={cn(
                    'flex items-center justify-center p-2 rounded-lg hover:bg-[#1a1f38] transition-colors relative group',
                    isSelected && 'bg-astra-purple/20 ring-1 ring-astra-purple/40'
                  )}
                >
                  {emoji.url ? (
                    <img src={emoji.url} alt={emoji.name} className="w-6 h-6 object-contain" />
                  ) : (
                    <span className="text-xl">{emoji.name}</span>
                  )}
                  {isSelected && (
                    <div className="absolute -top-1 -right-1 bg-astra-purple rounded-full p-0.5 shadow-lg">
                      <Check className="w-2.5 h-2.5 text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
