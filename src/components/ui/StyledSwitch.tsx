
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

/**
 * Original Astra-inspired switch emblem.
 * Drawn as SVG instead of using the raster logo.
 */
function AstraMark({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className={className}
        >
            {/* Outer wings */}
            <path
                d="M2.5 10.2L12.1 14.1L16 29L19.9 14.1L29.5 10.2L19.1 11.4L16 2.5L12.9 11.4L2.5 10.2Z"
                fill="#7DE3FF"
            />

            {/* Main four-point star */}
            <path
                d="M16 3.2L18.9 12.1L28.1 16L18.9 19.9L16 28.8L13.1 19.9L3.9 16L13.1 12.1L16 3.2Z"
                fill="#F4F7FF"
            />

            {/* Inner cyan accent */}
            <path
                d="M16 8.3L17.9 14.1L23.7 16L17.9 17.9L16 23.7L14.1 17.9L8.3 16L14.1 14.1L16 8.3Z"
                fill="#7DE3FF"
            />

            {/* Center */}
            <path
                d="M16 12.7L17.1 14.9L19.3 16L17.1 17.1L16 19.3L14.9 17.1L12.7 16L14.9 14.9L16 12.7Z"
                fill="#FFFFFF"
            />
        </svg>
    );
}

/**
 * Small Astra constellation displayed opposite to the moving emblem.
 */
function AstraConstellation() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-[19px] w-[19px]"
            aria-hidden="true"
        >
            <path
                d="M12 1.8L13.8 9.1L21 12L13.8 14.9L12 22.2L10.2 14.9L3 12L10.2 9.1L12 1.8Z"
                fill="#7DE3FF"
                fillOpacity="0.9"
            />
            <circle cx="3" cy="4" r="1" fill="#DDF9FF" />
            <circle cx="21" cy="20" r="1.2" fill="#7DE3FF" />
            <circle cx="20" cy="4" r="0.8" fill="#DDF9FF" />
        </svg>
    );
}

export const StyledSwitch = React.forwardRef<
    HTMLButtonElement,
    StyledSwitchProps
>(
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

        const [internal, setInternal] = React.useState(
            Boolean(defaultChecked),
        );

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
                    aria-describedby={
                        hint || error ? descriptionId : undefined
                    }
                    disabled={disabled}
                    data-state={isChecked ? 'checked' : 'unchecked'}
                    onClick={(event) => {
                        onClick?.(event);

                        if (!event.defaultPrevented) {
                            toggle();
                        }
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
                        // Track geometry: 68 × 36 px
                        'relative isolate inline-flex h-[36px] w-[68px]',
                        'shrink-0 items-center rounded-full',
                        'overflow-hidden outline-none',

                        // Track surface
                        'transition-[background-color,box-shadow]',
                        'duration-400 ease-in-out',

                        // OFF
                        !isChecked && [
                            'bg-[#202A40]',
                            'shadow-[inset_0_2px_5px_rgba(0,0,0,0.28),0_1px_2px_rgba(0,0,0,0.12)]',
                            'hover:bg-[#27334C]',
                        ],

                        // ON
                        isChecked && [
                            'bg-[#4b46c8]',
                            'shadow-[inset_0_2px_5px_rgba(23,16,92,0.25),0_1px_3px_rgba(0,0,0,0.12)]',
                            'hover:bg-[#554FD4]',
                        ],

                        // Keyboard focus only
                        'focus-visible:ring-2',
                        'focus-visible:ring-[#7de3ff]/70',
                        'focus-visible:ring-offset-2',
                        'focus-visible:ring-offset-[#0f1220]',

                        // Disabled
                        'disabled:cursor-not-allowed',
                        'disabled:opacity-40',

                        'motion-reduce:transition-none',
                    )}
                >
                    {/* Subtle track illumination */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-0',
                            'rounded-full transition-opacity duration-400',
                            isChecked
                                ? 'bg-gradient-to-br from-[#A9A3FF]/15 via-transparent to-[#29228C]/15 opacity-100'
                                : 'bg-gradient-to-br from-[#91B8E9]/[0.08] via-transparent to-black/[0.12] opacity-100',
                        )}
                    />

                    {/* Fine decorative orbit */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-y-[7px]',
                            'w-[22px] rounded-full',
                            'border border-dashed',
                            'transition-[left,right,opacity,transform]',
                            'duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]',
                            isChecked
                                ? 'left-[5px] border-[#B8B3FF]/25 opacity-70'
                                : 'right-[5px] border-[#7DE3FF]/25 opacity-70',
                        )}
                    />

                    {/* Moving constellation */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute top-1/2',
                            'flex h-[24px] w-[24px] items-center justify-center',
                            '-translate-y-1/2',
                            'transition-[left,right,opacity,transform]',
                            'duration-400 ease-[cubic-bezier(0.2,0.8,0.2,1)]',
                            isChecked
                                ? 'left-[5px] translate-x-0 scale-100 opacity-100'
                                : 'right-[5px] translate-x-0 scale-100 opacity-100',
                        )}
                    >
            <AstraConstellation />
          </span>

                    {/* Moving Astra emblem */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute left-[3px] top-[3px]',
                            'z-10 flex h-[30px] w-[30px]',
                            'items-center justify-center rounded-full',

                            // Dark medallion
                            'bg-[#111A31]',
                            'border border-[#7DE3FF]/35',
                            'shadow-[0_2px_5px_rgba(0,0,0,0.28),inset_0_1px_1px_rgba(255,255,255,0.10)]',

                            // Spring movement and emblem rotation
                            'transition-transform duration-500',
                            'ease-[cubic-bezier(0.22,1.35,0.36,1)]',
                            'will-change-transform',

                            isChecked && 'translate-x-[32px] rotate-[180deg]',

                            // Press feedback
                            'group-active:scale-95',
                            'motion-reduce:transition-none',
                        )}
                    >
            {/* Inner emblem */}
                        <AstraMark
                            className={cn(
                                'h-[23px] w-[23px]',
                                'drop-shadow-[0_0_3px_rgba(125,227,255,0.28)]',
                            )}
                        />
          </span>

                    {/* Small state accent */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute bottom-[5px]',
                            'h-[2px] w-[10px] rounded-full',
                            'bg-[#7DE3FF]',
                            'transition-[left,right,opacity,transform]',
                            'duration-500 ease-out',
                            isChecked
                                ? 'left-[11px] opacity-0'
                                : 'right-[11px] opacity-60',
                        )}
                    />
                </button>

                {(label || hint || error) && (
                    <div className="flex min-w-0 flex-col justify-center gap-0.5">
                        {label && (
                            <label
                                htmlFor={switchId}
                                className={cn(
                                    'text-[13px] font-medium leading-[18px]',
                                    'text-[#dce3f7]',
                                    disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                                )}
                            >
                                {label}
                            </label>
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
                    </div>
                )}
            </div>
        );
    },
);

StyledSwitch.displayName = 'StyledSwitch';

export default StyledSwitch;
