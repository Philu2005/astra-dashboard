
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
                        // Main track
                        'relative isolate inline-flex h-[34px] w-[64px]',
                        'shrink-0 items-center rounded-full',
                        'border p-[3px] outline-none',
                        'overflow-hidden',

                        // Smooth background transition
                        'transition-[background-color,border-color]',
                        'duration-300 ease-in-out',

                        // OFF
                        !isChecked && [
                            'border-[#46516B]',
                            'bg-[#202A40]',
                            'hover:bg-[#27334C]',
                        ],

                        // ON
                        isChecked && [
                            'border-[#625CE0]',
                            'bg-[#4b46c8]',
                            'hover:bg-[#554FD4]',
                        ],

                        // Focus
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
                    {/* Astra signal line */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute top-1/2',
                            'h-[3px] w-[17px] -translate-y-1/2',
                            'rounded-full bg-[#7de3ff]',
                            'transition-all duration-300 ease-in-out',
                            isChecked
                                ? 'left-[9px] opacity-90'
                                : 'right-[9px] opacity-70',
                        )}
                    />

                    {/* Moving Astra logo */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute left-[3px]',
                            'top-[3px] z-10',
                            'flex h-[26px] w-[26px] items-center justify-center',
                            'rounded-full bg-[#F4F7FF]',
                            'border border-white/80',
                            'shadow-[0_1px_3px_rgba(0,0,0,0.22)]',
                            'transition-transform duration-300',
                            'ease-[cubic-bezier(0.2,0.8,0.2,1)]',
                            isChecked && 'translate-x-[30px]',
                            'motion-reduce:transition-none',
                        )}
                    >
            <img
                src={AstraLogo}
                alt=""
                draggable={false}
                className="h-[19px] w-[19px] object-contain"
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
