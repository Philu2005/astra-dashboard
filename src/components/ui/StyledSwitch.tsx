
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

        const toggle = () => {
            if (disabled) return;

            const next = !isChecked;

            if (!isControlled) {
                setInternal(next);
            }

            onChange?.(next);
        };

        const setValue = (next: boolean) => {
            if (disabled || next === isChecked) return;

            if (!isControlled) {
                setInternal(next);
            }

            onChange?.(next);
        };

        return (
            <div
                className={cn(
                    'inline-flex min-w-0 items-center gap-3',
                    className,
                )}
            >
                <button
                    {...props}
                    ref={ref}
                    id={switchId}
                    type="button"
                    role="switch"
                    aria-checked={isChecked}
                    aria-describedby={(hint || error) ? descriptionId : undefined}
                    disabled={disabled}
                    onClick={toggle}
                    onKeyDown={(event) => {
                        props.onKeyDown?.(event);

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
                        // Dimensions and shape
                        'group relative inline-flex h-[28px] w-[52px] shrink-0',
                        'items-center overflow-hidden rounded-full border',
                        'outline-none select-none',

                        // Smooth transitions
                        'transition-[background,border-color,box-shadow,opacity]',
                        'duration-300 ease-out',

                        // Inactive state
                        !isChecked && [
                            'border-white/[0.09]',
                            'bg-[#22263a]',
                            'shadow-[inset_0_1px_3px_rgba(0,0,0,0.3)]',
                            'hover:border-white/[0.16]',
                            'hover:bg-[#292e44]',
                        ],

                        // Active state
                        isChecked && [
                            'border-[#817cff]/70',
                            'bg-gradient-to-br from-[#6963ed] via-[#5650d9] to-[#443db5]',
                            'shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_8px_rgba(91,81,220,0.2)]',
                            'hover:brightness-110',
                        ],

                        // Focus state
                        'focus-visible:ring-2',
                        'focus-visible:ring-[#7771f5]/70',
                        'focus-visible:ring-offset-2',
                        'focus-visible:ring-offset-[#0f1220]',

                        // Disabled
                        'disabled:cursor-not-allowed disabled:opacity-45',

                        'motion-reduce:transition-none',
                    )}
                >
                    {/* Subtle track illumination */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-0 rounded-full',
                            'transition-opacity duration-300',
                            isChecked ? 'opacity-100' : 'opacity-0',
                            'bg-[radial-gradient(ellipse_at_25%_0%,rgba(255,255,255,0.16),transparent_65%)]',
                        )}
                    />

                    {/* ON label */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute left-[7px]',
                            'text-[8px] font-bold tracking-[0.04em]',
                            'transition-opacity duration-200',
                            isChecked
                                ? 'text-white/95 opacity-100'
                                : 'opacity-0',
                        )}
                    >
            ON
          </span>

                    {/* OFF label */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute right-[6px]',
                            'text-[8px] font-bold tracking-[0.02em]',
                            'transition-opacity duration-200',
                            !isChecked
                                ? 'text-[#a2a9c5]/80 opacity-100'
                                : 'opacity-0',
                        )}
                    >
            OFF
          </span>

                    {/* Switch knob */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute left-[2px] top-[2px]',
                            'h-[22px] w-[22px] rounded-full',
                            'transition-transform duration-300',
                            'ease-[cubic-bezier(0.22,1,0.36,1)]',
                            'will-change-transform',

                            // Premium knob surface
                            'bg-gradient-to-br from-white via-[#f5f5ff] to-[#dfe2f3]',
                            'border border-white/80',

                            // Depth and subtle highlight
                            'shadow-[0_1px_2px_rgba(0,0,0,0.12),0_2px_5px_rgba(0,0,0,0.2),inset_0_1px_1px_rgba(255,255,255,1)]',

                            // Position
                            isChecked
                                ? 'translate-x-[24px]'
                                : 'translate-x-0',

                            'group-active:scale-[0.92]',
                            'motion-reduce:transition-none',
                        )}
                    >
            {/* Inner reflection */}
                        <span className="absolute left-[5px] top-[3px] h-[5px] w-[9px] rounded-full bg-white/90 blur-[1px]" />
          </span>
                </button>

                {(label || hint || error) && (
                    <label
                        htmlFor={switchId}
                        className={cn(
                            'flex min-w-0 flex-col justify-center',
                            'gap-0.5',
                            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                        )}
                    >
                        {label && (
                            <span className="text-[13px] font-medium leading-[18px] text-[#dce3f7] transition-colors duration-200 group-hover:text-white">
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
