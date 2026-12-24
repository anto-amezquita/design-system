---
'@amezquita/design-system': minor
---

`Drawer` takes `variant="menu"`, for a site's menu: it fills a phone and is a 384px panel from tablet up, its title is only for screen readers, its content sits half way down, and its footer has no line and no layout of its own. New token: `drawer-max-width-menu`.

Every `Drawer`, including the ones `TopNav` and `SideNav` open, now has 16px of side space on phones instead of 48px. From 768px up nothing changes.
