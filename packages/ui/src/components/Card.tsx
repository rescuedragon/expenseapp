import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Card: React.FC<CardProps> = ({ className = '', children, ...props }) => {
  return (
    <div
      {...props}
      className={[
        'rounded-xl bg-white/5 shadow-[var(--shadow-md)] ring-1 ring-white/10 backdrop-blur-sm p-4 text-white',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
};

export default Card;
