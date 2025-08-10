## Motion

A tiny utility component for entry animations.

### API
- `variant`: 'fade' | 'slide' (default 'fade')
- `delayMs`: number (default 0)
- Inherits `div` attributes and style

### Usage
```tsx
import { Motion } from '@expenseapp/ui';

<Motion variant="fade" delayMs={120}>
  <div>Fades in</div>
</Motion>

<Motion variant="slide">
  <div>Slides up</div>
</Motion>
```

### Notes
- On mount, content transitions from initial to target style using a 180ms ease-out transition.