import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'success' | 'warning' | 'error';
}

const toneToClasses = {
  neutral: 'bg-white/10 text-white',
  success: 'bg-[var(--color-success)]/20 text-[var(--color-success)]',
  warning: 'bg-[var(--color-warning)]/20 text-[var(--color-warning)]',
  error: 'bg-[var(--color-error)]/20 text-[var(--color-error)]',
} as const;

export const Badge: React.FC<BadgeProps> = ({ tone = 'neutral', className = '', children, ...props }) => {
  return (
    <span
      {...props}
      className={[
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-white/10',
        toneToClasses[tone],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  );
};

export default Badge;
