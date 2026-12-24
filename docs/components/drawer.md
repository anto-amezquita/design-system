# Drawer

> Side-anchored slide-in panel for supplemental content or secondary navigation

- Tier: composition
- Storybook: `Components/Drawer`
- Import: `import { Drawer } from '@amezquita/design-system/components/composition/Drawer'`

## Props

| Prop | Type | Description |
|---|---|---|
| `open?` | `boolean` |  |
| `onOpenChange?` | `(open: boolean) => void` |  |
| `defaultOpen?` | `boolean` |  |
| `trigger?` | `React.ReactElement` | Must be a single DOM element — React.Fragment is not supported (Radix asChild). |
| `title` | `string` |  |
| `description?` | `string` |  |
| `children` | `React.ReactNode` |  |
| `footer?` | `React.ReactNode` |  |
| `modal?` | `boolean` |  |
| `onPointerDownOutside?` | `(e: Event) => void` | Call e.preventDefault() to prevent the drawer from closing on outside click. |
| `onEscapeKeyDown?` | `(e: KeyboardEvent) => void` | Call e.preventDefault() to prevent the drawer from closing on Escape key. |
| `variant?` | `'panel' \| 'menu'` | `'panel'` (default) has a visible title and the width `size` gives it. `'menu'` is for a site's menu: it fills a phone and is a 384px panel from tablet up, hides the title from sight (screen readers still get it), sets the content half way down, and leaves the footer's layout to you. See decisions/0033. |
| `side?` | `'right' \| 'left' \| 'bottom'` | The edge it comes from. A menu takes `'right'` or `'left'`, and its close button sits on that side. |
| `size?` | `'sm' \| 'md' \| 'lg' \| 'full'` | The width (or height, from the bottom) of a panel. A menu has its own and doesn't take this. |

## Tokens

| Token | Type | Value |
|---|---|---|
| `--drawer-close-align-offset` | dimension | `6px` |
| `--drawer-close-size` | dimension | `28px` |
| `--drawer-max-height-full` | dimension | `100vh` |
| `--drawer-max-height-lg` | dimension | `75vh` |
| `--drawer-max-height-md` | dimension | `90vh` |
| `--drawer-max-height-sm` | dimension | `40vh` |
| `--drawer-max-width-lg` | dimension | `640px` |
| `--drawer-max-width-md` | dimension | `480px` |
| `--drawer-max-width-menu` | dimension | `384px` |
| `--drawer-max-width-sm` | dimension | `320px` |

## Usage example

```tsx
() => {
  const [open, setOpen] = useState(false)
  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      trigger={<Button onClick={() => setOpen(true)}>Open drawer</Button>}
      title="Settings"
      description="Configure your preferences below."
      footer={
        <>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={() => setOpen(false)}>Save changes</Button>
        </>
      }
    >
      <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
        Drawer body content goes here.
      </p>
    </Drawer>
  )
}
```

## Best practices

### Do

- Put the links of a menu in a `<nav aria-label>`.
- Close a menu yourself when a link is followed without a page load, and when the window grows past the width where the menu button disappears.

## Accessibility

- `title` names the dialog, also when a menu hides it from sight
- The page behind is dimmed with `--color-backdrop`, and can't be reached while the drawer is modal
- Focus moves to the panel on open (or to a field with `autoFocus`), stays in while it's modal, and goes back to what opened it on close; the first Tab reaches the close button; Escape and a click outside close it
