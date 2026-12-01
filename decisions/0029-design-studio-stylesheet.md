# 0029 — A Design Studio stylesheet per brand, scoped to a class

## Status

Accepted (2026-11-30), for AME-109 (a live variant-review tool built on Design Studio). Adds to [`0001`](./0001-white-label-base-portfolio-brand-split.md) and [`0023`](./0023-demo-brands-and-n-brand-build.md); changes nothing they decided.

## Context

Design Studio themes an element with a class and switches it to dark with `data-color-mode="dark"` on that same element. Our CSS doesn't fit that. The page files put light on `:root, [data-mode="light"]` and dark on `[data-mode="dark"]`, and the scoped files use `[data-brand]` with `[data-mode]`. None of them answer to a class or to `data-color-mode`. The page files also lean on `:root` for every global and base token, which Design Studio doesn't want set.

The existing files have consumers (the portfolio site, the docs Storybook, the design-sync bundle), so their selectors can't change.

## Decision

`npm run tokens` writes one more file per brand, `styles/design-studio/<brand>.css`, base included:

- **Two rules, nothing else.** `.<class>` for light and `.<class>[data-color-mode="dark"]` for dark. No `:root`, `[data-mode]` or `[data-brand]` anywhere in the file.
- **Self-contained.** The light rule declares every token: globals, component tokens, base's semantics, then the brand's overrides. The dark rule declares every token whose value differs on a dark page. That's the same diff `computeChangedTokens()` gives the other dark files, taken here against the full light map. Semantic references stay `var()`, as in the other files.
- **Same build.** `buildDesignStudioCss()` in `brand/build.mjs` runs Style Dictionary on the same token files, with the same transform and `css/brand-variables` format as the other brand files. Nothing is parsed out of the generated CSS, and no value is hand-written.
- **Class names.** `<brand>-theme`, except portfolio, which is `amezquita-theme` because that's the name the brand goes by outside this repo. The exceptions live in one map in `brand/build.mjs`. A new brand folder gets `<folder>-theme` without an edit to the build. `lib/design-studio.test.ts` writes the classes out by hand, so it fails until the new brand is added there.
- **Proven equal.** `lib/design-studio.test.ts` loads each file alone in Chromium and checks every custom property against what `base-light` + `base-dark` + `<brand>-light` + `<brand>-dark` give a whole page, in both modes. `scripts/design-studio.test.mjs` checks the selectors.

## Alternatives considered

- **Add `.amezquita-theme` and `[data-color-mode]` to the existing selectors.** No new files, but every existing file's output changes, and they'd still lean on `:root` for globals. Existing consumers must see no change, so that's out.
- **One file with every brand in it.** One import, but every design loads five brands' tokens to use one. A file per brand matches the page and scoped files.
- **Build it from the generated CSS.** Concatenating `base-light` and `<brand>-light` under a new selector would be shorter code, but it parses our own output and drifts the moment the format changes. Building from the tokens keeps one source.
- **Dark under a descendant too (`.<class> [data-color-mode="dark"]`).** Not asked for. Design Studio sets the attribute on the class element. Easy to add if that changes.

## Consequences

### Positive
- Design Studio gets each brand from one file, with nothing leaking outside the class.
- Existing files, selectors and consumers are untouched. CI's staleness check covers the new folder (`scripts/generated-artifacts.mjs`).

### Negative
- Five more generated files (about 460 lines each) and one more build step.
- Card's dark-mode rules (the surface swap, and the border a ghost Card gets) and `reset.css`'s colour re-anchor are component CSS keyed to `[data-mode]`, so they don't follow `data-color-mode`. The README says so. A featured Card's accent border is not one of them: measured in Chromium for base, portfolio and demo-soft on 2026-11-30, it's the same on a dark page and under `data-color-mode="dark"`, because the dark featured rule only restores what `[data-mode="dark"] .card` overrides. Fixing it means touching component CSS, which this change doesn't do.
- Overlays don't get the tokens. Tooltip, Popover, Menu, ContextMenu, HoverCard, CommandPalette, Lightbox, Dialog and Drawer (both through BaseSheet), AlertDialog and Select render into `document.body`, outside the element with the class, so inside a Design Studio frame they come out unstyled. So do the overlays opened by Combobox, MultiSelect, DatePicker, DateRangePicker, TimePicker and TagInput (their Popover), DataTable's column filters (Select), TopNav's menu (Drawer) and SideNav's icon-rail tooltips. The fix is to let them render into a given container, which Design Studio already provides: [AME-110](https://linear.app/amezquita/issue/AME-110/overlays-render-into-a-given-container-so-they-keep-a-design-studio).
- `portfolio` is due to move to the portfolio repo ([`0028`](./0028-brand-contract-for-project-brands.md), AME-72). When it does, `amezquita-brand build` will need to write this file too, or `portfolio.css` stops being generated here.

## Related files

- `brand/build.mjs` — `buildDesignStudioCss()`, `designStudioClass()`
- `sd.config.mjs` — calls it for base and every brand
- `lib/design-studio.test.ts`, `scripts/design-studio.test.mjs`
- `README.md` § Design Studio
- `scripts/design-studio-guide.mjs` — the Design Studio section of the generated skill, `llms.txt` and `llms-full.txt`
