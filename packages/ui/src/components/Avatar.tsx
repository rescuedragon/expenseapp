import React from 'react';

export interface AvatarProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  name?: string;
  size?: number;
}

export const Avatar: React.FC<AvatarProps> = ({ name, src, size = 40, className = '', ...props }) => {
  const initials = (name || '')
    .split(' ')
    .filter(Boolean)
    .map((s) => s[0]?.toUpperCase())
    .slice(0, 2)
    .join('');
  const dimension = { width: size, height: size } as const;
  return src ? (
    <img
      alt={name || 'avatar'}
      src={src}
      {...dimension}
      className={[`rounded-full object-cover`, className].join(' ')}
      {...props}
    />
  ) : (
    <div
      aria-label={name || 'avatar'}
      {...dimension}
      className={['rounded-full bg-white/10 text-white flex items-center justify-center', className].join(' ')}
    >
      <span className="text-sm">{initials || '?'}</span>
    </div>
  );
};

export default Avatar;
