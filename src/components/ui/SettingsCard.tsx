import React from 'react';
import { cn } from '@/lib/utils';

export interface SettingsCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  headerRight?: React.ReactNode;
  size?: 'sm' | 'md'; // md = Standard (bestehendes Verhalten), sm = kompakter
}

// Dunkle Card im Astra-Dashboard-Stil für Einstellungsgruppen.
// Leicht abgestufte Hintergründe, violett-graue Border, dezente Schatten.
export const SettingsCard: React.FC<SettingsCardProps> = ({
  title,
  description,
  headerRight,
  className,
  children,
  size = 'md',
  ...props
}) => {
  const headerPad = size === 'sm' ? 'px-3.5 py-2.5' : 'px-4 py-3';
  const bodyPad = size === 'sm' ? 'px-3.5 py-3' : 'px-4 py-3.5';
  const titleClass = size === 'sm' ? 'text-[0.9rem]' : 'text-[0.95rem]';
  const descClass = size === 'sm' ? 'text-[0.8rem] leading-5' : 'text-[0.82rem] leading-5';
  return (
    <section
      className={cn(
        'rounded-xl border border-[#2a2f45]/80 bg-[#0e1120]/80 shadow-[0_8px_30px_rgba(0,0,0,0.25)]',
        'backdrop-blur-[1px] transition-[transform,box-shadow] duration-200',
        'hover:shadow-[0_10px_36px_rgba(0,0,0,0.35)] hover:-translate-y-[1px]',
        'motion-reduce:transition-none',
        className,
      )}
      {...props}
    >
      {(title || description || headerRight) && (
        <div className={cn('flex items-start justify-between gap-4 border-b border-[#2a2f45]/70', headerPad)}>
          <div>
            {title && (
              <h3 className={cn(titleClass, 'font-medium tracking-[-0.01em] text-[#e7e9f6]')}>{title}</h3>
            )}
            {description && (
              <p className={cn('mt-1 text-[#9fa8c8]', descClass)}>{description}</p>
            )}
          </div>
          {headerRight && <div className="shrink-0">{headerRight}</div>}
        </div>
      )}
      <div className={cn(bodyPad)}>{children}</div>
    </section>
  );
};

export default SettingsCard;
