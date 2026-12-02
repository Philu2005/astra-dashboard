import React from 'react';
import { cn } from '@/lib/utils';

export interface DiscordAppVerifiedAppPillProps extends React.HTMLAttributes<HTMLSpanElement> {
  title?: string;
}

// Kombiniertes Discord-Badge: weißer Haken + "APP" innerhalb EINER Blurple-Pill.
// Enger Aufbau ohne unsichtbare Außenränder. Standardhöhe 20px; Breite passt sich am Inhalt an.
// Größe kann via className überschrieben werden (z. B. h-[20px]).
export const DiscordAppVerifiedAppPill: React.FC<DiscordAppVerifiedAppPillProps> = ({
  className,
  title = 'Discord App verifiziert',
  ...props
}) => {
  return (
    <span
      aria-label={title}
      className={cn(
        'inline-flex items-center rounded-full bg-[#5865F2] text-white select-none align-middle',
        // Basisgröße: Höhe 20px, horizontale Innenabstände; kann extern überschrieben werden
        'h-[20px] px-2',
        className,
      )}
      {...props}
    >
      {/* Weißer Haken (SVG), optisch mittig, passend zur Höhe */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        role="img"
        aria-hidden="true"
        className="h-[12px] w-[12px] mr-1.5"
      >
        <path
          d="M9.000 16.200L4.800 12.000L3.400 13.400L9.000 19.000L21.000 7.000L19.600 5.600L9.000 16.200Z"
          fill="#FFFFFF"
        />
      </svg>
      <span className="text-[11px] font-semibold leading-none tracking-wide">APP</span>
    </span>
  );
};

export default DiscordAppVerifiedAppPill;
