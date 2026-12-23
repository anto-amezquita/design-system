/**
 * ColorModeToggle (decisions/0032): one name in both modes with aria-pressed
 * carrying the state, the right icon showing, no movement until someone
 * reaches for it, and the whole path through useColorMode, with a custom
 * storage key and for a visitor who hasn't chosen.
 */

import { createRef } from 'react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import baseLight from '../../../styles/brands/base-light.css?raw'
import { useColorMode } from '../../../hooks/useColorMode'
import css from './ColorModeToggle.css?raw'
import { ColorModeToggle } from './ColorModeToggle'

const style = document.createElement('style')
beforeAll(() => {
  style.textContent = baseLight
  document.head.append(style)
})
afterAll(() => style.remove())

// The system setting is a stub: a test can't change the operating system's.
const realMatchMedia = window.matchMedia
let systemDark = false
beforeEach(() => {
  systemDark = false
  localStorage.clear()
  delete document.documentElement.dataset.mode
  window.matchMedia = ((query: string) => ({
    get matches() { return query.includes('dark') && systemDark },
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
})
afterEach(async () => {
  cleanup()
  window.matchMedia = realMatchMedia
  localStorage.clear()
  delete document.documentElement.dataset.mode
  await userEvent.unhover(document.body)
})

const icon = (el: Element, name: 'sun' | 'moon') => getComputedStyle(el.querySelector(`.color-mode-toggle__${name}`)!)
const noop = () => {}

describe('ColorModeToggle', () => {
  test('keeps one name, and aria-pressed says whether dark is on', () => {
    const { rerender } = render(<ColorModeToggle mode="light" onModeChange={noop} />)
    expect(screen.getByRole('button', { name: 'Dark mode' })).toHaveAttribute('aria-pressed', 'false')
    rerender(<ColorModeToggle mode="dark" onModeChange={noop} />)
    expect(screen.getByRole('button', { name: 'Dark mode' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('takes a translated name', () => {
    render(<ColorModeToggle mode="light" onModeChange={noop} label="Mørk tilstand" />)
    expect(screen.getByRole('button', { name: 'Mørk tilstand' })).toBeInTheDocument()
  })

  test('shows the sun in light and the moon in dark', () => {
    const { rerender } = render(<ColorModeToggle mode="light" onModeChange={noop} />)
    const toggle = screen.getByRole('button')
    expect([icon(toggle, 'sun').opacity, icon(toggle, 'moon').opacity]).toEqual(['1', '0'])
    rerender(<ColorModeToggle mode="dark" onModeChange={noop} />)
    expect([icon(toggle, 'sun').opacity, icon(toggle, 'moon').opacity]).toEqual(['0', '1'])
  })

  test('reports the other mode, by mouse and by keyboard', async () => {
    const onModeChange = vi.fn()
    const { rerender } = render(<ColorModeToggle mode="light" onModeChange={onModeChange} />)
    await userEvent.click(screen.getByRole('button'))
    expect(onModeChange).toHaveBeenLastCalledWith('dark')
    rerender(<ColorModeToggle mode="dark" onModeChange={onModeChange} />)
    screen.getByRole('button').focus()
    await userEvent.keyboard(' ')
    expect(onModeChange).toHaveBeenLastCalledWith('light')
    expect(onModeChange).toHaveBeenCalledTimes(2)
  })

  test('is an IconButton: 44px, and className, ref, attributes and handlers reach it', async () => {
    const ref = createRef<HTMLButtonElement>()
    const onModeChange = vi.fn()
    const onPointerEnter = vi.fn()
    render(
      <ColorModeToggle
        ref={ref}
        mode="light"
        onModeChange={onModeChange}
        className="site-bar__mode"
        data-testid="toggle"
        onPointerEnter={onPointerEnter}
        onClick={event => event.preventDefault()}
      />,
    )
    const toggle = screen.getByTestId('toggle')
    expect(ref.current).toBe(toggle)
    expect(toggle).toHaveClass('icon-button', 'color-mode-toggle', 'site-bar__mode')
    expect(toggle).toHaveAttribute('type', 'button')
    expect(toggle.getBoundingClientRect().width).toBe(44)
    await userEvent.click(toggle)
    expect(onPointerEnter).toHaveBeenCalled()
    // preventDefault() in onClick cancels the switch, as on ToggleButton.
    expect(onModeChange).not.toHaveBeenCalled()
  })
})

describe('ColorModeToggle motion', () => {
  test('the icons change at once until someone reaches for the button, then they turn', async () => {
    render(<ColorModeToggle mode="light" onModeChange={noop} />)
    const toggle = screen.getByRole('button')
    expect(icon(toggle, 'sun').transitionDuration).toBe('0s')
    await userEvent.hover(toggle)
    expect(parseFloat(icon(toggle, 'sun').transitionDuration)).toBeGreaterThan(0)
    await userEvent.unhover(toggle)
    // Still on after the pointer leaves, so the hover turn eases back.
    expect(parseFloat(icon(toggle, 'sun').transitionDuration)).toBeGreaterThan(0)
  })

  // A touch screen keeps :hover after a tap, which would leave the icon tilted.
  test('the hover turn is only for devices with a real pointer', () => {
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(css)
    const turns = (rules: CSSRuleList) => Array.from(rules).filter(
      rule => rule instanceof CSSStyleRule && rule.selectorText.includes(']:hover') && rule.style.transform !== '',
    ).length
    const pointer = Array.from(sheet.cssRules).find(
      (rule): rule is CSSMediaRule => rule instanceof CSSMediaRule && rule.conditionText === '(hover: hover)',
    )!
    expect(turns(pointer.cssRules)).toBe(2)
    expect(turns(sheet.cssRules)).toBe(0)
  })

  // The test browser can't switch the setting on, so this applies the rules
  // inside the media query on their own.
  test('nothing turns or fades with reduced motion', async () => {
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(css)
    const reduced = Array.from(sheet.cssRules).find(
      (rule): rule is CSSMediaRule => rule instanceof CSSMediaRule && rule.conditionText.includes('prefers-reduced-motion'),
    )!
    const applied = document.createElement('style')
    applied.textContent = Array.from(reduced.cssRules, rule => rule.cssText).join('\n')
    document.head.append(applied)
    try {
      const { rerender } = render(<ColorModeToggle mode="light" onModeChange={noop} />)
      const toggle = screen.getByRole('button')
      await userEvent.hover(toggle)
      expect(toggle).toHaveClass('color-mode-toggle--used')
      expect([icon(toggle, 'sun').transform, icon(toggle, 'sun').transitionDuration]).toEqual(['none', '0s'])
      rerender(<ColorModeToggle mode="dark" onModeChange={noop} />)
      expect([icon(toggle, 'moon').transform, icon(toggle, 'moon').opacity]).toEqual(['none', '1'])
    } finally {
      applied.remove()
    }
  })
})

describe('ColorModeToggle with useColorMode', () => {
  function SiteToggle({ storageKey }: { storageKey?: string }) {
    const { mode, setPreference } = useColorMode({ storageKey })
    return <ColorModeToggle mode={mode} onModeChange={setPreference} />
  }
  const pageMode = () => document.documentElement.dataset.mode

  test('a visitor who has not chosen sees the system’s mode; nothing is saved until the first press', async () => {
    systemDark = true
    document.documentElement.dataset.mode = 'dark' // what colorModeScript() does before paint
    render(<SiteToggle storageKey="portfolio-mode" />)
    const toggle = screen.getByRole('button')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('portfolio-mode')).toBeNull()
    await userEvent.click(toggle)
    expect(localStorage.getItem('portfolio-mode')).toBe('light')
    expect(pageMode()).toBe('light')
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
  })

  test('keeps a choice saved earlier under the site’s own key', () => {
    localStorage.setItem('portfolio-mode', 'dark')
    document.documentElement.dataset.mode = 'dark'
    render(<SiteToggle storageKey="portfolio-mode" />)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('portfolio-mode')).toBe('dark')
  })

  test('several on one page (bar, menu, footer) stay in step', async () => {
    render(<><SiteToggle /><SiteToggle /><SiteToggle /></>)
    const toggles = screen.getAllByRole('button')
    await userEvent.click(toggles[1])
    expect(toggles.map(toggle => toggle.getAttribute('aria-pressed'))).toEqual(['true', 'true', 'true'])
  })

  test('server HTML hydrates on a dark page without a mismatch, and the icon changes without turning', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(noop)
    const host = document.createElement('div')
    // The server's HTML: useColorMode always reports light there.
    host.innerHTML = render(<ColorModeToggle mode="light" onModeChange={noop} />).container.innerHTML
    cleanup()
    document.body.append(host)
    document.documentElement.dataset.mode = 'dark'
    const toggle = host.querySelector('button')!
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    render(<SiteToggle />, { container: host, hydrate: true })
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect([icon(toggle, 'moon').opacity, icon(toggle, 'moon').transitionDuration]).toEqual(['1', '0s'])
    expect(errors).not.toHaveBeenCalled()
    cleanup()
    host.remove()
    errors.mockRestore()
  })
})
