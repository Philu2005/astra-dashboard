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
                        // Compact footprint, with more visual depth built into the track.
                        'group/switch relative isolate inline-flex h-[30px] w-[54px] shrink-0',
                        'items-center rounded-full p-[3px] overflow-hidden',
                        'border border-white/[0.075] outline-none',
                        'transition-[background-color,border-color,box-shadow,filter] duration-[320ms]',
                        'ease-[cubic-bezier(0.2,0.8,0.2,1)]',
                        'focus-visible:shadow-[0_0_0_2px_rgba(125,227,255,0.2),inset_0_1px_2px_rgba(0,0,0,0.35)]',
                        !isChecked && [
                            'bg-[#20283A] border-white/[0.075]',
                            'shadow-[inset_0_2px_4px_rgba(0,0,0,0.48),inset_0_-1px_0_rgba(255,255,255,0.045),0_1px_2px_rgba(0,0,0,0.22)]',
                            'hover:bg-[#273248] hover:border-white/[0.12]',
                        ],
                        isChecked && [
                            'bg-[#403BA8] border-[#817BFF]/40',
                            'shadow-[inset_0_2px_4px_rgba(22,16,83,0.4),inset_0_-1px_0_rgba(255,255,255,0.1),0_1px_7px_rgba(75,70,200,0.22)]',
                            'hover:bg-[#4A45B9]',
                        ],
                        'disabled:cursor-not-allowed disabled:opacity-45',
                        'motion-reduce:transition-none',
                    )}
                >
                    {/* Recessed inner channel: layered edge highlights create a machined track. */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-[2px] rounded-full',
                            'border transition-all duration-300',
                            isChecked
                                ? 'border-[#B3AEFF]/15 bg-[linear-gradient(180deg,rgba(18,16,63,0.14),rgba(255,255,255,0.035))]'
                                : 'border-black/15 bg-[linear-gradient(180deg,rgba(0,0,0,0.18),rgba(255,255,255,0.025))]',
                        )}
                    />

                    {/* Soft directional sheen, restrained to the dashboard palette. */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300',
                            isChecked
                                ? 'bg-[linear-gradient(115deg,rgba(255,255,255,0.12),transparent_48%),radial-gradient(ellipse_at_82%_50%,rgba(125,227,255,0.24),transparent_44%)] opacity-100'
                                : 'bg-[linear-gradient(115deg,rgba(255,255,255,0.07),transparent_52%),radial-gradient(ellipse_at_18%_50%,rgba(125,227,255,0.08),transparent_45%)] opacity-90',
                        )}
                    />

                    {/* Small engraved status ticks in the exposed end of the rail. */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute right-[9px] top-1/2 flex -translate-y-1/2 items-center gap-[2px]',
                            'transition-all duration-300',
                            isChecked
                                ? 'translate-x-0 opacity-100'
                                : 'translate-x-1 opacity-0',
                        )}
                    >
                        <span className="h-[2px] w-[2px] rounded-full bg-[#DDFBFF]/75 shadow-[0_0_3px_rgba(125,227,255,0.8)]" />
                        <span className="h-[2px] w-[5px] rounded-full bg-[#7DE3FF] shadow-[0_0_4px_rgba(125,227,255,0.75)]" />
                        <span className="h-[2px] w-[2px] rounded-full bg-[#DDFBFF]/60" />
                    </span>
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none absolute left-[10px] top-1/2 h-[3px] w-[3px] -translate-y-1/2 rounded-full',
                            'bg-[#8794AE] shadow-[0_0_3px_rgba(135,148,174,0.45)] transition-all duration-200',
                            isChecked ? 'scale-50 opacity-0' : 'scale-100 opacity-80',
                        )}
                    />

                    {/* Sliding precision thumb. Two inset rings and a center mark give it depth at small size. */}
                    <span
                        aria-hidden="true"
                        className={cn(
                            'pointer-events-none relative z-10 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full',
                            'border transition-[transform,background-color,border-color,box-shadow] duration-[390ms]',
                            'ease-[cubic-bezier(0.22,0.85,0.25,1.18)]',
                            isChecked && 'translate-x-[24px]',
                            !isChecked && [
                                'translate-x-0 border-white/65',
                                'bg-[linear-gradient(145deg,#F7F9FD_0%,#D5DCE9_48%,#AEBBD0_100%)]',
                                'shadow-[0_2px_4px_rgba(0,0,0,0.38),inset_0_1px_1px_rgba(255,255,255,1),inset_0_-1px_2px_rgba(70,84,112,0.3)]',
                            ],
                            isChecked && [
                                'border-white/80',
                                'bg-[linear-gradient(145deg,#FFFFFF_0%,#E5FAFF_52%,#B9EAF5_100%)]',
                                'shadow-[0_2px_5px_rgba(0,0,0,0.34),0_0_8px_rgba(125,227,255,0.38),inset_0_1px_1px_white,inset_0_-1px_2px_rgba(65,132,153,0.2)]',
                            ],
                            'group-active/switch:scale-[0.92]',
                            'motion-reduce:transition-none',
                        )}
                    >
                        {/* Metallic inner bevel */}
                        <span
                            className={cn(
                                'absolute inset-[2.5px] rounded-full border transition-colors duration-300',
                                isChecked
                                    ? 'border-[#6BCDE2]/55'
                                    : 'border-[#8D9AB1]/45',
                            )}
                        />
                        {/* OFF: recessed center. ON: illuminated Astra signal glyph. */}
                        <span
                            className={cn(
                                'absolute h-[6px] w-[6px] rounded-full transition-all duration-200',
                                isChecked
                                    ? 'scale-50 bg-[#4B46C8] opacity-0'
                                    : 'scale-100 bg-[#66758F] opacity-90 shadow-[inset_0_1px_1px_rgba(0,0,0,0.25)]',
                            )}
                        />
                        <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            className={cn(
                                'relative h-[14px] w-[14px] transition-all duration-300',
                                isChecked
                                    ? 'rotate-0 scale-100 opacity-100'
                                    : 'rotate-[-35deg] scale-75 opacity-0',
                            )}
                        >
                            <path
                                d="M1.8 8h2.3l1.45-2.75L8 10.9l1.55-2.9h4.65"
                                stroke="#4B46C8"
                                strokeWidth="1.45"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <circle
                                cx="14.1"
                                cy="8"
                                r="0.85"
                                fill="#35BFE0"
                                className="drop-shadow-[0_0_2px_rgba(53,191,224,0.8)]"
                            />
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
