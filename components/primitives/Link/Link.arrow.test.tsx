/**
 * Link's arrow (decisions/0031): opt-in, silent for screen readers, moves by
 * the tight gap on hover and keyboard focus, and takes the underline's place
 * on a standalone link only.
 */

import { forwardRef } from 'react'
import { afterAll, afterEach, beforeAll, describe, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import baseLight from '../../../styles/brands/base-light.css?raw'
import linkCss from './Link.css?raw'
import { Link } from './Link'

// Transitions off, so a style can be read right after the hover.
const style = document.createElement('style')
beforeAll(() => {
  style.textContent = `${baseLight} .link, .link__arrow { transition: none !important; }`
  document.head.append(style)
})
afterAll(() => style.remove())
afterEach(async () => {
  cleanup()
  await userEvent.unhover(document.body)
})

const arrowIn = (el: Element) => el.querySelector('.link__arrow')
/** How far the arrow has moved, in px. */
const moved = (el: Element) => new DOMMatrix(getComputedStyle(arrowIn(el)!).transform).e
const lineColor = (el: Element) => getComputedStyle(el).textDecorationColor
const CLEAR = 'rgba(0, 0, 0, 0)'

function tightGap() {
  const probe = document.createElement('div')
  probe.style.inlineSize = 'var(--space-tight-gap)'
  document.body.append(probe)
  const { width } = probe.getBoundingClientRect()
  probe.remove()
  return width
}

describe('Link arrow', () => {
  test('is off by default', () => {
    render(<Link variant="standalone" href="/a">About</Link>)
    expect(arrowIn(screen.getByRole('link'))).toBeNull()
  })

  test('does not change the accessible name, and the prop does not reach the element', () => {
    render(<Link variant="standalone" arrow href="/a">About</Link>)
    const link = screen.getByRole('link', { name: 'About' })
    expect(arrowIn(link)).toHaveAttribute('aria-hidden', 'true')
    expect(link).not.toHaveAttribute('arrow')
  })

  test('moves by the tight gap on hover, with no underline', async () => {
    render(<Link variant="standalone" arrow href="/a">About</Link>)
    const link = screen.getByRole('link')
    expect(moved(link)).toBe(0)
    await userEvent.hover(link)
    expect(tightGap()).toBeGreaterThan(0)
    expect(moved(link)).toBe(tightGap())
    expect(lineColor(link)).toBe(CLEAR)
  })

  test('moves on keyboard focus too, and keeps the focus ring', async () => {
    render(<Link variant="standalone" arrow href="/a">About</Link>)
    const link = screen.getByRole('link')
    await userEvent.tab()
    expect(link).toHaveFocus()
    expect(moved(link)).toBe(tightGap())
    expect(getComputedStyle(link).outlineStyle).toBe('solid')
  })

  test('a standalone link without an arrow still gets its underline on hover', async () => {
    render(<Link variant="standalone" href="/a">About</Link>)
    const link = screen.getByRole('link')
    expect(lineColor(link)).toBe(CLEAR)
    await userEvent.hover(link)
    expect(lineColor(link)).not.toBe(CLEAR)
  })

  test('an inline link keeps its underline, at rest and on hover', async () => {
    render(<p>Read <Link arrow href="/a">the guide</Link></p>)
    const link = screen.getByRole('link')
    expect(getComputedStyle(link).textDecorationLine).toBe('underline')
    expect(lineColor(link)).not.toBe(CLEAR)
    await userEvent.hover(link)
    expect(lineColor(link)).not.toBe(CLEAR)
  })

  test('external wins: its own icon, no arrow, and its underline', async () => {
    render(<Link variant="standalone" external arrow href="https://example.com">Example</Link>)
    const link = screen.getByRole('link', { name: 'Example (opens in a new tab)' })
    expect(arrowIn(link)).toBeNull()
    expect(link.querySelectorAll('svg')).toHaveLength(1)
    await userEvent.hover(link)
    expect(lineColor(link)).not.toBe(CLEAR)
  })

  test('asChild puts the arrow inside the router link', () => {
    const RouterLink = forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement>>(
      function RouterLink(props, ref) {
        return <a ref={ref} {...props} data-router="" />
      },
    )
    render(<Link asChild variant="standalone" arrow><RouterLink href="/a">About</RouterLink></Link>)
    const link = screen.getByRole('link', { name: 'About' })
    expect(link).toHaveAttribute('data-router')
    expect(link.lastElementChild).toBe(arrowIn(link))
  })

  // The test browser can't switch the setting on, so this reads the rule.
  test('stays still with reduced motion', () => {
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(linkCss)
    const reduced = Array.from(sheet.cssRules).find(
      (rule): rule is CSSMediaRule => rule instanceof CSSMediaRule && rule.conditionText.includes('prefers-reduced-motion'),
    )!
    const rule = Array.from(reduced.cssRules).find(
      (r): r is CSSStyleRule => r instanceof CSSStyleRule && r.style.transform !== '',
    )!
    expect(rule.style.transform).toBe('none')
    expect(rule.selectorText).toBe('.link--arrow:hover .link__arrow, .link--arrow:focus-visible .link__arrow')
  })
})
