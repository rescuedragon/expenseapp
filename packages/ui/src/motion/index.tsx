import React from 'react';

export interface MotionProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'fade' | 'slide';
  delayMs?: number;
}

export const Motion: React.FC<MotionProps> = ({ variant = 'fade', delayMs = 0, style, children, ...props }) => {
  const base: React.CSSProperties = {
    transition: 'all 180ms ease-out',
    transitionDelay: `${delayMs}ms`,
  };

  const variants: Record<string, React.CSSProperties> = {
    fade: { opacity: 1 },
    slide: { opacity: 1, transform: 'translateY(0)' },
  };

  const initial: Record<string, React.CSSProperties> = {
    fade: { opacity: 0 },
    slide: { opacity: 0, transform: 'translateY(8px)' },
  };

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    const t = setTimeout(() => setMounted(true), 10);
    return () => clearTimeout(t);
  }, []);

  const current = mounted ? variants[variant] : initial[variant];
  return (
    <div {...props} style={{ ...base, ...current, ...style }}>
      {children}
    </div>
  );
};

export default Motion;
