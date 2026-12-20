import React from 'react';

// Kleines Hilfs-Widget für Platzhalter-Hinweis + Vorschau der @-Ersetzungen

export type PlaceholderPreviewProps = {
  value: string;
  className?: string;
};

export type PlaceholderChipsProps = {
  // Wird aufgerufen, wenn ein Platzhalter angeklickt wird
  onInsert?: (placeholder: string) => void;
  className?: string;
};

export const PlaceholderChips: React.FC<PlaceholderChipsProps> = ({ onInsert, className }) => {
  const items: Array<{ ph: string; desc: string }> = [
    { ph: '{mention}', desc: '@Erwähnung' },
    { ph: '{user_id}', desc: '@Benutzer-ID' },
    { ph: '{tag}', desc: '@Name#0001' },
    { ph: '{name}', desc: '@Name' },
  ];
  return (
    <div className={`flex flex-wrap gap-2 ${className || ''}`}>
      {items.map(({ ph, desc }) => (
        <button
          key={ph}
          type="button"
          onClick={() => onInsert?.(ph)}
          className="inline-flex items-center gap-1 rounded-full border border-[#2a2f45] bg-[#0f1220] px-2 py-1 text-[11px] text-[#aab0d0] hover:border-astra-purple/40 hover:bg-[#131735] focus:outline-none focus-visible:ring-2 focus-visible:ring-astra-purple/40 transition-colors"
          title={`${ph} → ${desc}`}
        >
          <code className="text-[#cbd3eb]">{ph}</code>
          <span className="text-[#737b9c]">→</span>
          <span className="text-[#cbd3eb]">{desc}</span>
        </button>
      ))}
    </div>
  );
};

function toPreview(text: string): string {
  return text
    .replaceAll('{mention}', '@Benutzer')
    .replaceAll('{user_id}', '@123456789012345678')
    .replaceAll('{tag}', '@User#0001')
    .replaceAll('{name}', '@User');
}

export const PlaceholderPreview: React.FC<PlaceholderPreviewProps> = ({ value, className }) => {
  const preview = toPreview(value || '');
  return (
    <div className={
      `rounded-lg border border-[#2a2f45] bg-[#0f1220] p-3 text-[0.85rem] text-[#cbd3eb] whitespace-pre-wrap break-words ${className || ''}`
    }>
      {preview.length > 0 ? preview : 'Vorschau erscheint hier …'}
    </div>
  );
};

export default PlaceholderChips;
