# 0033 — A menu version of Drawer, and less side space on phones

## Status

Accepted (2026-12-24), for AME-213.

## Context

The portfolio's new menu fills the phone, with three large links half way down and the contact icons and theme switch at the foot. Its prototype is built by hand on a native `<dialog>`, because Drawer couldn't look like that: the title was always visible, the footer always had a line over it, the widths were 320, 480 or 640px, and there was 48px of space on each side.

That last one isn't only about the menu. On a 375px phone it leaves 279px for the content of any drawer, and 224px in SideNav's, which is 320px wide.

## Decision

1. **`variant="menu"`, one word for the whole look.** It fills a phone and is 384px wide from 768px up. The title is hidden from sight but still names the dialog. The content sits half way down, and scrolls from the top if it doesn't fit. The footer has no line, and the page lays it out.

2. **The close button sits where the menu button was.** The menu's header is as tall as TopNav's bar, and the icon ends on the text edge. A menu from the left has it at the left.

3. **Every drawer gets 16px of side space on phones, not only a menu.** From tablet up a panel keeps its 48px, and a menu has 24px, since it's narrower. `TopNav` and `SideNav` get this without a change.

4. **A menu can't take `size` or `side="bottom"`.** The types don't allow them, so there is no combination that looks broken.

## Alternatives considered

- **Separate options: `hideTitle`, a new size, no footer line, centred content.** More open, but a menu needs all of them at once, and hiding the title of an ordinary drawer leaves people without a heading for what they opened. If a second use turns up, `BaseSheet` already has `hideTitle` to build on.
- **The narrower space only for those that ask.** Then every drawer that doesn't ask keeps losing a quarter of a phone's width.
- **Let Drawer take a `className`.** Each site would then style our inner parts, and an update here could break them.
- **Keep the menu custom.** Focus, Escape and scroll locking are what a site gets wrong, and Drawer already has them.

## Consequences

### Positive

- The prototype's own dialog can go, in AME-214.
- Drawers on phones have more room for their content.

### Negative

- Drawers look different on phones after the upgrade, without anyone asking for it. It's only space, so it goes in a minor.
- The page behind a drawer is still covered by a solid colour. That is AME-102, in the same release.

## Related files

- `components/composition/Drawer/`, `components/composition/BaseSheet/BaseSheet.tsx`
- `tokens/components/drawer.json`: `drawer-max-width-menu`
