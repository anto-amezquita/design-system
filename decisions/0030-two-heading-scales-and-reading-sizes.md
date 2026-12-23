# 0030 — Two heading scales, and text sizes for reading

## Status

Accepted (2026-12-23), for AME-210. Builds on [`0008`](./0008-productive-expressive-typography-split.md) (fluid and static headings) and [`0013`](./0013-simplify-type-scale.md) (the simplified scale). It changes no size either of them set, and brings back one name 0013 removed; see Decision 4.

## Context

The new portfolio design was made with this system's components, and type was where they fell short most often. Its pages override the type tokens again and again to get the sizes they need: `--font-size-body` 28 times in 10 files, `--font-size-h1-fluid` 15 times in 8, and `--font-size-h3-fluid` 9 times in 9.

The overrides say two things:

- **The headings are too small for a page like that, mostly on phones.** Level 1 is 28px on a phone, and the design wants 40px for a page title and 48px for the name on the front page.
- **There is no size for reading.** `Text` stops at body, 18px. The case studies and articles are set at 20px, with their opening lines at 24px.

The sizes we have aren't wrong. They're right for an app, where a title shares a phone screen with the controls people came for. 0008 already named the difference, from Carbon: "productive" type for dense interfaces, "expressive" for pages people look at. But it drew the line between heading levels, H1 to H3 against H4 and H5, so a page can't choose.

Eight of the overrides also broke a rule of 0008. They used a width-only value like `7vw` in the middle of a `clamp()`, which doesn't follow the visitor's zoom.

## Decision

1. **`Heading` gets a second scale, `scale="large"`.** The levels mean the same in both; only the sizes differ. `compact` is the default and is exactly what we had.

   | Level | `compact`, phone to desktop | `large`, phone to desktop |
   |---|---|---|
   | 1 | 28 to 64px | 48 to 96px |
   | 2 | 26 to 48px | 40 to 64px |
   | 3 | 24 to 40px | 32 to 48px |
   | 4 | 24px | 24 to 32px |
   | 5 | 20px | 20px |

   The large sizes are picked for how they relate to each other. On a phone they are 8px apart. From 1440px up, each is 1.5 or 1.33 times the one below it, so every second level doubles: 32 to 64, 48 to 96. Just under that they are close: at 1280px levels 2 and 4 are 63 and 31px. Compact doesn't have that on a phone, where levels 1 to 4 are 28, 26, 24 and 24px. I left it alone, because changing it would change every consumer.

2. **The page chooses, not the brand.** An app can have a landing page, and a portfolio can have a tool. The default stays compact, because a consumer who does nothing should get the quiet one, the same reasoning as [`0016`](./0016-functional-button-default-expressive-opt-in.md) for Button's hover.

3. **`Text` gets three sizes:** `large` (20/32px) for an article, `lead` (24/32px) for the lines under a title, and `statement` (32 to 48px, body weight) for a sentence set large. `List` and `Blockquote` take `size="large"`, since they sit in the middle of that text.

   `Hero` and `Markdown` take `scale="large"` and use these sizes and the large headings themselves, because they render their own text and a page can't reach it. Without that, a Hero's title is 28px on a phone with a 40px level 2 under it.

4. **`font-size-lead` comes back, for text only.** 0013 merged it into `font-size-h4` because both were 24px and only headings used them. That still holds for headings. But H4 is a token a brand may set, so text that borrowed it would change with a brand's small headings.

5. **`font-size-display` is deprecated,** and goes in 2.0. No component uses it, and `font-size-h1-large` is now the top of the scale. Two largest sizes would only raise the question of which one to use.

6. **0008's two zoom rules are now a test.** `scripts/type-scale.test.mjs` reads every fluid size and fails if it doesn't mix `rem` and `vw`, or if it grows more than 2.5 times. It also checks that no level is ever smaller than the one below it, from 200px to 2560px, in both scales and in every brand here, and that the large scale keeps the proportions above.

7. **A heading breaks a word that doesn't fit.** Large level 1 is never under 48px, and a long Danish compound at that size is wider than a small phone, or a laptop zoomed to 400%. `overflow-wrap: break-word` on `Heading`, `Hero`'s title and `statement` text keeps the page from scrolling sideways (WCAG 1.4.10).

## Alternatives considered

- **Change the heading sizes for the portfolio brand only.** The first idea, and less work: a brand would set its own fluid sizes. But the next project with an article or a landing page would have to do it again, and an app with a landing page couldn't have both.
- **Make the existing headings larger for everyone.** One scale is simpler. But a 40px title on a phone takes room an app needs, and every consumer would get the change without asking.
- **More levels in one scale,** say 1 to 8. Then a level's number stops meaning anything, and nobody can tell which four belong together.
- **A `display` prop, or a separate Display component,** as Material 3 has a display role above its headlines. That gives larger titles at the top, but the difference on phones runs through all four levels.
- **Leave the 20 and 24px text to each site.** That is what happened, 28 times.

## Consequences

### Positive

- The portfolio's pages can use the system's type as it is, and so can an article or a landing page in any other project.
- Nothing changes for a consumer who doesn't ask for it.
- A new fluid size that would stop growing with zoom now fails the build instead of waiting for someone to notice.

### Negative

- There is one more choice to make, and it can be made badly: two scales on one page don't line up. The docs say to pick one per page, but nothing checks it.
- Two of the new roles have fewer uses than [`0004`](./0004-add-semantic-roles-collapse-component-tokens.md) asks for before adding one. `font-size-h1-large` and `font-size-statement` have one use each in the portfolio today. They're in anyway, because a scale with its top missing sends people back to overriding, which is the problem this solves.
- Between phone and desktop, a few sizes differ from the approved design by some pixels. A page title at 768px is 50px where the design has 56px. That's the price of one smooth line instead of a value per breakpoint.
- `font-size-display` is still used on the docs site's type pages and in the portfolio's `experiment/` folder, which need an edit before 2.0.
- The order test covers the brands in this repo. A brand in its own repo can still set `font-size-h5` above 24px, which would make level 5 larger than level 4 of the large scale on a phone: `amezquita-brand check` doesn't look at that.
- demo-warm sets level 4 to a fixed 28px, larger than its compact level 3 on a phone. It did before this decision, and the test lists it as a known exception.

## Related files

- `tokens/brands/base/light.json`: the new roles
- `components/primitives/Heading`, `Text`, `List`, `Blockquote`
- `components/patterns/Hero`, `Markdown`: pass the large scale on
- `scripts/type-scale.test.mjs`: the zoom rules and the order of the levels
- [`0012`](./0012-baseline-grid-vertical-rhythm.md): fixed line heights on the 4px grid for static sizes, unitless ones for fluid sizes, followed here
