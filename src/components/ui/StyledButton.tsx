import React from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface StyledButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
    primary: [
        'border-[#7771F0]/65 text-white',
        'bg-[linear-gradient(180deg,#625DE0_0%,#4B46C8_58%,#403BAF_100%)]',
        'shadow-[inset_0_1px_0_rgba(255,255,255,0.2),inset_0_-1px_0_rgba(24,18,91,0.28),0_2px_5px_rgba(0,0,0,0.2),0_3px_10px_rgba(75,70,200,0.12)]',
        'hover:border-[#938EFF]/75 hover:bg-[linear-gradient(180deg,#706BEB_0%,#554FD2_58%,#4842BD_100%)]',
        'hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),inset_0_-1px_0_rgba(24,18,91,0.22),0_3px_8px_rgba(0,0,0,0.22),0_4px_14px_rgba(75,70,200,0.2)]',
        'active:translate-y-px active:bg-[#403BAF]',
        'active:shadow-[inset_0_2px_4px_rgba(24,18,91,0.28),0_1px_2px_rgba(0,0,0,0.18)]',
    ].join(' '),

    secondary: [
        'border-[#343D58] text-[#DCE3F7]',
        'bg-[linear-gradient(180deg,#1B2032_0%,#151A2B_100%)]',
        'shadow-[inset_0_1px_0_rgba(255,255,255,0.055),inset_0_-1px_0_rgba(0,0,0,0.22),0_1px_2px_rgba(0,0,0,0.16)]',
        'hover:border-[#5A5798]/75 hover:bg-[linear-gradient(180deg,#222840_0%,#191F33_100%)]',
        'hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.075),0_2px_7px_rgba(0,0,0,0.2),0_0_0_1px_rgba(75,70,200,0.06)]',
        'active:translate-y-px active:bg-[#121729]',
        'active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.28)]',
    ].join(' '),

    ghost: [
        'border-transparent text-[#C8D1EA]',
        'bg-transparent shadow-none',
        'hover:border-[#7771F0]/15 hover:bg-[linear-gradient(180deg,rgba(75,70,200,0.12),rgba(75,70,200,0.07))]',
        'hover:text-white hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.045),0_1px_4px_rgba(0,0,0,0.12)]',
        'active:translate-y-px active:bg-[#4B46C8]/15',
    ].join(' '),

    danger: [
        'border-[#D34A59]/65 text-white',
        'bg-[linear-gradient(180deg,#C43B4B_0%,#A92D3B_58%,#922532_100%)]',
        'shadow-[inset_0_1px_0_rgba(255,255,255,0.18),inset_0_-1px_0_rgba(75,12,22,0.28),0_2px_5px_rgba(0,0,0,0.2)]',
        'hover:border-[#E66A77]/75 hover:bg-[linear-gradient(180deg,#D34A59_0%,#B53645_58%,#9F2B39_100%)]',
        'hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_3px_9px_rgba(0,0,0,0.22),0_0_12px_rgba(190,48,65,0.12)]',
        'active:translate-y-px active:bg-[#922532]',
        'active:shadow-[inset_0_2px_4px_rgba(75,12,22,0.32)]',
    ].join(' '),
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: 'h-7 px-2.5 text-[0.8rem] rounded-md gap-1.5',
    md: 'h-8 px-3.5 text-[0.85rem] rounded-md gap-2',
    lg: 'h-10 px-4 text-[0.9rem] rounded-lg gap-2',
};

export const StyledButton = React.forwardRef<
    HTMLButtonElement,
    StyledButtonProps
>(
    (
        {
            className,
            variant = 'secondary',
            size = 'md',
            loading = false,
            disabled,
            leftIcon,
            rightIcon,
            children,
            type = 'button',
            ...props
        },
        ref,
    ) => {
        const isDisabled = disabled || loading;

        const renderIcon = (icon?: React.ReactNode) => {
            if (!icon) return null;

            return (
                <span
                    className={cn(
                        'pointer-events-none inline-flex h-4 w-4 shrink-0 items-center justify-center',
                        '[&>svg]:h-4 [&>svg]:w-4',
                    )}
                    aria-hidden="true"
                >
                    {icon}
                </span>
            );
        };

        return (
            <button
                ref={ref}
                type={type}
                disabled={isDisabled}
                aria-busy={loading || undefined}
                className={cn(
                    // Shared shape, crisp border and deliberately restrained motion.
                    'relative isolate inline-flex w-fit shrink-0 flex-row flex-nowrap items-center justify-center',
                    'overflow-hidden whitespace-nowrap border font-medium select-none',
                    'transition-[background-color,border-color,box-shadow,transform,color] duration-200',
                    'ease-[cubic-bezier(0.2,0.8,0.2,1)]',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7DE3FF]/35',
                    'focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F1220]',
                    'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-55',
                    'motion-reduce:transition-none',
                    sizeClasses[size],
                    variantClasses[variant],
                    className,
                )}
                {...props}
            >
                {/* Soft top-edge sheen gives filled buttons a little material depth. */}
                {variant !== 'ghost' && (
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[inherit] bg-gradient-to-b from-white/[0.055] to-transparent"
                    />
                )}

                {loading ? (
                    <svg
                        className="relative h-4 w-4 shrink-0 animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                    >
                        <circle
                            className="opacity-20"
                            cx="12"
                            cy="12"
                            r="9"
                            stroke="currentColor"
                            strokeWidth="3"
                        />
                        <path
                            className="opacity-90"
                            d="M21 12a9 9 0 0 0-9-9"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                        />
                    </svg>
                ) : (
                    renderIcon(leftIcon)
                )}

                {children != null && children !== false && (
                    <span className="pointer-events-none relative min-w-0 truncate">
                        {children}
                    </span>
                )}

                {!loading && renderIcon(rightIcon)}
            </button>
        );
    },
);

StyledButton.displayName = 'StyledButton';

export default StyledButton;
