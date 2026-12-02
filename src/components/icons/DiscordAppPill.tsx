import React from 'react';
import { cn } from '@/lib/utils';

export interface DiscordAppPillProps extends React.HTMLAttributes<HTMLSpanElement> {
  title?: string;
}

// Kompakte, Discord-ähnliche APP-Pill (Blurple, weiße Schrift), ohne unsichtbare Außenränder.
// Standardhöhe 20px; Breite passt sich am Inhalt an. Größe kann via className überschrieben werden.
export const DiscordAppPill: React.FC<DiscordAppPillProps> = ({ className, title = 'Discord App', ...props }) => {
  return (
    <span
      aria-label={title}
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-[#5865F2] text-white',
        'h-[20px] px-2 text-[11px] font-semibold leading-none tracking-wide select-none align-middle',
        className,
      )}
      {...props}
    >
      APP
    </span>
  );
};

export default DiscordAppPill;
