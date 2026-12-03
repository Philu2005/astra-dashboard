import React from 'react';
import astraLogo from '@/assets/Idee_2_blau.jpg';

export interface RRPreviewEntry {
  label: string;
  emoji?: string | null; // Unicode directly or custom as :name:id
}

export interface RRServerEmoji {
  id: string;
  name: string;
  animated: boolean;
  url: string;
}

export interface ReactionRolesEmbedPreviewProps {
  title?: string;
  description?: string | null;
  style: 'buttons' | 'select';
  entries: RRPreviewEntry[];
  serverEmojis?: RRServerEmoji[];
  colorHex?: string | number | null;
  imageUrl?: string | null;
  thumbnailUrl?: string | null;
}

const DEFAULT_EMBED_COLOR = '#3498DB'; // discord.Colour.blue()

function renderEmojiNode(value?: string | null, serverEmojis?: RRServerEmoji[]) {
  if (!value) return null;
  // Custom emoji format :name:id
  if (value.startsWith(':')) {
    const parts = value.split(':');
    if (parts.length >= 3) {
      const name = parts[1];
      const id = parts[2];
      const ce = serverEmojis?.find(se => se.id === id);
      if (ce) {
        return <img src={ce.url} alt={name} className="w-5 h-5 object-contain" loading="lazy" />;
      }
      return <span className="text-sm">:{name}:</span>;
    }
  }
  // Unicode emoji
  return <span className="text-base leading-none">{value}</span>;
}

const ReactionRolesEmbedPreview: React.FC<ReactionRolesEmbedPreviewProps> = ({
  title,
  description,
  style,
  entries,
  serverEmojis,
  colorHex,
  imageUrl,
  thumbnailUrl,
}) => {
  const hasContent = Boolean(title || description) || entries.length > 0;

  // normalize color
  let color = DEFAULT_EMBED_COLOR;
  if (typeof colorHex === 'string' && colorHex.trim()) {
    const hex = colorHex.startsWith('#') ? colorHex : `#${colorHex}`;
    if (/^#?[0-9a-fA-F]{6}$/.test(hex)) color = hex.startsWith('#') ? hex : `#${hex}`;
  } else if (typeof colorHex === 'number' && Number.isFinite(colorHex)) {
    const hex = `#${(colorHex as number).toString(16).padStart(6, '0')}`;
    color = hex;
  }

  return (
    <div className="space-y-2">
      <p className="text-[0.8rem] font-medium text-[#8b8fad]">Vorschau</p>

      {/* Discord message container */}
      <div className="rounded-lg bg-[#313338] p-3 shadow-xl">
        {/* Bot header */}
        <div className="mb-2 flex items-center gap-2">
          <img
            src={astraLogo}
            alt="Astra"
            className="h-6 w-6 rounded-full object-cover"
          />
          <span className="text-[0.85rem] font-semibold text-white">Astra</span>
          <span className="rounded bg-[#5865f2] px-1 py-[1px] text-[0.6rem] font-semibold uppercase text-white leading-tight">APP</span>
        </div>

        {/* Embed */}
        <div className="ml-8 overflow-hidden rounded bg-[#2b2d31]">
          <div className="flex">
            {/* Color bar */}
            <div className="w-1 shrink-0" style={{ backgroundColor: color }} />
            <div className="flex-1 min-w-0 p-3">
              <div className="space-y-1.5">
                {title && (
                  <p className="text-[0.95rem] font-semibold text-white leading-tight">{title}</p>
                )}
                {description && description.length > 0 && (
                  <p className="text-[0.85rem] text-[#dbdee1] leading-relaxed whitespace-pre-wrap break-words">{description}</p>
                )}
              </div>
            </div>
            {thumbnailUrl && (
              <div className="shrink-0 p-2">
                <img src={thumbnailUrl} alt="thumbnail" className="w-16 h-16 object-cover rounded" />
              </div>
            )}
          </div>
          {imageUrl && (
            <div className="px-3 pb-3">
              <img src={imageUrl} alt="image" className="w-full max-h-60 object-cover rounded" />
            </div>
          )}
        </div>

        {/* Components (Buttons or Select) */}
        <div className="ml-8 mt-2">
          {style === 'buttons' ? (
            <div className="flex flex-wrap gap-2">
              {entries.length === 0 && (
                <div className="text-[0.8rem] text-[#a6a8ad]">Füge Einträge hinzu, um Buttons zu sehen.</div>
              )}
              {entries.map((e, i) => (
                <button
                  key={i}
                  type="button"
                  disabled
                  className="inline-flex items-center gap-2 rounded-[4px] bg-[#4f545c] hover:bg-[#4f545c] cursor-default px-3 py-2 text-[0.85rem] font-medium text-white border border-white/5"
                >
                  {renderEmojiNode(e.emoji, serverEmojis)}
                  <span className="truncate max-w-[180px]">{e.label || 'Rolle'}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="w-full rounded-[4px] border border-[#1e1f22] bg-[#1e1f22]">
              {/* Fake select header (opened) */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-[#2b2d31]">
                <span className="text-[0.85rem] text-[#dbdee1]">Rolle auswählen…</span>
                <svg width="16" height="16" viewBox="0 0 24 24" className="text-[#a6a8ad]"><path fill="currentColor" d="M7 10l5 5 5-5z"/></svg>
              </div>
              {/* Opened menu list */}
              <div className="max-h-56 overflow-auto py-1">
                {entries.length === 0 ? (
                  <div className="px-3 py-2 text-[0.85rem] text-[#8b8fad]">Keine Optionen vorhanden</div>
                ) : (
                  entries.map((e, i) => (
                    <div key={i} className="flex items-center gap-2 px-3 py-2 hover:bg-[#2b2d31] text-[0.9rem] text-[#dbdee1]">
                      {renderEmojiNode(e.emoji, serverEmojis)}
                      <span className="truncate">{e.label || 'Rolle'}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {!hasContent && (
        <p className="text-[0.78rem] text-[#8b8fad] italic">Fülle Titel, Beschreibung und Einträge aus, um eine Vorschau zu sehen.</p>
      )}
    </div>
  );
};

export default ReactionRolesEmbedPreview;
