import React from 'react';
import { cn } from '@/lib/utils';

export interface DiscordAppVerifiedBadgeProps extends React.SVGAttributes<SVGSVGElement> {
  title?: string;
}

// SVG-Nachbau des Discord "App Verified" Badges mit enger Zeichenfläche (keine unsichtbaren Außenränder).
// Skalierung erfolgt sauber über CSS (z. B. className="h-[20px] w-auto").
export const DiscordAppVerifiedBadge: React.FC<DiscordAppVerifiedBadgeProps> = ({
  className,
  title = 'Discord App',
  ...props
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 22 22"
      role="img"
      aria-label={title}
      className={cn('inline-block align-middle', className)}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {/* Hintergrundkreis in Discord-Blurple */}
      <circle cx="11" cy="11" r="11" fill="#5865F2" />
      {/* Weißes Häkchen, zentriert und leicht gerundet */}
      <path
        d="M8.6 11.5l1.7 1.8 3.9-4.3c.27-.3.73-.32 1.03-.05.3.27.32.73.05 1.03l-4.44 4.86a.8.8 0 01-1.16.02l-2.27-2.35a.73.73 0 01.02-1.04.75.75 0 011.07.06z"
        fill="#FFFFFF"
      />
    </svg>
  );
};

export default DiscordAppVerifiedBadge;
