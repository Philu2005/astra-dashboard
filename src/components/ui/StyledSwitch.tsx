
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
                        // Switch track
                        'relative inline-flex h-6 w-[42px] shrink-0 items-center',
                        'rounded-full border outline-none',

                        // Minimal appearance
                        'transition-colors duration-200 ease-in-out',

                        // OFF
                        !isChecked && [
                            'border-white/[0.10]',
                            'bg-[#30364a]',
                            'hover:bg-[#394158]',
                        ],

                        // ON – Astra Purple
                        isChecked && [
                            'border-[#6b63df]',
                            'bg-[#6259d6]',
                            'hover:bg-[#7067e5]',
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
          <span
              aria-hidden="true"
              className={cn(
                  'pointer-events-none absolute left-[3px] top-[3px]',
                  'h-[18px] w-[18px] rounded-full',
                  'bg-white',
                  'shadow-[0_1px_3px_rgba(0,0,0,0.22)]',
                  'transition-transform duration-200 ease-in-out',
                  isChecked && 'translate-x-[18px]',
                  'motion-reduce:transition-none',
              )}
          />
                </button>

                {(label || hint || error) && (
                    <label
                        htmlFor={switchId}
                        className={cn(
                            'flex min-w-0 flex-col justify-center gap-0.5',
                            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                        )}
                    >
                        {label && (
                            <span className="text-[13px] font-medium leading-[18px] text-[#dce3f7]">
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
