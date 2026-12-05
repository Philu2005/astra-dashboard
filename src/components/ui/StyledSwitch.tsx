
import React from 'react';
import { cn } from '@/lib/utils';

export interface StyledSwitchProps
    extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
    checked?: boolean;
    defaultChecked?: boolean;
    onChange?: (checked: boolean) => void;
    label?: React.ReactNode;
    hint?: string;
    error?: string;
}

export const StyledSwitch = React.forwardRef<HTMLButtonElement, StyledSwitchProps>(
    (
        {
            className,
            checked,
            defaultChecked,
            onChange,
            disabled,
            label,
            hint,
            error,
            id,
            onClick,
            onKeyDown,
            ...props
        },
        ref,
    ) => {
        const isControlled = checked !== undefined;
        const [internal, setInternal] = React.useState(Boolean(defaultChecked));
        const isChecked = isControlled ? Boolean(checked) : internal;

        const generatedId = React.useId();
        const switchId = id ?? generatedId;
        const descriptionId = `${generatedId}-description`;

        const setValue = (next: boolean) => {
            if (disabled || next === isChecked) return;

            if (!isControlled) {
                setInternal(next);
            }

            onChange?.(next);
        };

        const toggle = () => setValue(!isChecked);

        return (
            <div className={cn('group/switch inline-flex min-w-0 items-center gap-3', className)}>
                <button
                    {...props}
                    ref={ref}
                    id={switchId}
                    type="button"
                    role="switch"
                    aria-checked={isChecked}
                    aria-describedby={hint || error ? descriptionId : undefined}
                    disabled={disabled}
                    data-state={isChecked ? 'checked' : 'unchecked'}
                    onClick={(event) => {
                        onClick?.(event);
                        if (!event.defaultPrevented) toggle();
                    }}
                    onKeyDown={(event) => {
                        onKeyDown?.(event);
                        if (event.defaultPrevented) return;

                        if (event.key === 'ArrowLeft') {
                            event.preventDefault();
                            setValue(false);
                        }

                        if (event.key === 'ArrowRight') {
                            event.preventDefault();
                            setValue(true);
                        }
                    }}
                    className={cn(
                        // Main track
                        'group/switch-track relative isolate inline-flex',
                        'h-8 w-[60px] shrink-0 items-center',
                        'overflow-hidden rounded-full border',
                        'outline-none select-none',

                        // Premium transitions
                        'transition-[background,border-color,box-shadow,filter]',
                        'duration-400 ease-out',

                        // Inactive
                        !isChecked && [
                            'border-white/[0.10]',
                            'bg-gradient-to-b from-[#292e43] to-[#1c2032]',
                            'shadow-[inset_0_2px_4px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.035)]',
                            'hover:border-white/[0.17]',
                            'hover:from-[#30364d] hover:to-[#22273a]',
                        ],

                        // Active – Astra signature purple
                        isChecked && [
                            'border-[#a39eff]/65',
                            'bg-gradient-to-br from-[#827bff] via-[#635bea] to-[#4238b8]',
                            'shadow-[inset_0_1px_1px_rgba(255,255,255,0.30),inset_0_-2px_4px_rgba(31,22,113,0.28),0_0_0_1px_rgba(113,102,255,0.10),0_3px_12px_rgba(91,79,232,0.28)]',
                            'hover:brightness-110',
                        ],

                        // Focus
                        'focus-visible:ring-2',
                        'focus-visible:ring-[#8982ff]/80',
                        'focus-visible:ring-offset-2',
                        'focus-visible:ring-offset-[#0f1220]',

                        // Disabled
                        'disabled:cursor-not-allowed disabled:opacity-40',
                        'motion-reduce:transition-none',
                    )}
                >
                    {/* Ambient purple glow */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute -inset-2 -z-10 rounded-full',
                            'bg-[#887cff]/70 blur-lg',
                            'transition-opacity duration-500',
                            isChecked ? 'opacity-65' : 'opacity-0',
                        )}
                    />

                    {/* Track inner illumination */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-0 rounded-full',
                            'bg-[radial-gradient(ellipse_at_25%_0%,rgba(255,255,255,0.32),transparent_65%)]',
                            'transition-opacity duration-500',
                            isChecked ? 'opacity-100' : 'opacity-0',
                        )}
                    />

                    {/* Animated light sweep */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-y-[-10%] left-[-35%] w-[35%]',
                            'rotate-[18deg] skew-x-[-18deg]',
                            'bg-gradient-to-r from-transparent via-white/35 to-transparent',
                            'transition-transform duration-700',
                            'ease-[cubic-bezier(0.16,1,0.3,1)]',
                            isChecked ? 'translate-x-[260%]' : 'translate-x-0',
                        )}
                    />

                    {/* ON label */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute left-[9px]',
                            'text-[8px] font-extrabold tracking-[0.08em]',
                            'transition-all duration-300',
                            isChecked
                                ? 'translate-x-0 text-white opacity-100'
                                : '-translate-x-1 text-white opacity-0',
                        )}
                    >
            ON
          </span>

                    {/* OFF label */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute right-[8px]',
                            'text-[8px] font-extrabold tracking-[0.06em]',
                            'transition-all duration-300',
                            !isChecked
                                ? 'translate-x-0 text-[#aeb6d1] opacity-100'
                                : 'translate-x-1 text-white opacity-0',
                        )}
                    >
            OFF
          </span>

                    {/* Premium animated knob */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute left-[3px] top-[3px]',
                            'h-[24px] w-[24px] rounded-full',

                            // Ceramic / glass surface
                            'border border-white/90',
                            'bg-gradient-to-br from-white via-[#f7f7ff] to-[#dce0f5]',

                            // Depth
                            'shadow-[0_1px_2px_rgba(15,18,40,0.12),0_3px_7px_rgba(10,12,30,0.28),inset_0_1px_1px_rgba(255,255,255,1)]',

                            // Spring-like movement
                            'transition-[transform,box-shadow]',
                            'duration-500',
                            'ease-[cubic-bezier(0.34,1.56,0.64,1)]',
                            'will-change-transform',

                            // Position
                            isChecked ? 'translate-x-[33px]' : 'translate-x-0',

                            // Interactive compression
                            'group-active/switch-track:scale-[0.88]',

                            // Slightly stronger active depth
                            isChecked &&
                            'shadow-[0_1px_2px_rgba(15,18,40,0.10),0_3px_9px_rgba(22,16,75,0.32),inset_0_1px_1px_white]',

                            'motion-reduce:transition-none',
                        )}
                    >
            {/* Top glass reflection */}
                        <span
                            className={cn(
                                'absolute left-[5px] top-[3px]',
                                'h-[6px] w-[12px] rounded-full',
                                'bg-white/95 blur-[1.2px]',
                            )}
                        />

                        {/* Secondary reflection */}
                        <span className="absolute bottom-[4px] right-[4px] h-[4px] w-[4px] rounded-full bg-[#cbd0e8]/70 blur-[1px]" />
          </span>
                </button>

                {/* Label and description */}
                {(label || hint || error) && (
                    <label
                        htmlFor={switchId}
                        className={cn(
                            'flex min-w-0 flex-col justify-center gap-0.5',
                            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                        )}
                    >
                        {label && (
                            <span className="text-[13px] font-medium leading-[18px] text-[#dce3f7] transition-colors duration-200 group-hover/switch:text-white">
                {label}
              </span>
                        )}

                        {(hint || error) && (
                            <span
                                id={descriptionId}
                                className={cn(
                                    'text-[11px] leading-[16px]',
                                    error ? 'text-red-400' : 'text-[#8995b5]',
                                )}
                            >
                {error || hint}
              </span>
                        )}
                    </label>
                )}
            </div>
        );
    },
);

StyledSwitch.displayName = 'StyledSwitch';

export default StyledSwitch;
