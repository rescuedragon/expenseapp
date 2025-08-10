import React from 'react';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string; // accessible label
}

export const IconButton: React.FC<IconButtonProps> = ({ label, className = '', children, ...props }) => {
  return (
    <button
      aria-label={label}
      title={label}
      {...props}
      className={[
        'inline-flex items-center justify-center rounded-full p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-[var(--color-surface)] hover:bg-white/10 text-white',
        className,
      ].join(' ')}
    >
      {children}
    </button>
  );
};

export default IconButton;
