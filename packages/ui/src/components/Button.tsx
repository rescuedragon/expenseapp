import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const variantToClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--color-primary-600)] hover:bg-[var(--color-primary-700)] text-white focus:ring-[var(--color-primary-400)]',
  secondary: 'bg-white/10 hover:bg-white/15 text-white focus:ring-white/40',
  ghost: 'bg-transparent hover:bg-white/10 text-white focus:ring-white/40',
};

const sizeToClasses: Record<ButtonSize, string> = {
  sm: 'text-sm px-3 py-1.5',
  md: 'text-sm px-4 py-2',
  lg: 'text-base px-5 py-2.5',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  className = '',
  children,
  ...props
}) => {
  const isDisabled = disabled || isLoading;
  return (
    <button
      {...props}
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface)]',
        variantToClasses[variant],
        sizeToClasses[size],
        isDisabled ? 'opacity-60 cursor-not-allowed' : '',
        className,
      ].join(' ')}
      aria-busy={isLoading || undefined}
    >
      {isLoading ? (
        <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
      ) : null}
      <span>{children}</span>
    </button>
  );
};

export default Button;
