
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
                        // Exact track geometry
                        'group relative isolate inline-flex',
                        'h-[36px] w-[68px] shrink-0',
                        'items-center rounded-full',
                        'overflow-hidden outline-none',

                        // Track surface
                        'transition-[background-color,box-shadow]',
                        'duration-[420ms] ease-in-out',

                        // OFF
                        !isChecked && [
                            'bg-[#202A40]',
                            'shadow-[inset_0_2px_5px_rgba(0,0,0,0.28)]',
                            'hover:bg-[#27334C]',
                        ],

                        // ON
                        isChecked && [
                            'bg-[#4b46c8]',
                            'shadow-[inset_0_2px_5px_rgba(23,16,92,0.25)]',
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
                            'rounded-full transition-opacity duration-300',
                            isChecked
                                ? 'bg-gradient-to-br from-[#A9A3FF]/10 via-transparent to-[#29228C]/20'
                                : 'bg-gradient-to-br from-[#91B8E9]/[0.07] via-transparent to-black/[0.12]',
                        )}
                    />

                    {/* Animated signal trail */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute top-1/2',
                            'flex -translate-y-1/2 items-center gap-[3px]',
                            'transition-all duration-[420ms]',
                            'ease-[cubic-bezier(0.22,1,0.36,1)]',

                            // The trail always stays opposite to the logo
                            isChecked ? 'left-[39px]' : 'left-[39px]',
                        )}
                    >
            <span
                className={cn(
                    'h-[2px] rounded-full bg-[#7de3ff]',
                    'transition-all duration-300',
                    isChecked ? 'w-[7px] opacity-35' : 'w-[5px] opacity-45',
                )}
            />

            <span
                className={cn(
                    'h-[3px] rounded-full bg-[#7de3ff]',
                    'transition-all duration-300 delay-[35ms]',
                    isChecked ? 'w-[11px] opacity-70' : 'w-[8px] opacity-65',
                )}
            />

            <span
                className={cn(
                    'h-[2px] rounded-full bg-[#7de3ff]',
                    'transition-all duration-300 delay-[70ms]',
                    isChecked ? 'w-[5px] opacity-40' : 'w-[3px] opacity-30',
                )}
            />
          </span>

                    {/* Small secondary signal detail */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute top-[9px]',
                            'h-[3px] w-[3px] rounded-full',
                            'bg-[#7de3ff]',
                            'transition-all duration-300',
                            isChecked
                                ? 'left-[43px] opacity-35'
                                : 'left-[43px] opacity-20',
                        )}
                    />

                    {/* Moving original Astra logo */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute left-[3px] top-[3px]',
                            'z-10 flex h-[30px] w-[30px]',
                            'items-center justify-center',

                            // No circle, no background, no border
                            'bg-transparent',

                            // Smooth spring slide
                            'transition-transform duration-[520ms]',
                            'ease-[cubic-bezier(0.22,1.25,0.36,1)]',
                            'will-change-transform',

                            isChecked && 'translate-x-[32px]',

                            // Subtle press feedback
                            'group-active:scale-[0.94]',
                            'motion-reduce:transition-none',
                        )}
                    >
            <img
                src={AstraLogo}
                alt=""
                draggable={false}
                className={cn(
                    'h-[29px] w-[29px]',
                    'object-contain',
                    'drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]',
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
