'use client';
import React from 'react';

type Theme = 'light' | 'dark';

const THEME_KEY = 'expenseapp-theme';

export const ThemeContext = React.createContext<{
  theme: Theme;
  setTheme: (t: Theme) => void;
}>({ theme: 'dark', setTheme: () => {} });

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = React.useState<Theme>('dark');

  React.useEffect(() => {
    const stored = (typeof window !== 'undefined' && (localStorage.getItem(THEME_KEY) as Theme)) || null;
    const initial = stored || 'dark';
    setTheme(initial);
    document.documentElement.setAttribute('data-theme', initial);
  }, []);

  const update = React.useCallback((t: Theme) => {
    setTheme(t);
    if (typeof window !== 'undefined') {
      localStorage.setItem(THEME_KEY, t);
    }
    document.documentElement.setAttribute('data-theme', t);
  }, []);

  return <ThemeContext.Provider value={{ theme, setTheme: update }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => React.useContext(ThemeContext);
