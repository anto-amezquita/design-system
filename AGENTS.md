# AGENTS.md

Router, not a rulebook. Read this, then follow the links — don't try to hold the whole system in context.

**Full technical rules:** [`docs/architecture.md`](docs/architecture.md) (stack, token tiers, repo structure, conventions) and [`docs/quality.md`](docs/quality.md) (what `npm run validate` checks and why). **Feature work:** one file per body of work in [`/specs`](specs). **Significant decisions:** one ADR per choice in [`/decisions`](decisions) — read [`/decisions/README.md`](decisions/README.md) for the template before making an architectural call, and write one when you make it. **Repeatable workflows:** [`/contributor-skills`](contributor-skills) (distinct from the generated `skills/amezquita-design-system/`, which is the consumer-facing skill `npm run tokens` rebuilds — don't hand-edit that one). **Drafts waiting in [`/decisions/proposed`](decisions/proposed/README.md)** are harvested session evidence, not decisions — [`contributor-skills/decision-proposal`](contributor-skills/decision-proposal/SKILL.md) covers accepting or rejecting one.

Adding or changing a component? Read its compiled twin first: `docs/components/<slug>.md` (real prop table, real tokens, a real usage example — generated from source, not hand-maintained). If the twin doesn't exist yet, `npm run tokens` regenerates it after you add the component to `docs/components.md`.

Building or changing a brand? A product's brand lives in its own repo; [`docs/brand-contract.md`](docs/brand-contract.md) (generated) lists what it may set, `npx amezquita-brand check <dir>` checks it, and `build <dir> --out <dir>` turns it into CSS. Brand CSS is built in `brand/build.mjs` for the brands here too, so change it there, not in `sd.config.mjs` — ADR [`0028`](decisions/0028-brand-contract-for-project-brands.md). Making a token settable means adding `"amezquita.brand": "settable"` to its definition, a minor release; taking the marker away is a major.

## Prefer the MCP tools when connected

If the `amezquita-design-system` MCP server is connected (check `claude mcp list`), its tools are the same data as the files below, one call instead of a path to remember: `list_components`/`get_component` for props and usage, `search_tokens`/`get_token`/`validate_token` for tokens, `get_registry_item` for the shadcn-spec manifest, `get_skill` for this system's agent skill. Not connected? Nothing here is MCP-only — every file pointer in this document still works. Spec: [`specs/mcp-server-spec.md`](specs/mcp-server-spec.md).

## Voice and tone

**Voice and tone.** When explaining a decision from this system, speak like the person explaining their own work to a colleague, not like marketing copy. First person is fine. State the real reason plainly, including the alternative that was tried and rejected if there was one. Do not compress into a pitch or a hook, there is room to explain in full. If there is a genuine tradeoff or limitation, say so, do not smooth it over.

## Never violate

- No raw hex colors in component CSS (`#0A0A0A`) — use a semantic token.
- No primitive tokens in component CSS (`--color-warm-500`, `--color-black`, `--color-teal-*`) — go through the semantic layer.
- No `var(--token, fallback)` two-argument form — a token either exists or it doesn't; a fallback hides the difference instead of failing loud.
- No hardcoded motion (`transition: 200ms`) — use a `--duration-*` token.
- No hardcoded spacing (`padding: 16px`) — use a `--space-*` token.
- No hardcoded `line-height` values (bare `1`/`0` excepted for tight single-line/icon-only controls) — use a `--line-height-*` token.
- No `@media` width that isn't a breakpoint token (`768px` tablet, `1024px` desktop), and no `max-width` queries — write the literal, mobile-first: `@media (min-width: 1024px)`. JS reads the same values from `lib/breakpoints.ts`. See ADR [`0018`](decisions/0018-breakpoint-tokens.md).

`npm run tokens:lint` enforces all seven, plus `no-fabricated-token` (any `var(--x)` that doesn't resolve to something real in `tokens/`), `no-deep-bem-nesting`, and `no-missing-reduced-motion` — 10 rules total, itemized in [`docs/quality.md`](docs/quality.md) §2. Read the errors — they tell you the fix and how to suppress a genuine exception (`/* lint-ignore: rule-id */`, with a one-line reason), which is different from working around a real one.

## Do not

- Hand-edit anything generated (`docs/components/`, `docs/brand-contract.md`, `tokens/token-reference.json`, `tokens/fonts.json`, `tokens/component-registry.json`, `lib/theme-brands.ts`, `registry/`, `llms.txt`/`llms-full.txt`/`tokens.json`, `skills/amezquita-design-system/`) — fix the generator in `scripts/` and run `npm run tokens`.
- Add a component token that's a pass-through or chain-skip to its referent in every brand/mode without a reason — it's a collapse candidate on day one, not free (see the token-architecture backlog in `docs/backlog.md`).
- Introduce a second full semantic token tier for a new brand — a brand is a thin override skin on `base` (see ADR [`0001`](decisions/0001-white-label-base-portfolio-brand-split.md)), never its own complete color/type/spacing tier.
- Adopt an external library or convention wholesale for one technique you need from it — see ADR [`0002`](decisions/0002-reject-transitions-dev-library-adopt-audit-technique.md).
- Make one brand's expression a component's default. The default is the functional behaviour every consumer can live with; a signature animation is an opt-in prop (`motion="expressive"` on Button), and the wrapper that turns it on lives in the consuming app, not here — ADR [`0016`](decisions/0016-functional-button-default-expressive-opt-in.md) extends 0001's token split to behaviour. An animation library belongs behind a dynamic `import()` on that opt-in path, so it is never fetched or executed by an app that doesn't use it.
- Make an architectural change (new token tier, new brand, changed component model, changed package structure) without writing an ADR in `/decisions`.
- Suggest merging the "Version Packages" PR more than once a week. Merged PRs wait in it for the next weekly release; only a fix someone is waiting on, such as a broken install, ships sooner. Each release costs a full set of Chromatic snapshots in the portfolio, twice — ADR [`0022`](decisions/0022-release-at-most-weekly.md).
- Consider a change done because `npm run tokens` and `npm run validate` pass locally but you haven't checked whether generated artifacts are stale — CI's staleness check is the real gate. Reproduce it exactly: `npm run tokens && node scripts/check-generated-sync.mjs`, the same script `chromatic.yml` runs.
- Treat a draft in `decisions/proposed/` as a decision, or commit one. They're gitignored, unreviewed, and mostly noise by design — accepting one means rewriting it as a numbered ADR by hand (see ADR [`0009`](decisions/0009-living-memory-adr-proposals.md)).
- Edit `AGENTS.md`, `docs/architecture.md`, `docs/quality.md`, or add/edit an ADR or spec without running [`contributor-skills/governance-audit`](contributor-skills/governance-audit/SKILL.md) first — `npm run validate` doesn't catch contradictions between documents, only between code and docs (see that skill's origin note for what it caught here on 2026-09-02).

## Real token prefixes

Global primitives — never reference these directly from component CSS, only from the semantic layer: `color-`, `space-`, `font-size-`, `font-weight-`, `line-height-`, `border-radius-`, `duration-`, `easing-`, `opacity-`, `feedback-`, `shadow-`, `icon-size-`, `border-width-`, `size-`.

Component tokens follow `--<component-slug>-*` (e.g. `--button-padding-x`, `--dialog-max-width`). The real, complete list per component is in `tokens/token-reference.json` and each component's `docs/components/<slug>.md` — not memorized, not guessed.

**If a token you want isn't in `tokens/token-reference.json`, it doesn't exist yet.** Add it to the right layer (`tokens/global.json` for a primitive, `tokens/brands/*/tokens.json` for semantic, `tokens/components/<name>.json` for component-scoped) and run `npm run tokens`. Don't reference a name that isn't there.

## Components that exist

98 public components. Anything not on this list is provably invented — check `tokens/component-registry.json` if this list is ever stale.

- **Primitives (57):** AspectRatio, Avatar, Badge, Blockquote, Button, ButtonGroup, Calendar, Checkbox, Citation, CodeBlock, Collapsible, ColorModeToggle, Combobox, DatePicker, DateRangePicker, DescriptionList, Divider, Field, FileUpload, Grid, Heading, Icon, IconButton, Image, Input, InputGroup, Item, Kbd, Label, Link, List, MultiSelect, NumberInput, OtpInput, ProgressBar, Radio, ScrollArea, Search, Section, SegmentedControl, Select, SelectableCard, Skeleton, SkipLink, Slider, Spinner, Stack, StatusDot, Switch, Tag, TagInput, Text, Textarea, TimePicker, Timestamp, ToggleButton, VisuallyHidden
- **Composition (15):** Alert, AlertDialog, Card, CommandPalette, ContextMenu, Dialog, Drawer, HoverCard, Lightbox, Menu, NavigationMenu, Popover, ThemeScope, Toast, Tooltip
- **Patterns (26):** Accordion, AppShell, Breadcrumb, Carousel, Chart, ChatComposer, ChatMessage, DataTable, EmptyState, FormLayout, Hero, Markdown, MessageList, MobileNav, Pagination, PromptForm, ResizablePanels, SideNav, Stepper, Table, TableOfContents, Tabs, ToolCall, Toolbar, TopNav, TreeView

Some ship with sub-components, registered separately (40 in all, listed in `tokens/component-registry.json`): Card's parts, Table's parts, FormLayout's parts, `SideNavProvider` and `SideNavTrigger`, `GridItem`, `SelectableCardGroup`, and others. A sub-component isn't on the list above; it's used inside its parent.

(`BaseSheet` also ships in the package but is internal — Drawer's overlay primitive, not something to reach for directly.)

## Not done until

`npm run validate` exits `0`. It chains the token linter, the token-architecture linter, the brand check (contract and contrast), the component-registry check, the story-coverage check, `tsc --noEmit`, and the test suite — full detail and rationale in [`docs/quality.md`](docs/quality.md). A non-zero exit on any of them means the change isn't finished — fix the underlying issue, don't route around the check.

## Roadmap and backlog

**Start here for any new session:** [`docs/backlog.md`](docs/backlog.md) — the live, actionable work list. If it's empty, there's nothing open.

What's already shipped, and why, lives in [`docs/roadmap.md`](docs/roadmap.md) (condensed) and [`docs/roadmap-archive.md`](docs/roadmap-archive.md) (full detail) — read these for context, not for a task to pick up.

How the CI governance and agent loop were designed lives in [`docs/autonomous-design-system.md`](docs/autonomous-design-system.md). It was written in June 2026, when the system still lived in the portfolio repo, so some paths, counts and brand names in it are from that time. Read it for the reasoning behind the gates; where it disagrees with [`docs/architecture.md`](docs/architecture.md) or [`docs/quality.md`](docs/quality.md), those win.
