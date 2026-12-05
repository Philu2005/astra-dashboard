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
            type: _type,
            role: _role,
            'aria-checked': _ariaChecked,
            'aria-describedby': ariaDescribedBy,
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
        const describedBy =
            [ariaDescribedBy, hint || error ? descriptionId : undefined]
                .filter(Boolean)
                .join(' ') || undefined;

        const setValue = (next: boolean) => {
            if (disabled || next === isChecked) return;

            if (!isControlled) setInternal(next);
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
                    aria-describedby={describedBy}
                    disabled={disabled}
                    data-state={isChecked ? 'checked' : 'unchecked'}
                    onClick={(event) => {
                        onClick?.(event);
                        if (!event.defaultPrevented) setValue(!isChecked);
                    }}
                    onKeyDown={(event) => {
                        onKeyDown?.(event);
                        if (event.defaultPrevented) return;

                        if (event.key === 'ArrowLeft') {
                            event.preventDefault();
                            setValue(false);
                        } else if (event.key === 'ArrowRight') {
                            event.preventDefault();
                            setValue(true);
                        }
                    }}
                    className={cn(
                        'group/switch relative isolate inline-flex h-[38px] w-[72px] shrink-0',
                        'items-center rounded-full p-[4px] text-left',
                        'overflow-hidden border-0 outline-none',
                        'transition-[background-color,box-shadow,opacity] duration-500',
                        'ease-[cubic-bezier(0.22,1,0.36,1)]',
                        'focus:outline-none focus-visible:outline-none',
                        // A soft keyboard-only halo, not a hard outline or border.
                        'focus-visible:shadow-[0_0_0_3px_rgba(125,227,255,0.13),inset_0_1px_2px_rgba(0,0,0,0.24)]',
                        !isChecked && [
                            'bg-[#20283A]',
                            'shadow-[inset_0_2px_5px_rgba(0,0,0,0.34),inset_0_-1px_1px_rgba(255,255,255,0.035),0_1px_2px_rgba(0,0,0,0.12)]',
                            'hover:bg-[#273248]',
                        ],
                        isChecked && [
                            'bg-[#4943B8]',
                            'shadow-[inset_0_2px_5px_rgba(24,18,91,0.28),inset_0_-1px_1px_rgba(255,255,255,0.09),0_2px_12px_rgba(75,70,200,0.18)]',
                            'hover:bg-[#514BC6]',
                        ],
                        'disabled:cursor-not-allowed disabled:opacity-45',
                        'motion-reduce:transition-none',
                    )}
                >
                    {/* Track atmosphere */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-0 rounded-full',
                            'transition-opacity duration-500',
                            isChecked
                                ? 'bg-[radial-gradient(ellipse_at_72%_50%,rgba(125,227,255,0.24),transparent_48%),linear-gradient(115deg,rgba(255,255,255,0.07),transparent_52%)] opacity-100'
                                : 'bg-[radial-gradient(ellipse_at_25%_50%,rgba(125,227,255,0.08),transparent_48%),linear-gradient(115deg,rgba(255,255,255,0.045),transparent_52%)] opacity-80',
                        )}
                    />

                    {/* Fine energy marks, revealed on ON */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute right-[12px] top-1/2 flex -translate-y-1/2 items-center gap-[3px]',
                            'transition-all duration-500 ease-out',
                            isChecked
                                ? 'translate-x-0 opacity-100'
                                : 'translate-x-1 opacity-0',
                        )}
                    >
                        <span className="h-[2px] w-[3px] rounded-full bg-[#B9F4FF]/70" />
                        <span className="h-[2px] w-[6px] rounded-full bg-[#7DE3FF]" />
                        <span className="h-[2px] w-[3px] rounded-full bg-[#B9F4FF]/70" />
                    </span>

                    {/* OFF-state quiet indicator */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute left-[13px] top-1/2 h-[4px] w-[4px] -translate-y-1/2 rounded-full',
                            'bg-[#8290AA] transition-all duration-300',
                            isChecked ? 'scale-50 opacity-0' : 'scale-100 opacity-70',
                        )}
                    />

                    {/* Moving control */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none relative z-10 flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full',
                            'will-change-transform',
                            'transition-[transform,background-color,box-shadow] duration-[560ms]',
                            'ease-[cubic-bezier(0.2,0.9,0.25,1.25)]',
                            isChecked && 'translate-x-[34px]',
                            !isChecked && [
                                'translate-x-0',
                                'bg-[linear-gradient(145deg,#F0F3FA_0%,#B9C4D8_100%)]',
                                'shadow-[0_2px_5px_rgba(0,0,0,0.28),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_2px_rgba(67,82,111,0.22)]',
                            ],
                            isChecked && [
                                'bg-[linear-gradient(145deg,#FFFFFF_0%,#D9F9FF_100%)]',
                                'shadow-[0_2px_7px_rgba(0,0,0,0.24),0_0_13px_rgba(125,227,255,0.34),inset_0_1px_1px_rgba(255,255,255,1),inset_0_-1px_2px_rgba(63,118,145,0.16)]',
                            ],
                            'group-active/switch:scale-[0.94]',
                            'motion-reduce:transition-none',
                        )}
                    >
                        {/* Abstract status glyph: quiet core OFF, energized pulse ON */}
                        <span
                            className={cn(
                                'absolute h-[9px] w-[9px] rounded-full transition-all duration-300',
                                isChecked
                                    ? 'scale-[0.55] bg-[#4B46C8] opacity-0'
                                    : 'scale-100 bg-[#66748F] opacity-80',
                            )}
                        />
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className={cn(
                                'relative h-[18px] w-[18px] transition-all duration-500',
                                isChecked
                                    ? 'rotate-0 scale-100 opacity-100'
                                    : 'rotate-[-35deg] scale-75 opacity-0',
                            )}
                        >
                            <path
                                d="M3.5 12h3.2l2.1-4.1 3.2 8.2 2.2-4.1h6.3"
                                stroke="#4B46C8"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <circle cx="20.5" cy="12" r="1.15" fill="#35BFE0" />
                        </svg>
                        <span
                            className={cn(
                                'absolute inset-[3px] rounded-full border transition-all duration-500',
                                isChecked
                                    ? 'scale-100 border-[#7DE3FF]/35 opacity-100'
                                    : 'scale-75 border-transparent opacity-0',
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
                                    'text-[13px] font-medium leading-[18px] text-[#DCE3F7]',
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
                                    error ? 'text-red-400' : 'text-[#8995B5]',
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
