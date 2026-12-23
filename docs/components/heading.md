# Heading

> Semantic heading element (H1–H5 visual sizes, any `<h1>`–`<h6>` tag) with a visual size decoupled from its document-outline level

- Tier: primitives
- Storybook: `Components/Heading`
- Import: `import { Heading } from '@amezquita/design-system/components/primitives/Heading'`

## Props

| Prop | Type | Description |
|---|---|---|
| `level` | `1 \| 2 \| 3 \| 4 \| 5` | Visual size, H1 (largest) to H5 (smallest). Decoupled from `as` — see that prop. For a real `<h6>`, use `as="h6"` with `level={5}`. |
| `as?` | `'h1' \| 'h2' \| 'h3' \| 'h4' \| 'h5' \| 'h6'` | Semantic tag to render. Defaults to matching `level` (`level={2}` renders an `<h2>`). Set explicitly when the visual size and the correct place in the document outline diverge — e.g. a visually small `H1` that must stay a real `<h1>` for SEO/screen-reader navigation, or a large `H2` nested under a page's actual `<h1>`. |
| `scale?` | `'compact' \| 'large'` | Which set of sizes `level` picks from (decisions/0030). `'compact'` (default) is for product interfaces. `'large'` is for pages people read or look at: portfolios, articles, landing pages. Its levels 1-4 are larger, most of all on phones, and grow with the screen; level 5 is the same in both. Use one scale for a whole page. |
| `weight?` | `'heading' \| 'title'` | Font weight role (decisions/0010). `'heading'` (default) is semibold — right for standalone headings. `'title'` is bold, for title text in compact container chrome (a Card, Dialog or Drawer header sitting next to buttons or a close control), where a small title needs the extra weight to hold its own. |
| `children` | `React.ReactNode` |  |

Also accepts all props of: `React.HTMLAttributes<HTMLHeadingElement>`

## Best practices

### Do

- Pick one scale for a whole page: `compact` in an app, `large` on a page people read.
- Pick `level` for the size and `as` for the place in the outline: a page's title can be `level={2} as="h1"`.

### Don't

- Don't mix the two scales on one page; the levels stop lining up.
- Don't change a size by overriding `--font-size-h*` on a page; pick another level or scale.

## Accessibility

- A word too long for its line breaks instead of making a narrow or zoomed-in page scroll sideways (WCAG 1.4.10)
- Renders a real `h1`–`h6` element — always reflects the document outline correctly via `as`, never rely on `level` alone for that
- No ARIA requirements beyond correct heading-level nesting in the surrounding page
- Every fluid size mixes `rem` and `vw` and is at most 2.5 times its smallest, so it still grows when someone zooms in (WCAG 1.4.4, tested in `scripts/type-scale.test.mjs`)
