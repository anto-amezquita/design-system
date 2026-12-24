/**
 * Drawer's menu version and its phone spacing (decisions/0033): a phone-wide
 * panel that is 384px from tablet up, a title only screen readers get, and
 * 16px of side space on phones for every drawer.
 */

import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { page, userEvent } from 'vitest/browser'
import '../../../styles/brands/base-light.css'
import { EnvelopeSimpleIcon } from '@phosphor-icons/react'
import { IconButton } from '../../primitives/IconButton'
import { Drawer } from './Drawer'

afterEach(async () => {
  cleanup()
  await page.viewport(414, 896)
})

const part = (name: string) => screen.getByRole('dialog').querySelector<HTMLElement>(`.drawer__${name}`)!
const sides = (name: string) => {
  const { paddingInlineStart, paddingInlineEnd } = getComputedStyle(part(name))
  return [paddingInlineStart, paddingInlineEnd]
}
/** Waits until the panel has stopped sliding. */
const settled = async () => {
  const dialog = await screen.findByRole('dialog')
  await Promise.all(dialog.getAnimations().map(animation => animation.finished))
  return dialog
}

function SiteMenu() {
  return (
    <Drawer variant="menu" title="Menu" trigger={<button type="button">Open menu</button>} footer={<p>Say hello</p>}>
      <nav aria-label="Main"><a href="#work">Work</a></nav>
    </Drawer>
  )
}

describe('Drawer menu', () => {
  test('fills a phone, and is a 384px panel at the right from tablet up', async () => {
    await page.viewport(390, 844)
    render(<Drawer open variant="menu" title="Menu"><p>Links</p></Drawer>)
    const dialog = await settled()
    expect(dialog.getBoundingClientRect().width).toBe(390)
    await page.viewport(768, 1024)
    const { width, right } = dialog.getBoundingClientRect()
    expect([width, right]).toEqual([384, 768])
  })

  test('the title is out of sight and still names the dialog', () => {
    render(<Drawer open variant="menu" title="Menu"><p>Links</p></Drawer>)
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Menu', level: 2 }).closest('.visually-hidden')).not.toBeNull()
  })

  test('the links sit half way down, and a long menu scrolls from its first link', async () => {
    await page.viewport(390, 600)
    const { rerender } = render(<Drawer open variant="menu" title="Menu"><p style={{ margin: 0, blockSize: '100px' }}>Links</p></Drawer>)
    await settled()
    const body = part('body').getBoundingClientRect()
    const links = screen.getByText('Links').getBoundingClientRect()
    expect(links.top - body.top).toBeCloseTo(body.bottom - links.bottom, 0)
    rerender(<Drawer open variant="menu" title="Menu"><p style={{ margin: 0, blockSize: '900px', flexShrink: 0 }}>Links</p></Drawer>)
    expect(screen.getByText('Links').getBoundingClientRect().top).toBeGreaterThanOrEqual(part('body').getBoundingClientRect().top)
    expect(part('body').scrollHeight).toBeGreaterThan(part('body').clientHeight)
  })

  test('no line over the footer; the close icon ends on the text edge', async () => {
    await page.viewport(390, 844)
    render(<Drawer open variant="menu" title="Menu" footer={<p>Say hello</p>}><p>Links</p></Drawer>)
    await settled()
    expect(getComputedStyle(part('footer')).borderTopWidth).toBe('0px')
    expect(part('close').querySelector('svg')!.getBoundingClientRect().right).toBe(390 - 16)
    expect(part('close').getBoundingClientRect().width).toBeGreaterThanOrEqual(44)
  })

  test('the icon buttons at the foot are as large as the cross', async () => {
    render(<Drawer open variant="menu" title="Menu" footer={<IconButton label="Email" icon={<EnvelopeSimpleIcon />} />}><p>Links</p></Drawer>)
    await settled()
    const width = (el: Element) => el.querySelector('svg')!.getBoundingClientRect().width
    expect([width(part('close')), width(part('footer'))]).toEqual([24, 24])
  })

  test('from the left, the close button is at the left', async () => {
    await page.viewport(768, 1024)
    render(<Drawer open variant="menu" side="left" title="Menu"><p>Links</p></Drawer>)
    const dialog = await settled()
    expect(dialog.getBoundingClientRect().left).toBe(0)
    expect(part('close').querySelector('svg')!.getBoundingClientRect().left).toBe(24)
  })

  test('the close button answers the pointer', async () => {
    render(<Drawer open variant="menu" title="Menu"><p>Links</p></Drawer>)
    await settled()
    const before = getComputedStyle(part('close')).backgroundColor
    await userEvent.hover(part('close'))
    expect(getComputedStyle(part('close')).backgroundColor).not.toBe(before)
  })

  test('focus goes in, stays in, and comes back to the menu button on Escape', async () => {
    render(<SiteMenu />)
    const opener = screen.getByRole('button', { name: 'Open menu' })
    await userEvent.click(opener)
    const dialog = await settled()
    for (let i = 0; i < 4; i++) {
      await userEvent.tab()
      expect(dialog.contains(document.activeElement)).toBe(true)
    }
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => screen.queryByRole('dialog')).toBeNull()
    await expect.poll(() => document.activeElement).toBe(opener)
  })
})

describe('Drawer close button', () => {
  // No ring on the close button when it opens, however it was opened. Tab
  // reaches it first, and then the ring shows.
  test('opening from the keyboard focuses the panel, and Tab goes to the close button', async () => {
    render(<SiteMenu />)
    screen.getByRole('button', { name: 'Open menu' }).focus()
    await userEvent.keyboard('{Enter}')
    const dialog = await settled()
    expect(document.activeElement).toBe(dialog)
    expect(getComputedStyle(dialog).outlineStyle).toBe('none')
    expect(getComputedStyle(part('close')).outlineStyle).toBe('none')
    await userEvent.tab()
    expect(document.activeElement).toBe(part('close'))
    expect(getComputedStyle(part('close')).outlineStyle).toBe('solid')
  })

  test('a field with autoFocus keeps the focus', async () => {
    render(<Drawer open title="Search"><input aria-label="Search" autoFocus /></Drawer>)
    await settled()
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Search' }))
  })

  test('a 24px cross that ends on the text edge, in a panel too', async () => {
    await page.viewport(390, 844)
    render(<Drawer open title="Settings"><p>Body</p></Drawer>)
    await settled()
    const cross = part('close').querySelector('svg')!.getBoundingClientRect()
    expect([cross.width, cross.right]).toEqual([24, 390 - 16])
  })

  test('the cross stays level with the title when a brand changes its line height', async () => {
    const centre = (el: Element) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2 }
    render(<Drawer open title="Settings"><p>Body</p></Drawer>)
    const dialog = await settled()
    const cross = part('close').querySelector('svg')!
    expect(centre(cross)).toBeCloseTo(centre(part('title')), 0)
    dialog.style.setProperty('--line-height-h4', '40px')
    expect(part('title').getBoundingClientRect().height).toBe(40)
    expect(centre(cross)).toBeCloseTo(centre(part('title')), 0)
  })
})

describe('Drawer side space', () => {
  const PARTS = ['header', 'description', 'body', 'footer']

  test('a panel: 16px on a phone, 48px from tablet up, title in sight', async () => {
    await page.viewport(767, 900)
    render(<Drawer open title="Settings" description="Text" footer={<p>Foot</p>}><p>Body</p></Drawer>)
    for (const name of PARTS) expect(sides(name), name).toEqual(['16px', '16px'])
    await page.viewport(768, 900)
    for (const name of PARTS) expect(sides(name), name).toEqual(['48px', '48px'])
    expect(screen.getByRole('heading', { name: 'Settings' }).closest('.visually-hidden')).toBeNull()
  })

  test('a menu: 16px on a phone, 24px from tablet up', async () => {
    await page.viewport(767, 900)
    render(<Drawer open variant="menu" title="Menu" footer={<p>Foot</p>}><p>Body</p></Drawer>)
    for (const name of ['header', 'body', 'footer']) expect(sides(name), name).toEqual(['16px', '16px'])
    await page.viewport(768, 900)
    for (const name of ['header', 'body', 'footer']) expect(sides(name), name).toEqual(['24px', '24px'])
  })
})
