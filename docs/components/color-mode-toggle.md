# ColorModeToggle

> A light and dark switch for a page: a sun in light, a moon in dark

- Tier: primitives
- Storybook: `Components/ColorModeToggle`
- Import: `import { ColorModeToggle } from '@amezquita/design-system/components/primitives/ColorModeToggle'`

## Props

| Prop | Type | Description |
|---|---|---|
| `mode` | `'light' \| 'dark'` | The mode the page is in now, light or dark: `mode` from `useColorMode()`. |
| `onModeChange` | `(mode: 'light' \| 'dark') => void` | Called with the other mode on every press. Pass `setPreference` from `useColorMode()`, which applies the pick and remembers it. |
| `label?` | `string` | The name a screen reader gets. Defaults to "Dark mode"; translate it, but keep it the same in both modes, since `aria-pressed` says whether it's on. |
| `size?` | `'md' \| 'sm'` | As on IconButton: `md` (default) is a 44px square, `sm` a smaller one whose hit area still reaches 44px. |
| `onClick?` | `(event: React.MouseEvent<HTMLButtonElement \| HTMLAnchorElement>) => void` |  |

Also accepts all props of: `Omit<React.HTMLAttributes<HTMLElement>, 'children' | 'aria-label' | 'aria-pressed' | 'onClick'>`

## Usage example

```tsx
args => {
  const [mode, setMode] = useState<ColorMode>(args.mode)
  return <ColorModeToggle {...args} mode={mode} onModeChange={setMode} />
}
```

## Best practices

### Do

- Put `colorModeScript()` in `<head>`, so the page has the right mode before React runs. Until then the button shows the sun.
- Pass the same `storageKey` to `colorModeScript` and `useColorMode` if the site has its own.
- Use as many as the page needs (bar, menu, footer); they stay in step.

### Don't

- Don't use it when visitors should be able to go back to their system's setting; that's a SegmentedControl with light, dark and system.
- Don't use it for other settings; that's ToggleButton or Switch.

## Accessibility

- Native `<button>` with `aria-pressed`; screen readers announce "Dark mode, toggle button, pressed / not pressed"
- The name never changes with the mode; changing both would say the opposite of what is on
- The state is a different icon, not only a colour
- With reduced motion the icons still change, but nothing turns or fades
- Keyboard: `Space` and `Enter` switch
