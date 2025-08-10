import React from 'react';

export interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const TextInput: React.FC<TextInputProps> = ({
  label,
  id,
  error,
  className = '',
  ...props
}) => {
  const inputId = id || `input-${Math.random().toString(36).slice(2, 8)}`;
  const describedBy = error ? `${inputId}-error` : undefined;
  return (
    <div className={['flex flex-col gap-1', className].join(' ')}>
      <label htmlFor={inputId} className="text-sm text-white/90">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy}
        className="rounded-md bg-white/10 px-3 py-2 text-white placeholder-white/50 outline-none ring-1 ring-white/15 focus:ring-2 focus:ring-[var(--color-primary-500)]"
        {...props}
      />
      {error ? (
        <span id={describedBy} className="text-xs text-[var(--color-error)]">
          {error}
        </span>
      ) : null}
    </div>
  );
};

export default TextInput;
