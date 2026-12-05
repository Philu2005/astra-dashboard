
import React from 'react';
import { cn } from '@/lib/utils';
import AstraLogo from '@/assets/Astra.png';

export interface StyledSwitchProps
    extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
    checked?: boolean;
    defaultChecked?: boolean;
    onChange?: (checked: boolean) => void;
    label?: React.ReactNode;
    hint?: string;
    error?: string;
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
                        // Track
                        'relative isolate inline-flex h-[34px] w-[64px]',
                        'shrink-0 items-center rounded-full',
                        'overflow-hidden outline-none',

                        // Subtle depth without an outline
                        'shadow-[inset_0_1px_3px_rgba(0,0,0,0.22)]',
                        'transition-[background-color,box-shadow]',
                        'duration-300 ease-in-out',

                        // OFF
                        !isChecked && [
                            'bg-[#202A40]',
                            'hover:bg-[#27334C]',
                        ],

                        // ON
                        isChecked && [
                            'bg-[#4b46c8]',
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
                    {/* Subtle inner track tint */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-0',
                            'rounded-full transition-opacity duration-300',
                            isChecked
                                ? 'bg-gradient-to-br from-white/[0.07] to-transparent opacity-100'
                                : 'bg-gradient-to-br from-white/[0.035] to-transparent opacity-100',
                        )}
                    />

                    {/* Astra signal motif */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute top-1/2',
                            'flex -translate-y-1/2 items-center gap-[3px]',
                            'transition-all duration-300 ease-out',
                            isChecked
                                ? 'left-[9px]'
                                : 'right-[9px]',
                        )}
                    >
            <span
                className={cn(
                    'h-[3px] w-[3px] rounded-full',
                    'bg-[#7de3ff]',
                    'transition-opacity duration-300',
                    isChecked ? 'opacity-65' : 'opacity-50',
                )}
            />

            <span
                className={cn(
                    'h-[5px] w-[5px] rounded-full',
                    'bg-[#7de3ff]',
                    'transition-all duration-300',
                    isChecked ? 'opacity-100' : 'opacity-80',
                )}
            />

            <span
                className={cn(
                    'h-[3px] w-[3px] rounded-full',
                    'bg-[#7de3ff]',
                    'transition-opacity duration-300',
                    isChecked ? 'opacity-65' : 'opacity-50',
                )}
            />
          </span>

                    {/* Moving Astra logo */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute left-[3px] top-[3px]',
                            'z-10 flex h-[28px] w-[28px]',
                            'items-center justify-center rounded-full',

                            // Dark logo background instead of white
                            'bg-[#151D35]',
                            'shadow-[0_1px_4px_rgba(0,0,0,0.3)]',

                            // Subtle purple tint
                            'transition-[transform,background-color,box-shadow]',
                            'duration-300',
                            'ease-[cubic-bezier(0.2,0.8,0.2,1)]',

                            isChecked && [
                                'translate-x-[30px]',
                                'bg-[#29236F]',
                                'shadow-[0_1px_5px_rgba(20,12,80,0.4)]',
                            ],

                            'motion-reduce:transition-none',
                        )}
                    >
            <img
                src={AstraLogo}
                alt=""
                draggable={false}
                className={cn(
                    'h-[23px] w-[23px] object-contain',
                    'transition-transform duration-300',
                    'ease-out',
                )}
            />
          </span>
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
