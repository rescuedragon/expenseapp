## UI Components

Install: `@expenseapp/ui`

```tsx
import {
  Button, IconButton, Card, Modal, TextInput, Select, Avatar, Badge, Tag, Toggle, Motion
} from '@expenseapp/ui';
```

### Button
- Props:
  - `variant`: 'primary' | 'secondary' | 'ghost' (default: 'primary')
  - `size`: 'sm' | 'md' | 'lg' (default: 'md')
  - `isLoading`: boolean
  - Inherits `button` attributes
- Example:
```tsx
<Button variant="primary" size="md" onClick={() => alert('clicked')}>Save</Button>
<Button variant="secondary" isLoading>Saving…</Button>
<Button variant="ghost">Cancel</Button>
```

### IconButton
- Props: `{ label: string }` plus button attributes
- Example:
```tsx
<IconButton label="Open" onClick={open}>
  <svg width={16} height={16} aria-hidden />
</IconButton>
```

### Card
- Wrapper `div`
- Example:
```tsx
<Card className="max-w-md">
  <h3 className="text-white text-lg mb-2">Title</h3>
  <p className="text-white/80">Content</p>
</Card>
```

### Modal
- Props: `{ isOpen: boolean; onClose: () => void; title?: string }`
- Example:
```tsx
const [open, setOpen] = React.useState(false);
<>
  <Button onClick={() => setOpen(true)}>Open</Button>
  <Modal isOpen={open} onClose={() => setOpen(false)} title="Confirm">
    <p>Are you sure?</p>
    <div className="mt-4 flex gap-2 justify-end">
      <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      <Button onClick={confirm}>OK</Button>
    </div>
  </Modal>
</>
```

### TextInput
- Props: extends `input` with `{ label: string; error?: string }`
- Example:
```tsx
<TextInput label="Email" type="email" placeholder="you@example.com" />
<TextInput label="Amount" type="number" error="Must be positive" />
```

### Select
- Props: extends `select` with `{ label: string; options: { value: string; label: string }[] }`
- Example:
```tsx
<Select label="Category" options={[
  { value: 'groceries', label: 'Groceries' },
  { value: 'rent', label: 'Rent' },
]} />
```

### Avatar
- Props: extends `img` with `{ name?: string; size?: number }`
- Renders initials if `src` not provided
- Example:
```tsx
<Avatar name="Ada Lovelace" size={48} />
<Avatar name="Grace Hopper" src="/avatar.png" />
```

### Badge
- Props: `{ tone?: 'neutral' | 'success' | 'warning' | 'error' }`
- Example:
```tsx
<Badge>Default</Badge>
<Badge tone="success">Paid</Badge>
```

### Tag
- Props: extends `span` with `{ onRemove?: () => void }`
- Example:
```tsx
<Tag onRemove={() => remove(id)}>Budget</Tag>
```

### Toggle
- Props: `{ checked: boolean; onChange: (checked: boolean) => void; label?: string }`
- Example:
```tsx
<Toggle checked={enabled} onChange={setEnabled} label="Enable alerts" />
```

### Motion
- Props: `{ variant?: 'fade' | 'slide'; delayMs?: number }` plus `div` attributes
- Example:
```tsx
<Motion variant="slide" delayMs={60}>
  <Card>Animated content</Card>
</Motion>
```