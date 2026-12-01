# architecture.md

## Purpose

This file defines the stable technical rules of this design system. Feature work belongs in `/specs`; this file is what stays true across all of it.

Adapted from the ai-product-starter-kit's `architecture.md` template — sections that assume a full product with a backend (auth, data architecture, API conventions, deployment environments) are marked **N/A** rather than left as unfilled brackets: this repo is a component-library package with no server, no database, and no deploy target beyond `npm publish` and a docs site (a static snapshot in the portfolio repo today, moving to its own repo per ADR [`0017`](../decisions/0017-standalone-docs-site-base-theme.md)).

---

## 1. Stack

- **Language:** TypeScript, `tsc --noEmit` as the type-check gate (no build step emits JS for consumers beyond what Vite/Storybook need).
- **Components:** React 19 (peer dependency), Radix UI primitives (Accordion, AlertDialog, Avatar, Checkbox, Dialog, DropdownMenu, NavigationMenu, RadioGroup, Select, Slot, Switch, Tabs, Toast, Tooltip) for behavior/accessibility; this repo owns styling and composition on top.
- **Styling:** CSS custom properties driven by a three-tier token system (see §3) — no CSS-in-JS, no Tailwind in component source.
- **Tokens:** DTCG format (`$value`/`$type`) in `tokens/*.json`, compiled by Style Dictionary (`sd.config.mjs`) into CSS files per brand/mode. Style Dictionary is a dev dependency here and an optional peer for consumers: only `amezquita-brand build` needs it, and loads it with a dynamic `import()` (ADR [`0028`](../decisions/0028-brand-contract-for-project-brands.md)).
- **Animation:** CSS transitions carry the default behaviour of every component. GSAP is reserved for opt-in expressive motion (Button's `motion="expressive"` wipe), loaded there with a dynamic `import()` so it stays out of the bundles of consumers that never ask for it — see ADR [`0016`](../decisions/0016-functional-button-default-expressive-opt-in.md). It stays a regular dependency rather than an optional peer: this package ships raw source with no build step, so the import specifier is always in the consumer's module graph and an absent package would fail their build.
- **Docs/dev:** Storybook 10 (stories double as the visual-regression corpus and the "correct usage" source for compiled docs).
- **Package manager:** npm. **Versioning/publish:** Changesets (`npm run changeset` / `version` / `release`).
- **Testing:** no unit-test framework for Radix-owned behavior; a `unit` Vitest project + Storybook's Vitest addon cover behavior this repo owns — see §7.
- **CI/visual regression:** GitHub Actions (`chromatic.yml`) + Chromatic.

## 2. Repository structure

```
components/
  primitives/     — 56 component directories
  composition/     — 16 directories: 15 public components and the internal BaseSheet
  patterns/        — 26 component directories
                     (the names are in AGENTS.md and tokens/component-registry.json;
                     see the note on counts below)
lib/, hooks/       — shared utilities and hooks (e.g. useUncontrolledValue,
                     breakpoints.ts for the breakpoint tokens in JS, navigation.ts
                     for the NavItem type NavigationMenu and SideNav share,
                     color-mode.ts + hooks/useColorMode.ts for light/dark from
                     the visitor or the system, set before paint)
brand/             — the brand contract, its check and the brand build, shipped for
                     projects to run on their own brand (ADR 0028): contract.mjs
                     reads the markers, check.mjs is checkBrand(), build.mjs builds
                     every brand's CSS (sd.config.mjs's too), fonts.mjs is the
                     Google Fonts table, cli.mjs is the amezquita-brand command.
                     Node only; no component imports it.
tokens/
  global.json           — Tier 1: primitives
  brands/<name>/*.json  — Tier 2: semantic, per brand (base, portfolio, demo-*) and mode (light/dark)
  components/<name>.json — Tier 3: component-scoped tokens
  contrast-pairs.json   — the pairs every brand's contrast is checked on (hand-maintained, shipped)
  component-registry.json, token-reference.json, fonts.json, changelog.json — generated, do not hand-edit
styles/brands/     — compiled CSS output (generated)
styles/design-studio/ — one self-contained file per brand, scoped to a class
                     for Design Studio (generated, ADR 0029)
scripts/           — all build/lint/audit/generator scripts (see §9), plus the
                     session-tooling pair propose-decision.mjs / pending-decisions.mjs
.claude/           — Claude Code config for this repo (settings.json: the
                     SessionEnd/SessionStart hook pair, ADR 0009). Distinct from
                     hooks/ above, which is React hooks.
docs/components/   — compiled per-component doc twins (generated, do not hand-edit)
registry/          — shadcn-spec CLI registry manifests (generated)
skills/            — this repo's own agent skill (generated by npm run tokens) —
                     consumer-facing, for people building WITH this package.
                     Never hand-edit; a rebuild silently overwrites anything
                     placed here.
contributor-skills/ — workflow skills for people developing THIS repo (hand-
                     authored, see contributor-skills/README.md) — deliberately
                     a separate top-level folder, not a subfolder of skills/,
                     so npm run tokens can never touch it.
specs/             — feature specs, one file per body of work
decisions/         — ADRs, one file per significant architectural choice
  proposed/             — harvested session drafts, NOT decisions (gitignored,
                          never auto-committed; see decisions/proposed/README.md)
docs/              — roadmap/rationale docs that aren't tied to one feature (backlog.md is the session anchor; roadmap.md is history)
```

### A note on component counts — three different, all correct

This repo reports three different totals depending on what's being counted, and none of them is wrong:

- **95** — CSS files under `components/{primitives,composition,patterns}/` (`npm run tokens:lint`'s "95 files checked"). Lower than the directory count because `AlertDialog`, `BaseSheet` and `ThemeScope` have no CSS file of their own — the first two deliberately reuse `Dialog`'s, and `ThemeScope` has no styles.
- **97** — public components (`tokens/component-registry.json`'s `publicComponentCount`, `AGENTS.md`'s allow-list). What "97 public components" everywhere else in this repo's docs means. Sub-components (40: Card's parts, `SideNavProvider`, `GridItem` and so on) are registered separately and don't count here.
- **98** — directories on disk under the same three tiers (`check-components-doc.mjs`'s "directories documented"). 97 public + `BaseSheet` (internal).

If a number in one file looks like it contradicts a number in another, check which of these three it's actually counting before assuming drift.

### Structure rules

- A token belongs to exactly one tier (§3) — never skip a tier from component CSS to a primitive.
- Anything in `docs/components/`, `docs/brand-contract.md`, `tokens/token-reference.json`, `tokens/fonts.json`, `tokens/component-registry.json`, `lib/theme-brands.ts`, `registry/`, `llms.txt`/`llms-full.txt`/`tokens.json`, and `skills/amezquita-design-system/` is **generated**. If it's wrong, fix the generator (`scripts/build-*.mjs`), never hand-edit the output — `npm run tokens` regenerates all of it and CI fails the build if a regenerate produces a diff (staleness check in `chromatic.yml`).
- A new component gets a `.tsx`, a `.css`, a `.stories.tsx`, and an entry in `docs/components.md` (the hand-maintained index `npm run tokens` reads to build the registry) — not a hand-written `docs/components/<slug>.md` twin.

## 3. Token architecture

Three tiers, strictly layered — no skipping:

1. **Primitive** (`tokens/global.json`) — raw values: `color-*`, `space-*`, `font-size-*`, `font-weight-*`, `line-height-*`, `border-radius-*`, `duration-*`, `easing-*`, `opacity-*`, `feedback-*`, `shadow-*`, `icon-size-*`, `border-width-*`, `size-*`. Never referenced directly from component CSS.
2. **Semantic** (`tokens/brands/<brand>/*.json`) — per-brand, per-mode meaning (`color-accent-default`, `line-height-body`). This is the brand/theme layer — see §4.
3. **Component** (`tokens/components/<name>.json`) — component-scoped (`--button-padding-x`), resolving to a semantic or (rarely, when justified — see the token-architecture backlog in `docs/backlog.md`) directly to a primitive for literal geometry/motion values.

**If a token isn't in `tokens/token-reference.json`, it doesn't exist.** Add it at the right tier and run `npm run tokens` — don't reference a name that isn't there (enforced by the `no-fabricated-token` lint rule, see `docs/quality.md`).

## 4. Multi-brand / theming

Every folder in `tokens/brands/` is a brand, each with light (`tokens.json`, or `light.json` for base) + dark (`dark.json`): `base` (brand-agnostic neutral default, ADR [`0001`](../decisions/0001-white-label-base-portfolio-brand-split.md)), `portfolio` (the portfolio site's skin), and `demo-cool`, `demo-warm` and `demo-soft` (demo skins for the docs site's hero, ADR [`0023`](../decisions/0023-demo-brands-and-n-brand-build.md)). Every brand but base is a thin override skin on `base`. `scripts/brands.mjs` lists them, and `sd.config.mjs` outputs `base-light.css` and `base-dark.css` plus three files per brand: `<brand>-light.css`, `<brand>-dark.css`, and `<brand>-scoped.css`, the same overrides scoped to `[data-brand="<brand>"]` instead of `:root`, so one page can show several brands (0001's 2026-10-01 amendment). `base-scoped.css` does the same for base, declaring every token rather than overrides, so a part of a page that wears a brand can go back to base (0023's 2026-10-13 amendment). The `ThemeScope` component sets that attribute, and `data-mode`, on a part of a page, and the overlays that portal to `<body>` carry the same two attributes, so they match the part they were opened from (ADR [`0021`](../decisions/0021-theme-scope.md)). Its `brand` type is generated from the `*-scoped.css` files into `lib/theme-brands.ts`. For base and every brand, `sd.config.mjs` also writes `styles/design-studio/<brand>.css`: every token under one class (`<brand>-theme`, `amezquita-theme` for portfolio), dark under `[data-color-mode="dark"]` on the same element, for Design Studio (ADR [`0029`](../decisions/0029-design-studio-stylesheet.md)).

**A product's brand lives in the product's repo, not here** (ADR [`0028`](../decisions/0028-brand-contract-for-project-brands.md)). The brands in this folder are base and the demos, plus `portfolio` until it moves out (AME-72). A project brand is the same two files, checked against the brand contract: the tokens marked `"amezquita.brand": "settable"` in `tokens/brands/base/light.json` and `tokens/components/*.json`, listed in the generated `docs/brand-contract.md`, plus tokens of its own named `<brand>-*`. `npx amezquita-brand check <dir>` (`brand/`) checks that and the contrast pairs; `npm run tokens:brands` runs the same `checkBrand()` over every brand here. `npx amezquita-brand build <dir> --out <dir>` checks, then writes the brand's three CSS files with the same `buildBrandCss()` `sd.config.mjs` uses for the brands here, so a project brand's CSS can't differ in shape from a package brand's (`scripts/brand-build.test.mjs` rebuilds every brand here through it and compares the bytes). `ThemeScope`'s `brand` takes any name, so a project's own brand scopes too. Every brand, here or in a project, is a thin skin on base, never a second full semantic tier (that's the exact anti-pattern ADR 0001 fixed).

## 5. Code conventions

- **Naming:** components PascalCase, one folder per component under its tier (`components/primitives/Button/Button.tsx` + `Button.css` + `Button.stories.tsx`). Component tokens follow `--<component-slug>-*`.
- **Type safety:** every public component has a named `<Component>Props` type alias (not an inline type) — the doc generator parses this directly; an inline or `Omit<...>`/`ComponentPropsWithoutRef<...>`-only type falls back to a prose note in compiled docs instead of a real prop table.
- **CSS:** BEM-ish class naming, no more than one level of element nesting (`no-deep-bem-nesting` lint rule) — `.card__header`, not `.card__header__title`.
- **Comments:** a `/* lint-ignore: rule-id */` on a suppressed lint violation must carry a one-line reason, not just the suppression.

## 6. Accessibility

Baseline, enforced by tooling not just review: axe run against every Storybook story (`addon-a11y`, `a11y:stories` script), `no-missing-reduced-motion` lint rule (any file with a transition/animation must have a `prefers-reduced-motion` guard), and contrast checked programmatically for base and every brand, in light and dark (`tokens:brands`, `scripts/check-brands.mjs`, the same check a project runs on its own brand) — not eyeballed.

## 7. Testing strategy

**No unit-test framework for behavior Radix already owns** — deliberate, not an oversight (see the layered-filtering spec's session log for the original reasoning: Playwright against a throwaway dev server substitutes for interaction assertions when needed). Narrowed by ADR [`0006`](../decisions/0006-add-layered-automated-testing.md): behavior this repo owns and could silently drop — a composed-trigger prop contract, a stateful interplay this repo's own logic drives — is this repo's to test, and Chromatic can't see it by construction (an ARIA attribute doesn't render, so a screenshot is pixel-identical whether it's present or not).

Coverage comes from:

- **Visual regression:** Chromatic on every push, across brand/mode combinations that have stories.
- **Story coverage:** `check-stories.mjs` — every public component must have a story. As of ADR 0006, every story also runs as a browser test via `@storybook/addon-vitest` (the `storybook` Vitest project) — a story with no play function is checked for render-without-error; a story with one gets its assertions run for real, in Chromium, on every `npm run validate`. This replaced `@storybook/test-runner`, which Storybook itself has deprecated in favor of this addon.
- **Accessibility:** `addon-a11y` (axe), now running through the same Vitest pipeline rather than a separate built-Storybook-and-serve step.
- **Composed-trigger and other owned-behavior contracts:** a second Vitest project, `unit` (`vitest.config.ts`), for assertions that aren't visual states — e.g. `Button.slot.test.tsx`, which asserts Button forwards the ARIA attributes Radix's `Slot` injects via `asChild`. Kept separate from the `storybook` project on purpose: folding a behavioral contract into a story would grow the Storybook corpus (and every Chromatic snapshot) per-assertion instead of per-visual-state. Both projects run in real Chromium via Playwright, not jsdom — several components touch real browser APIs at mount (e.g. Button's `window.matchMedia` call), which jsdom can't satisfy.
- **Interaction correctness for stateful logic** (e.g. DataTable's filter/sort/selection interplay): a throwaway Playwright script against a real dev server, written for that piece of work, not a persisted suite. Unchanged by ADR 0006 — DataTable's own interplay is named there as explicit follow-up, not yet covered by the `unit` project.
- **Cold-test verification for agent-facing artifacts:** a fresh subagent with no memory of the session, given only the compiled docs/skill, attempting a real task — this is how doc-generator gaps get found (see `docs/roadmap.md` Phase 4/6 findings).

## 8. Machine-facing / agent-readiness architecture

This system deliberately ships a compiled, machine-readable layer alongside the human-facing one — the *why* lives in `docs/ai-readiness.md`, execution history in `docs/roadmap.md`. The pieces:

- `llms.txt` / `llms-full.txt` — agent-facing index and full inline reference.
- `docs/components/<slug>.md` — one compiled twin per public component (props, tokens, real usage example) — the thing an agent should read instead of guessing from source.
- `tokens.json` — the resolved DTCG source, agent-readable without a build.
- `tokens/fonts.json` — the Google Fonts link each brand needs, generated from its font tokens (ADR [`0020`](../decisions/0020-fonts-from-google-fonts-no-font-files.md)).
- `registry/` — shadcn-spec CLI-installable manifests.
- `skills/amezquita-design-system/SKILL.md` + `index.json` — agent skill at `/.well-known/skills/` when deployed.
- MCP server (`scripts/mcp-server.mjs`, spec at [`specs/mcp-server-spec.md`](../specs/mcp-server-spec.md)) — thin read-only wrappers over the above, live rather than a snapshot.

**Hard rule carried from Phase 1 of the AI-readiness plan: if any of the above is hand-edited, the generator is broken — fix the generator, not the output.**

## 9. Build pipeline

`npm run tokens` runs, in dependency order: `buildThemeBrands` → `buildTokenReference` → `buildBrandContract` → `buildTokensJson` → `buildFonts` → `buildComponentRegistry` → `buildComponentDocs` → `buildRegistryManifests` → `buildSkill` → `buildChangelog` → `buildLlmsTxt`. Every generated artifact in §2 comes from this one chain (`sd.config.mjs`). CI (`chromatic.yml`) rebuilds and diffs against the committed tree via `scripts/check-generated-sync.mjs` (which does `git add -N` first, so new untracked files count too) — a stale artifact fails the build. That script reads its path list from `scripts/generated-artifacts.mjs`, the one place the generated-artifact list is written down. `self-heal-stale-artifacts.yml` scopes its commit to the same module's `SELF_HEAL_PATHS`, the same list. `tokens/changelog.json` is in neither: it lists commit SHAs, so it can never include the commit that changes it, and branches don't gate on it. `chromatic.yml`'s `update-changelog` job regenerates it on `main` after every push, using `scripts/changelog-sync.mjs --restore-if-unchanged` (the content-only comparison, timestamp nulled) to skip timestamp-only commits. See ADR [`0019`](../decisions/0019-changelog-owned-by-main.md).

## 10. Preferred patterns

- Reuse an existing mechanism before inventing one (e.g. `useUncontrolledValue` generalized to generic rather than a new controlled/uncontrolled hook for DataTable's filters).
- Omit a doc/prop-table section rather than emit an empty one — an empty table reads as "this has none," a missing section reads as "not documented," and only one is ever true.
- When a generator can't resolve something structurally (`Omit<...>`, a native `ComponentPropsWithoutRef<...>`), fall back to a prose note, never a guess.

## 11. Patterns to avoid

- A second semantic tier of tokens per brand (ADR 0001 — the original portfolio/base coupling).
- `var(--token, fallback)` — a token either exists or it doesn't (`no-token-fallback` lint rule).
- Hand-editing anything under `docs/components/`, `docs/brand-contract.md`, `registry/`, `tokens/token-reference.json`, `tokens/fonts.json`, `tokens/component-registry.json`, `lib/theme-brands.ts`, `llms*.txt`, `tokens.json`, or `skills/amezquita-design-system/`.
- Installing an external convention/library wholesale when only its *technique* is needed (ADR 0002 — transitions.dev).

## Not applicable to this repo

Backend architecture, data architecture, API conventions, auth, deployment environments/rollback, and analytics/observability sections from the starter-kit template don't apply — this package has no server or database. If a hosted MCP server (see `specs/mcp-server-spec.md`'s "Local → hosted" section) or a docs site with its own backend ever ships, add those sections here rather than leaving this note stale.
