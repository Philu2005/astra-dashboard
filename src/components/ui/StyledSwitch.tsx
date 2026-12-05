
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
                        'relative inline-flex h-[30px] w-[56px] shrink-0',
                        'items-center rounded-full border',
                        'outline-none overflow-hidden',

                        // Smooth state transition
                        'transition-colors duration-250 ease-in-out',

                        // OFF
                        !isChecked && [
                            'border-[#454b5e]',
                            'bg-[#30364a]',
                            'hover:bg-[#394158]',
                        ],

                        // ON
                        isChecked && [
                            'border-[#7169e5]',
                            'bg-[#6259d6]',
                            'hover:bg-[#6c63df]',
                        ],

                        // Focus
                        'focus-visible:ring-2',
                        'focus-visible:ring-[#8179ef]/70',
                        'focus-visible:ring-offset-2',
                        'focus-visible:ring-offset-[#0f1220]',

                        // Disabled
                        'disabled:cursor-not-allowed',
                        'disabled:opacity-40',

                        'motion-reduce:transition-none',
                    )}
                >
                    {/* OFF symbol */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'absolute right-[10px]',
                            'flex items-center justify-center',
                            'text-[#aeb6ca]',
                            'transition-all duration-200 ease-out',
                            isChecked
                                ? 'translate-x-1 opacity-0'
                                : 'translate-x-0 opacity-100',
                        )}
                    >
            <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
            >
              <path
                  d="M3.5 8H12.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
              />
            </svg>
          </span>

                    {/* ON symbol */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'absolute left-[10px]',
                            'flex items-center justify-center',
                            'text-white',
                            'transition-all duration-200 ease-out',
                            isChecked
                                ? 'translate-x-0 opacity-100'
                                : '-translate-x-1 opacity-0',
                        )}
                    >
            <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
            >
              <path
                  d="M3.5 8.2L6.5 11.1L12.5 4.9"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
              />
            </svg>
          </span>

                    {/* Switch knob */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute left-[3px]',
                            'top-[3px] h-[22px] w-[22px]',
                            'rounded-full bg-white',
                            'shadow-[0_1px_3px_rgba(0,0,0,0.22)]',
                            'transition-transform duration-250',
                            'ease-[cubic-bezier(0.2,0.8,0.2,1)]',
                            isChecked && 'translate-x-[26px]',
                            'motion-reduce:transition-none',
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
