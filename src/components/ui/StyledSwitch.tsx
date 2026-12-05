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
                    'inline-flex min-w-0 items-center gap-2.5',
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
                        // Compact 44 × 24 control, sized for Astra settings rows.
                        'group/switch relative isolate inline-flex h-[24px] w-[44px] shrink-0',
                        'items-center rounded-full p-[3px] overflow-hidden',
                        'border border-white/[0.055] outline-none',
                        'transition-[background-color,border-color,box-shadow] duration-[280ms]',
                        'ease-[cubic-bezier(0.2,0.8,0.2,1)]',
                        'focus-visible:shadow-[0_0_0_2px_rgba(125,227,255,0.22)]',
                        !isChecked && [
                            'bg-[#222A3B] border-white/[0.075]',
                            'shadow-[inset_0_1px_3px_rgba(0,0,0,0.38),0_1px_1px_rgba(255,255,255,0.025)]',
                            'hover:bg-[#293248] hover:border-white/[0.11]',
                        ],
                        isChecked && [
                            'bg-[#4B46C8] border-[#817BFF]/35',
                            'shadow-[inset_0_1px_3px_rgba(24,18,91,0.28),0_1px_5px_rgba(75,70,200,0.2)]',
                            'hover:bg-[#554FD2]',
                        ],
                        'disabled:cursor-not-allowed disabled:opacity-45',
                        'motion-reduce:transition-none',
                    )}
                >
                    {/* Restrained track sheen, matching the dashboard's subtle surfaces. */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300',
                            isChecked
                                ? 'bg-[linear-gradient(115deg,rgba(255,255,255,0.12),transparent_58%),radial-gradient(circle_at_82%_50%,rgba(125,227,255,0.22),transparent_42%)] opacity-100'
                                : 'bg-[linear-gradient(115deg,rgba(255,255,255,0.055),transparent_58%)] opacity-80',
                        )}
                    />

                    {/* Tiny state marks sit in the free side of the track. */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute right-[7px] top-1/2 flex -translate-y-1/2 items-center gap-[2px]',
                            'transition-all duration-300',
                            isChecked
                                ? 'translate-x-0 opacity-100'
                                : 'translate-x-1 opacity-0',
                        )}
                    >
                        <span className="h-[2px] w-[2px] rounded-full bg-[#D9FAFF]/75" />
                        <span className="h-[2px] w-[5px] rounded-full bg-[#7DE3FF]" />
                    </span>
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute left-[8px] top-1/2 h-[3px] w-[3px] -translate-y-1/2 rounded-full',
                            'bg-[#8995B5] transition-all duration-200',
                            isChecked ? 'scale-50 opacity-0' : 'scale-100 opacity-70',
                        )}
                    />

                    {/* Small, polished thumb with a distinct but quiet ON glyph. */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none relative z-10 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full',
                            'transition-[transform,background-color,box-shadow] duration-[360ms]',
                            'ease-[cubic-bezier(0.22,0.85,0.25,1.18)]',
                            isChecked && 'translate-x-[20px]',
                            !isChecked && [
                                'translate-x-0',
                                'bg-[linear-gradient(145deg,#F1F4FA_0%,#C4CDDD_100%)]',
                                'shadow-[0_1px_3px_rgba(0,0,0,0.34),inset_0_1px_1px_rgba(255,255,255,0.95),inset_0_-1px_1px_rgba(76,89,116,0.2)]',
                            ],
                            isChecked && [
                                'bg-[linear-gradient(145deg,#FFFFFF_0%,#DDF9FF_100%)]',
                                'shadow-[0_1px_4px_rgba(0,0,0,0.28),0_0_7px_rgba(125,227,255,0.3),inset_0_1px_1px_white]',
                            ],
                            'group-active/switch:scale-[0.92]',
                            'motion-reduce:transition-none',
                        )}
                    >
                        <span
                            className={cn(
                                'absolute h-[5px] w-[5px] rounded-full transition-all duration-200',
                                isChecked
                                    ? 'scale-50 bg-[#4B46C8] opacity-0'
                                    : 'scale-100 bg-[#697792] opacity-75',
                            )}
                        />
                        <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            className={cn(
                                'relative h-[12px] w-[12px] transition-all duration-300',
                                isChecked
                                    ? 'rotate-0 scale-100 opacity-100'
                                    : 'rotate-[-35deg] scale-75 opacity-0',
                            )}
                        >
                            <path
                                d="M2 8h2.1l1.4-2.7L7.7 11l1.5-2.7H14"
                                stroke="#4B46C8"
                                strokeWidth="1.45"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <circle cx="13.8" cy="8" r="0.8" fill="#35BFE0" />
                        </svg>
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
