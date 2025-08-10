## UI Tokens

Package export: `tokens` and `Tokens` type from `@expenseapp/ui`.

### Structure
```ts
import { tokens, type Tokens } from '@expenseapp/ui';

// tokens.colors.primary[500]
// tokens.spacing.md
// tokens.radius.lg
// tokens.typography.fontFamily
// tokens.shadows.md
// tokens.motion.fast
```

### Applying tokens to CSS variables
Components use CSS variables like `--color-primary-600` and `--shadow-md`.
Set these once (e.g., in your app layout) using values from `tokens`:

```tsx
// app/providers.tsx or _app.tsx
import { tokens } from '@expenseapp/ui';

export function DesignSystemVars() {
  const style: React.CSSProperties = {
    // colors
    ['--color-primary-400' as any]: tokens.colors.primary[400],
    ['--color-primary-500' as any]: tokens.colors.primary[500],
    ['--color-primary-600' as any]: tokens.colors.primary[600],
    ['--color-success' as any]: tokens.colors.success,
    ['--color-warning' as any]: tokens.colors.warning,
    ['--color-error' as any]: tokens.colors.error,
    ['--color-surface' as any]: tokens.colors.surface,
    // shadows
    ['--shadow-sm' as any]: tokens.shadows.sm,
    ['--shadow-md' as any]: tokens.shadows.md,
    ['--shadow-lg' as any]: tokens.shadows.lg,
  };
  return <div style={style} />;
}
```

Place `DesignSystemVars` near the root so all components inherit the variables. You can also switch themes by toggling different sets of values.

### Using tokens directly
```tsx
const spacing = tokens.spacing.lg; // 16
<div style={{ padding: tokens.spacing.xl }} />
```