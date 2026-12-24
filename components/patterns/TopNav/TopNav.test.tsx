/**
 * TopNav: a header with brand, NavigationMenu (1024px and up) and actions;
 * below 1024px a Menu button opens a Drawer with the same items. One "Main"
 * navigation at a time. navAlign, menuPosition, drawerSide and collapseBelow
 * move those pieces without changing that. Runs in Chromium with the real CSS.
 */

import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest'
import { cleanup, render, within } from '@testing-library/react'
import { page, userEvent } from 'vitest/browser'

import baseLight from '../../../styles/brands/base-light.css?raw'
import { TopNav } from './TopNav'
import type { NavItem } from '../../../lib/navigation'

beforeAll(() => {
  const style = document.createElement('style')
  style.textContent = baseLight
  document.head.append(style)
})

afterEach(cleanup)

const items: NavItem[] = [
  // In-page links, so following one doesn't navigate the test frame away.
  { id: 'a', label: 'Overview', href: '#overview' },
  { id: 'g', label: 'Components', items: [{ id: 'i', label: 'Inputs', href: '#inputs' }, { id: 'o', label: 'Overlays', href: '#overlays' }] },
  { id: 't', label: 'Tokens', href: '#tokens' },
]

const ui = () => <TopNav brand={<a href="#home">Brand</a>} items={items} currentHref="#inputs" actions={<button>Search</button>} />
const visibleNavs = () => [...document.querySelectorAll('nav')].filter(n => n.checkVisibility())

/** Where an element's words start. */
function textStart(el: Element) {
  const range = document.createRange()
  range.selectNodeContents(el)
  return Math.round(range.getBoundingClientRect().left)
}

describe('TopNav', () => {
  test('in the drawer every link and group label starts under the title', async () => {
    await page.viewport(375, 700)
    const { getByRole, findByRole } = render(ui())
    await userEvent.click(getByRole('button', { name: 'Menu' }))
    const drawer = await findByRole('dialog', { name: 'Main' })
    await Promise.all(drawer.getAnimations().map(a => a.finished))
    const words = drawer.querySelectorAll('h2, .top-nav__drawer-link, .top-nav__drawer-group-label')
    expect(words).toHaveLength(6)
    expect(new Set([...words].map(textStart))).toEqual(new Set([16]))
  })

  test('wide: a header with the brand, one visible Main navigation and the actions; no Menu button', async () => {
    await page.viewport(1200, 600)
    const { getByRole, queryByRole } = render(ui())
    expect(getByRole('banner')).toBeTruthy()
    expect(visibleNavs().map(n => n.getAttribute('aria-label'))).toEqual(['Main'])
    expect(getByRole('button', { name: 'Search' })).toBeTruthy()
    // Hidden with display: none, so it's out of the accessibility tree too.
    expect(queryByRole('button', { name: 'Menu' })).toBeNull()
  })

  test('narrow: the Menu button opens a drawer with the same links, the current one marked', async () => {
    await page.viewport(400, 700)
    const { getByRole } = render(ui())
    expect(visibleNavs()).toHaveLength(0)
    await userEvent.click(getByRole('button', { name: 'Menu' }))
    const dialog = await vi.waitFor(() => within(document.body).getByRole('dialog', { name: 'Main' }))
    const nav = within(dialog).getByRole('navigation', { name: 'Main' })
    expect(within(nav).getAllByRole('link').map(a => a.textContent)).toEqual(['Overview', 'Inputs', 'Overlays', 'Tokens'])
    expect(within(nav).getByRole('link', { name: 'Inputs' }).getAttribute('aria-current')).toBe('page')
    expect(within(nav).getByRole('list', { name: 'Components' })).toBeTruthy()
    expect(visibleNavs()).toHaveLength(1)
  })

  test('following a link in the drawer closes it', async () => {
    await page.viewport(400, 700)
    const { getByRole } = render(ui())
    await userEvent.click(getByRole('button', { name: 'Menu' }))
    const dialog = await vi.waitFor(() => within(document.body).getByRole('dialog', { name: 'Main' }))
    await userEvent.click(within(dialog).getByRole('link', { name: 'Tokens' }))
    await vi.waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull())
  })

  test('sticky keeps it at the top', async () => {
    await page.viewport(1200, 600)
    const { getByRole } = render(<TopNav brand="Brand" items={items} sticky />)
    expect(getComputedStyle(getByRole('banner')).position).toBe('sticky')
  })

  describe('layout options', () => {
    const rect = (el: Element) => el.getBoundingClientRect()
    const openDrawer = async (getByRole: (role: string, o: { name: string }) => HTMLElement) => {
      await userEvent.click(getByRole('button', { name: 'Menu' }))
      return vi.waitFor(() => within(document.body).getByRole('dialog', { name: 'Main' }))
    }

    test('defaults: Menu button before the brand, links next to it, drawer from the left', async () => {
      await page.viewport(400, 700)
      const { getByRole, getByText } = render(ui())
      const menu = getByRole('button', { name: 'Menu' })
      expect(rect(menu).right).toBeLessThanOrEqual(rect(getByText('Brand')).left)
      const dialog = await openDrawer(getByRole)
      await vi.waitFor(() => expect(rect(dialog).left).toBeCloseTo(0, 0))
    })

    test('defaults: links sit right after the brand on wide screens', async () => {
      await page.viewport(1200, 600)
      const { getByText } = render(ui())
      const nav = visibleNavs()[0]
      // The gap between brand and links is the bar's gap, not the free space.
      expect(rect(nav).left - rect(getByText('Brand')).right).toBeLessThan(40)
    })

    test('navAlign="end": the links sit just before the actions', async () => {
      await page.viewport(1200, 600)
      const { getByRole, getByText } = render(<TopNav brand={<a href="#home">Brand</a>} items={items} actions={<button>Search</button>} navAlign="end" />)
      const links = within(visibleNavs()[0]).getAllByRole('link')
      const search = getByRole('button', { name: 'Search' })
      expect(rect(search).left - rect(links[links.length - 1]).right).toBeLessThan(40)
      expect(rect(links[0]).left - rect(getByText('Brand')).right).toBeGreaterThan(300)
    })

    test('navAlign="end" with no actions: the links reach the end of the bar', async () => {
      await page.viewport(1200, 600)
      render(<TopNav brand="Brand" items={items} navAlign="end" />)
      const links = within(visibleNavs()[0]).getAllByRole('link')
      expect(1200 - rect(links[links.length - 1]).right).toBeLessThan(40)
    })

    test('menuPosition="end": the Menu button comes after the actions, and the drawer opens from the right', async () => {
      await page.viewport(400, 700)
      const { getByRole, getByText } = render(<TopNav brand={<a href="#home">Brand</a>} items={items} actions={<button>Search</button>} menuPosition="end" />)
      const menu = getByRole('button', { name: 'Menu' })
      expect(rect(getByText('Brand')).left).toBeLessThan(40)
      expect(rect(menu).left).toBeGreaterThanOrEqual(rect(getByRole('button', { name: 'Search' })).right)
      expect(400 - rect(menu).right).toBeLessThan(40)
      const dialog = await openDrawer(getByRole)
      await vi.waitFor(() => expect(rect(dialog).right).toBeCloseTo(400, 0))
    })

    test('menuPosition="end" with no actions: the Menu button still sits at the end', async () => {
      await page.viewport(400, 700)
      const { getByRole } = render(<TopNav brand="Brand" items={items} menuPosition="end" />)
      expect(400 - rect(getByRole('button', { name: 'Menu' })).right).toBeLessThan(40)
    })

    test('navAlign="end" and menuPosition="end" together: brand at the start, actions and Menu button at the end', async () => {
      await page.viewport(400, 700)
      const { getByRole } = render(<TopNav brand="Brand" items={items} actions={<button>Search</button>} navAlign="end" menuPosition="end" />)
      const menu = getByRole('button', { name: 'Menu' })
      expect(400 - rect(menu).right).toBeLessThan(40)
      expect(rect(menu).left - rect(getByRole('button', { name: 'Search' })).right).toBeLessThan(40)
    })

    test('drawerSide overrides the side that follows the Menu button', async () => {
      await page.viewport(400, 700)
      const { getByRole } = render(<TopNav brand="Brand" items={items} menuPosition="end" drawerSide="left" />)
      const dialog = await openDrawer(getByRole)
      await vi.waitFor(() => expect(rect(dialog).left).toBeCloseTo(0, 0))
    })

    test('collapseBelow defaults to desktop: at 900px the links are in the drawer', async () => {
      await page.viewport(900, 600)
      const { getByRole } = render(ui())
      expect(visibleNavs()).toHaveLength(0)
      expect(getByRole('button', { name: 'Menu' })).toBeTruthy()
    })

    test('collapseBelow="tablet": at 900px the links show and the Menu button is gone; at 600px it is back', async () => {
      await page.viewport(900, 600)
      const { queryByRole, unmount } = render(<TopNav brand="Brand" items={items} collapseBelow="tablet" />)
      expect(visibleNavs().map(n => n.getAttribute('aria-label'))).toEqual(['Main'])
      expect(queryByRole('button', { name: 'Menu' })).toBeNull()
      unmount()
      await page.viewport(600, 600)
      const narrow = render(<TopNav brand="Brand" items={items} collapseBelow="tablet" />)
      expect(visibleNavs()).toHaveLength(0)
      expect(narrow.getByRole('button', { name: 'Menu' })).toBeTruthy()
    })
  })
})
