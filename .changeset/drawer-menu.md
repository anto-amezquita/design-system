---
'@amezquita/design-system': minor
---

`Drawer` takes `variant="menu"`, for a site's menu: it fills a phone and is a 384px panel from tablet up, its title is only for screen readers, its content sits half way down, and its footer has no line and no layout of its own. New token: `drawer-max-width-menu`.

Every `Drawer`, including the ones `TopNav` and `SideNav` open, now has 16px of side space on phones instead of 48px. From 768px up that space doesn't change.

The close button of `Drawer` and `Dialog` has a larger cross (24px) that is level with the title and ends on the text edge. The icons in a menu's footer and in `SideNav`'s drawer have the same size. Opening either one now moves focus to its panel and not to its first control, so nothing opens with a focus ring; the first Tab still reaches the close button, and a field with `autoFocus` keeps the focus. `SideNav`'s drawer does the same: it used to focus its first link, so update a test that expects that. In the drawers of `TopNav` and `SideNav` the links line up with the title, and the current page has a darker background than hover.

The close button of `Drawer`, `Dialog`, `Alert` and `Toast` has an icon button's shape, for its focus ring and a menu's hover background. It follows `button-border-radius` instead of `border-radius-interactive`, so a brand that sets those two differently should check it.
