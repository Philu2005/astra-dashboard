import React from 'react';
import { cn } from '@/lib/utils';

export interface SettingsCardProps extends React.HTMLAttributes<HTMLDivElement> {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md';
}

export const SettingsCard: React.FC<SettingsCardProps> = ({ className, header, footer, children, size = 'sm', ...props }) => {
  const headerPad = size === 'sm' ? 'px-3 py-1.5 sm:px-3.5 sm:py-2' : 'px-3.5 py-2.5 sm:px-4 sm:py-3';
  const bodyPad = size === 'sm' ? 'px-3 py-2 sm:px-3.5 sm:py-2.5' : 'px-3.5 py-2.5 sm:px-4 sm:py-3';
  const footerPad = headerPad;
  return (
    <div
      className={cn(
        'rounded-[1.15rem] border shadow-astra transition-[border-color] duration-300 relative',
        'bg-[linear-gradient(180deg,#141728_0%,#121524_100%)] border-[#2d3246]',
        'hover:border-astra-purple/45 motion-reduce:transition-none',
        className,
      )}
      {...props}
    >
      <div className="absolute inset-0 rounded-[1.15rem] bg-[linear-gradient(140deg,rgba(255,255,255,0.03)_0%,rgba(255,255,255,0)_42%)] pointer-events-none" />
      {header && (
        <div className={cn('relative z-10 border-b border-[#2d3246]/80 text-[#c1c7de]', headerPad)}>
          {header}
        </div>
      )}
      <div className={cn('relative z-10', bodyPad)}>{children}</div>
      {footer && (
        <div className={cn('relative z-10 border-t border-[#2d3246]/80', footerPad)}>
          {footer}
        </div>
      )}
    </div>
  );
};

export default SettingsCard;
