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
        'border-[#625DE0] bg-[#4B46C8] text-white',
        'shadow-[0_1px_2px_rgba(0,0,0,0.12),0_2px_8px_rgba(75,70,200,0.12)]',
        'hover:border-[#7771EB] hover:bg-[#5752D4]',
        'hover:shadow-[0_2px_10px_rgba(75,70,200,0.2)]',
        'active:border-[#514BC0] active:bg-[#403BAF] active:shadow-none',
    ].join(' '),

    secondary: [
        'border-[#303951] bg-[#171C2D] text-[#DCE3F7]',
        'shadow-[0_1px_2px_rgba(0,0,0,0.12)]',
        'hover:border-[#55518E] hover:bg-[#1D2338] hover:text-white',
        'hover:shadow-[0_2px_8px_rgba(0,0,0,0.14)]',
        'active:border-[#45416F] active:bg-[#14192A] active:shadow-none',
    ].join(' '),

    ghost: [
        'border-transparent bg-transparent text-[#C8D1EA]',
        'hover:border-[#7771F0]/15 hover:bg-[#4B46C8]/10 hover:text-white',
        'active:bg-[#4B46C8]/15',
    ].join(' '),

    danger: [
        'border-[#A93645] bg-[#A83242] text-white',
        'shadow-[0_1px_2px_rgba(0,0,0,0.12)]',
        'hover:border-[#C34A59] hover:bg-[#B83A4A]',
        'hover:shadow-[0_2px_8px_rgba(184,58,74,0.16)]',
        'active:border-[#96303D] active:bg-[#922B39] active:shadow-none',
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
                    'relative inline-flex w-fit shrink-0 flex-row flex-nowrap items-center justify-center',
                    'overflow-hidden whitespace-nowrap border font-medium select-none',
                    'transition-[background-color,border-color,box-shadow,color,transform] duration-150',
                    'ease-out',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7DE3FF]/35',
                    'focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F1220]',
                    'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
                    'motion-reduce:transition-none',
                    sizeClasses[size],
                    variantClasses[variant],
                    className,
                )}
                {...props}
            >
                {loading ? (
                    <svg
                        className="h-4 w-4 shrink-0 animate-spin"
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
                    <span className="pointer-events-none min-w-0 truncate">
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
