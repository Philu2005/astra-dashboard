import React from 'react';
import { cn } from '@/lib/utils';

export const CharCounter: React.FC<{ current: number; max: number; warn: number; className?: string }> = ({ current, max, warn, className }) => {
  const remaining = max - current;
  const isWarning = remaining <= warn && remaining > 0;
  const isLimit = remaining <= 0;
  return (
    <div className={cn(
      'mt-1 text-[0.75rem] text-right tabular-nums transition-colors',
      isLimit ? 'text-red-400' : isWarning ? 'text-amber-400' : 'text-[#596189]',
      className
    )}>
      {remaining} / {max} Zeichen verbleibend
    </div>
  );
};
