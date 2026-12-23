# 0031 — An arrow on Link, opt-in

## Status

Accepted (2026-12-23), for AME-211. Follows [`0016`](./0016-functional-button-default-expressive-opt-in.md), which made Button's arrow opt-in.

## Context

The new portfolio design ends its short texts with a link and an arrow: "More about me", "Write to me", "Read the case". Link had no arrow, so the prototype built it by hand in three files, each with its own icon, size, gap, movement and reduced-motion rule. One of the three forgot part of that last rule, and their easings had already drifted apart.

Button has an arrow, but these are links to other pages, set as text. Our own docs say to use Link for that. Button's `link` variant ignores `arrow`, so it doesn't help either.

## Decision

1. **`Link` gets `arrow`, a boolean, off by default.** It has the same name as on Button, so there is one word to remember. Off by default for the reason in 0016: most links are in running text or in a menu, and an arrow on each would say nothing.

2. **It moves by the tight gap on hover and keyboard focus,** and stays still with reduced motion. The icon is 16px and hidden from screen readers.

3. **A standalone link with an arrow has no underline on hover.** The movement already answers the pointer, and the design shows only that. At rest a standalone link never had a line, so the arrow is also the one sign there that doesn't depend on colour.

4. **An inline link keeps its underline, arrow or not.** In running text the underline is what separates a link from the words around it (WCAG 1.4.1).

5. **`external` wins over `arrow`.** That link already ends with an icon, and two arrows would compete.

## Alternatives considered

- **Leave it to each site.** That is what happened: three copies, already different.
- **An `icon` prop that takes any icon.** More open, but the movement only makes sense for something that points forward, and each page would again pick its own icon and size.
- **The arrow on every standalone link.** Lists of links and footers use that variant, and would fill up with arrows on upgrade.
- **Keep the underline and add the arrow.** Two answers to one hover. The approved design has no line, and the arrow is clear enough on its own.

## Consequences

### Positive

- The three copies in the prototype can go, and the portfolio's pages don't need their own.
- A link stretched over a card with a pseudo-element works without extra code: hovering the card is hovering the link, so the arrow moves.

### Negative

- Link and Button each draw their own arrow, at 16 and 14px. Button's movement is a token a brand can set (`button-arrow-nudge`), Link's isn't. I didn't join them, because Button's sits in a flex label and Link's in a line of text.
- When a link's text fills the line exactly, the arrow can end up alone on the next one, as the external icon already can.

## Related files

- `components/primitives/Link/Link.tsx`, `Link.css`, `Link.arrow.test.tsx`
- [`0016`](./0016-functional-button-default-expressive-opt-in.md): Button's arrow, and why it is opt-in
