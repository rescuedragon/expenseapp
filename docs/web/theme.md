## Theme Provider (App)

The application includes a simple theme context to toggle light/dark mode.

Exports: `ThemeProvider`, `useTheme` from `apps/web/components/ThemeProvider`.

### Setup
Wrap your app:
```tsx
import { ThemeProvider } from '@/components/ThemeProvider';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html>
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

### Usage
```tsx
import { useTheme } from '@/components/ThemeProvider';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      Switch to {theme === 'dark' ? 'light' : 'dark'}
    </button>
  );
}
```

Notes:
- The current theme is persisted to `localStorage` and applied via `data-theme` attribute on `<html>`.