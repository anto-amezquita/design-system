# 0032 — A button for light and dark, next to the logic

## Status

Accepted (2026-12-23), for AME-212.

## Context

The system has had the logic for light and dark since 1.7: `colorModeScript()` sets the mode before the page paints, and `useColorMode()` reads it, changes it and remembers the visitor's choice. The button was left to each site. The README only shows one example, a SegmentedControl with light, dark and system.

The portfolio built its own button, and its new design built a second one, used in the bar, the menu and the footer. The hard parts are the same everywhere and easy to get wrong: the name, what a screen reader hears, the two icons changing places, and reduced motion.

## Decision

1. **`ColorModeToggle` is a public component:** an IconButton that shows a sun in light and a moon in dark. Size, hover and focus ring come from IconButton, so it matches the icons beside it.

2. **The button shows, the hook does.** `mode` and `onModeChange` are required, and the site passes them from `useColorMode()`. The storage key is then set in one place, the hook, and several buttons on a page stay in step without knowing about each other.

3. **One name, "Dark mode", in both modes.** `aria-pressed` says whether it's on. A name that changed too ("Switch to light", pressed) would say two opposite things.

4. **A visitor who hasn't chosen sees their system's mode.** The first press saves the other one, and from then on that choice wins over the system. There is no way back to the system from this button. A site that wants that uses the SegmentedControl.

5. **The icons don't move until someone reaches for the button.** The server can't know the mode, so on a dark page the button starts with the sun and gets the moon when React runs. With the movement always on, that would play on every page load.

6. **Reduced motion:** the icons still change, but nothing turns or fades.

## Alternatives considered

- **Keep only the logic.** That is what happened, and it gave two buttons for one site.
- **A button that calls `useColorMode` itself.** One line less to write, but it would need its own `storageKey` prop that has to match the script's, and it couldn't show a mode that isn't the whole page's, as in Design Studio, where a prototype has its own.
- **Build it on ToggleButton.** Its pressed state is a filled button, so the switch would stand out in the bar for as long as the page is dark.
- **Switch.** It reads well in a list of settings, but it needs a visible label, and a bar of icons has no room for one.
- **Three states in one button (light, dark, system).** Nobody can tell from an icon what the next press does.

## Consequences

### Positive

- The two hand-built buttons can go: the prototype's in AME-214, the portfolio's when its pages are rebuilt.
- The portfolio keeps `portfolio-mode` as its storage key, so nobody loses their choice.

### Negative

- Until React runs, a dark page shows the sun, and a screen reader hears "not pressed". The page itself is already dark.
- One more public component to keep.

## Related files

- `components/primitives/ColorModeToggle/`
- `hooks/useColorMode.ts`, `lib/color-mode.ts`: the logic, unchanged
- `README.md`, "Light and dark mode"
