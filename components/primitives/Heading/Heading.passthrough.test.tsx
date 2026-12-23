/**
 * Contract test: Heading must forward a ref and spread unrecognised props
 * onto the rendered element, and merge a consumer's className rather than
 * discarding it — the same contract decisions/0007 established for every
 * single-element primitive. Also covers the `level`/`as` decoupling this
 * component exists for (decisions/0008): `level` controls visual size,
 * `as` controls the real rendered tag, and they're independent.
 * Also covers the `weight` prop (decisions/0010): `.heading--title` is
 * added only when `weight="title"`. And the `scale` prop (decisions/0030).
 */

import { createRef } from 'react'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import baseLight from '../../../styles/brands/base-light.css?raw'
import { Heading } from './Heading'

describe('Heading prop/ref passthrough', () => {
  test('ref reaches the real heading DOM node', () => {
    const ref = createRef<HTMLHeadingElement>()
    render(<Heading ref={ref} level={2}>Title</Heading>)

    expect(ref.current).not.toBeNull()
    expect(ref.current?.tagName).toBe('H2')
  })

  test('unrecognised props spread onto the rendered element', () => {
    render(<Heading level={3} data-testid="section-title">Title</Heading>)

    expect(screen.getByTestId('section-title')).toBeInTheDocument()
  })

  test("consumer className merges with the component's own, rather than replacing it", () => {
    render(<Heading level={1} className="hero-title">Title</Heading>)

    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading.className).toContain('heading')
    expect(heading.className).toContain('heading--h1')
    expect(heading.className).toContain('hero-title')
  })
})

describe('Heading level/as decoupling', () => {
  test('defaults the rendered tag to match level', () => {
    render(<Heading level={4}>Title</Heading>)
    expect(screen.getByRole('heading', { level: 4 }).tagName).toBe('H4')
  })

  test('a large visual level can render as a smaller semantic tag', () => {
    render(<Heading level={1} as="h2">Title</Heading>)

    const heading = screen.getByRole('heading', { level: 2 })
    expect(heading.tagName).toBe('H2')
    expect(heading.className).toContain('heading--h1')
  })

  test('a small visual level can render as the document h1', () => {
    render(<Heading level={5} as="h1">Title</Heading>)

    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading.tagName).toBe('H1')
    expect(heading.className).toContain('heading--h5')
  })
})

describe('Heading weight', () => {
  test("defaults to the 'heading' weight — no modifier class", () => {
    render(<Heading level={4}>Title</Heading>)
    expect(screen.getByRole('heading', { level: 4 }).className).not.toContain('heading--title')
  })

  test("weight='heading' explicitly adds no modifier class", () => {
    render(<Heading level={4} weight="heading">Title</Heading>)
    expect(screen.getByRole('heading', { level: 4 }).className).not.toContain('heading--title')
  })

  test("weight='title' adds heading--title alongside the level class and a consumer className", () => {
    render(<Heading level={4} weight="title" className="card__title">Title</Heading>)

    const heading = screen.getByRole('heading', { level: 4 })
    expect(heading.className).toContain('heading')
    expect(heading.className).toContain('heading--h4')
    expect(heading.className).toContain('heading--title')
    expect(heading.className).toContain('card__title')
  })

  test('weight is consumed, not spread onto the DOM element', () => {
    render(<Heading level={4} weight="title">Title</Heading>)
    expect(screen.getByRole('heading', { level: 4 })).not.toHaveAttribute('weight')
  })
})

describe('Heading scale', () => {
  const sizeOf = (el: Element) => getComputedStyle(el).fontSize

  beforeAll(() => {
    const style = document.createElement('style')
    style.dataset.test = 'heading-scale'
    style.textContent = baseLight
    document.head.append(style)
  })
  afterAll(() => document.querySelector('[data-test="heading-scale"]')?.remove())

  test('compact by default, with no scale class', () => {
    const { container } = render(<div><Heading level={2}>a</Heading><Heading level={2} scale="compact">b</Heading></div>)
    const [byDefault, compact] = Array.from(container.firstElementChild!.children)
    expect(byDefault.className).toBe('heading heading--h2')
    expect(compact.className).toBe('heading heading--h2')
  })

  test('large takes the large sizes for levels 1-4, and level 5 stays as it is', () => {
    const { container } = render(
      <div>
        {([1, 2, 3, 4] as const).map(level => (
          <div key={level}>
            <span style={{ fontSize: `var(--font-size-h${level}-large)` }} />
            <Heading level={level} scale="large">x</Heading>
          </div>
        ))}
        <div><Heading level={5}>x</Heading><Heading level={5} scale="large">x</Heading></div>
      </div>,
    )
    for (const row of Array.from(container.firstElementChild!.children)) {
      const [expected, heading] = Array.from(row.children)
      expect(sizeOf(heading)).toBe(sizeOf(expected))
      expect(parseFloat(sizeOf(heading))).toBeGreaterThan(0)
    }
  })

  test('scale changes the size, not the tag, and is not spread onto the element', () => {
    render(<Heading level={2} as="h1" scale="large">Title</Heading>)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading.className).toBe('heading heading--h2 heading--large')
    expect(heading).not.toHaveAttribute('scale')
  })

  test('a word too long for its line breaks instead of overflowing (WCAG 1.4.10)', () => {
    render(<Heading level={1} scale="large" style={{ inlineSize: '288px' }}>Tilgængelighedserklæringer</Heading>)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth)
  })
})
