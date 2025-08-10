import React from 'react';

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  onRemove?: () => void;
}

export const Tag: React.FC<TagProps> = ({ onRemove, className = '', children, ...props }) => {
  return (
    <span
      {...props}
      className={[
        'inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-xs text-white ring-1 ring-white/10',
        className,
      ].join(' ')}
    >
      {children}
      {onRemove ? (
        <button
          type="button"
          aria-label="Remove tag"
          className="ml-1 rounded-full p-0.5 hover:bg-white/20"
          onClick={onRemove}
        >
          ×
        </button>
      ) : null}
    </span>
  );
};

export default Tag;
