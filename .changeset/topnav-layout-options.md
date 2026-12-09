---
"@amezquita/design-system": minor
---

`TopNav` takes four layout options. Leave them out and it looks and behaves exactly as before.

- `navAlign`: `'start'` (default) keeps the links next to the brand; `'end'` moves them to just before the actions.
- `menuPosition`: `'start'` (default) keeps the Menu button before the brand; `'end'` puts it last, after the actions.
- `drawerSide`: `'left'`, `'right'` or `'bottom'`, passed to Drawer. Unset, the drawer opens from the Menu button's side: left with `menuPosition="start"`, right with `'end'`.
- `collapseBelow`: the breakpoint below which the links fold into the Menu button, `'desktop'` (1024px, default) or `'tablet'` (768px).
