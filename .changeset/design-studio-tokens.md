---
"@amezquita/design-system": minor
---

Add a Design Studio stylesheet for each brand in `styles/design-studio/`. Each file holds every token under the brand's class (`.amezquita-theme` for portfolio, `.<brand>-theme` for the others), with dark under `[data-color-mode="dark"]` on the same element. It doesn't touch `:root`, `[data-mode]` or `[data-brand]`. The existing files in `styles/brands/` are unchanged.
