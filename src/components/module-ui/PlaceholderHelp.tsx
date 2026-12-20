import React from 'react';

// Kleines Hilfs-Widget für Platzhalter-Hinweis + Vorschau der @-Ersetzungen

export type PlaceholderPreviewProps = {
  value: string;
  className?: string;
};

export const PlaceholderChips: React.FC = () => {
  const items: Array<{ ph: string; desc: string }> = [
    { ph: '{mention}', desc: '@Erwähnung' },
    { ph: '{user_id}', desc: '@Benutzer-ID' },
    { ph: '{tag}', desc: '@Name#0001' },
    { ph: '{name}', desc: '@Name' },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(({ ph, desc }) => (
        <span
          key={ph}
          className="inline-flex items-center gap-1 rounded-full border border-[#2a2f45] bg-[#0f1220] px-2 py-1 text-[11px] text-[#aab0d0]"
          title={`${ph} → ${desc}`}
        >
          <code className="text-[#cbd3eb]">{ph}</code>
          <span className="text-[#737b9c]">→</span>
          <span className="text-[#cbd3eb]">{desc}</span>
        </span>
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
