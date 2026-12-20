import React from 'react';
import { cn } from '@/lib/utils';

export type ModuleState = 'enabled' | 'disabled' | 'unconfigured';

export function deriveModuleState(enabled: boolean, configured: boolean): ModuleState {
  if (!enabled) return 'disabled';
  if (!configured) return 'unconfigured';
  return 'enabled';
}

export const ModuleStatusBadge: React.FC<{
  state: ModuleState;
  className?: string;
  labels?: Partial<Record<ModuleState, string>>;
}> = ({ state, className, labels }) => {
  const label =
    (labels && labels[state]) ||
    (state === 'enabled'
      ? 'Aktiv'
      : state === 'unconfigured'
        ? 'Aktiv (nicht eingerichtet)'
        : 'Inaktiv');

  const color =
    state === 'enabled'
      ? {
          dot: 'bg-emerald-400',
          box: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
        }
      : state === 'unconfigured'
      ? {
          dot: 'bg-amber-400',
          box: 'text-amber-300 bg-amber-500/10 border-amber-500/20',
        }
      : {
          dot: 'bg-[#737b98]',
          box: 'text-[#8a90ad] bg-[#20263a] border-[#30364d]',
        };

  return (
    <span
      className={cn(
        'flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full border',
        color.box,
        className,
      )}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full', color.dot)} />
      {label}
    </span>
  );
};
