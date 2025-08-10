import React from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
}

export const Select: React.FC<SelectProps> = ({ label, options, id, className = '', ...props }) => {
  const selectId = id || `select-${Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className={['flex flex-col gap-1', className].join(' ')}>
      <label htmlFor={selectId} className="text-sm text-white/90">
        {label}
      </label>
      <select
        id={selectId}
        className="rounded-md bg-white/10 px-3 py-2 text-white outline-none ring-1 ring-white/15 focus:ring-2 focus:ring-[var(--color-primary-500)]"
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="text-black">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Select;
