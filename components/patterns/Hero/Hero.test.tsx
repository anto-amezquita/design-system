/**
 * Hero: `scale="large"` takes the title and lead from the large type scale
 * (decisions/0030), and compact stays the default. A word too long for a
 * narrow screen breaks, left-aligned and centered (WCAG 1.4.10).
 */

import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import baseLight from '../../../styles/brands/base-light.css?raw'
import { Hero } from './Hero'

const style = document.createElement('style')
beforeAll(() => {
  style.textContent = baseLight
  document.head.append(style)
})
afterAll(() => style.remove())

/** What a size token computes to here, at the test browser's width. */
function sizeOf(token: string) {
  const probe = document.createElement('div')
  probe.style.fontSize = `var(--${token})`
  document.body.append(probe)
  const size = getComputedStyle(probe).fontSize
  probe.remove()
  return size
}

describe('Hero scale', () => {
  test('compact is the default', () => {
    const { container } = render(<Hero title="Title" lead="Lead" />)
    expect(container.querySelector('section')!.className).toBe('hero')
    expect(getComputedStyle(screen.getByRole('heading')).fontSize).toBe(sizeOf('font-size-h1-fluid'))
    expect(getComputedStyle(screen.getByText('Lead')).fontSize).toBe('20px')
  })

  test('large sets the title at large level 1 and the lead at lead size', () => {
    render(<Hero title="Title" lead="Lead" scale="large" />)
    expect(getComputedStyle(screen.getByRole('heading')).fontSize).toBe(sizeOf('font-size-h1-large'))
    const lead = getComputedStyle(screen.getByText('Lead'))
    expect([lead.fontSize, lead.lineHeight]).toEqual(['24px', '32px'])
  })
})

describe('Hero on a 320px screen', () => {
  for (const align of ['left', 'centered'] as const) {
    test(`${align}: a long word breaks instead of overflowing`, () => {
      render(
        <div data-testid="screen" style={{ inlineSize: '320px' }}>
          <Hero title="Tilgængelighedserklæringer" lead="Lead" align={align} scale="large" />
        </div>,
      )
      const box = screen.getByTestId('screen')
      expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    })
  }
})
