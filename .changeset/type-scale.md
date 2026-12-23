---
'@amezquita/design-system': minor
---

A complete type scale, for pages people read as well as product interfaces.

- `Heading` takes `scale="large"`: a second set of sizes for levels 1 to 4, for portfolios, articles and landing pages. From phone to desktop they are 48 to 96px, 40 to 64px, 32 to 48px and 24 to 32px. Level 5 stays 20px. Without `scale`, or with `scale="compact"`, every heading is as before.
- `Text` takes three more sizes: `large` (20px) for an article's text, `lead` (24px) for the lines under a page title, and `statement` (32 to 48px) for a sentence set large.
- `List` and `Blockquote` take `size="large"`, to match large Text around them.

- `Hero` and `Markdown` take `scale="large"`, so a landing page's title and an article written in Markdown use the same sizes.
- A long word in a `Heading`, a `Hero` title or `statement` text now breaks when it doesn't fit, instead of making a narrow or zoomed-in page scroll sideways.

New tokens: `font-size-h1-large` to `font-size-h4-large`, `font-size-large`, `font-size-lead`, `font-size-statement`, `line-height-large` and `line-height-lead`. No existing size changes.

`font-size-display` is deprecated and goes in 2.0. Use `font-size-h1-large`, which is larger: 48 to 96px instead of 32 to 80px.
