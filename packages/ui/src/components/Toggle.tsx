import React from 'react';

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
}

export const Toggle: React.FC<ToggleProps> = ({ checked, onChange, label }) => {
  const id = `toggle-${Math.random().toString(36).slice(2, 8)}`;
  return (
    <label htmlFor={id} className="inline-flex items-center gap-2 cursor-pointer select-none text-white">
      {label ? <span className="text-sm">{label}</span> : null}
      <span className="relative inline-flex h-6 w-10 items-center rounded-full bg-white/20 p-0.5 ring-1 ring-white/10">
        <input
          id={id}
          type="checkbox"
          className="sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          role="switch"
          aria-checked={checked}
        />
        <span
          className={[
            'inline-block h-5 w-5 transform rounded-full bg-white transition-transform',
            checked ? 'translate-x-4' : 'translate-x-0',
          ].join(' ')}
        />
      </span>
    </label>
  );
};

export default Toggle;
