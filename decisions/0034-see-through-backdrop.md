# 0034 — One see-through backdrop for every overlay

## Status

Accepted (2026-12-24), for AME-102.

## Context

`Dialog`, `AlertDialog`, `CommandPalette` and `Drawer` covered the page with `color-surface-tertiary`, a solid surface colour. Whoever opened one lost sight of where they were, and it looked like a new page. Song Workshop asked for its lessons drawer to leave the page visible, and the portfolio's menu needs the same.

The system had `opacity-overlay` (0.3), deprecated and unused.

## Decision

1. **A new token, `color-backdrop`: black at 50%.** All four overlays paint their backdrop with it, so the page dims the same way everywhere. `Lightbox` isn't one of them: it fills the screen with `color-surface-primary` on purpose, so nothing competes with the image and its caption keeps the brand's tested contrast.

2. **The strength is in the colour, not in a separate opacity.** One token can't be used half. The fade-in runs from 0 to 1 as before, with no jump at the end.

3. **The same value in light and dark.** A backdrop makes the page step back, and black does that in both. I compared 50% and 70% in dark mode: the panel stands out at 50% already, and at 70% the page is almost gone.

4. **A brand can set it.** It's in the brand contract as a settable token.

5. **`opacity-overlay` stays deprecated** and goes in 2.0. A number without a colour isn't enough for a backdrop, and two tokens for one thing would drift apart.

## Alternatives considered

- **Bring back `opacity-overlay`** with a colour token next to it. Two tokens that only make sense together, and the fade-in would have to end at the number instead of 1.
- **A prop on each overlay.** Then every site decides how much its page dims, and the overlays stop matching.
- **Blur the page.** It costs more to draw on phones, and it hides the place the visitor came from.

## Consequences

### Positive

- Song Workshop and the portfolio get it by upgrading.
- An overlay reads as something on top of the page, not as another page.

### Negative

- Every overlay looks different after the upgrade, without anyone asking for it. It's one colour, with no change to the API, so it goes in a minor.
- An `AlertDialog` over a `Drawer` dims the page twice, so it gets darker. That also shows which one is in front.
- `contrast-pairs.json` can't check it: the checker compares two solid colours, and what's behind a backdrop can be anything. I checked the panel against the dimmed page by eye, in both modes.

## Related files

- `tokens/brands/base/light.json`: `color-backdrop`; `tokens/global.json`: `color.black-alpha-50`
- `components/composition/Dialog/Dialog.css` (Dialog, AlertDialog, CommandPalette), `components/composition/Drawer/Drawer.css`
- `components/composition/Dialog/Overlay.backdrop.test.tsx`
