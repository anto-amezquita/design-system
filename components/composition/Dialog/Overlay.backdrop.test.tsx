/**
 * Every overlay dims the page with the same see-through colour,
 * --color-backdrop (decisions/0034), in light and in dark. A solid backdrop
 * would hide the page, and two different ones would dim it unevenly.
 */

import { afterAll, afterEach, beforeAll, describe, expect, test } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import baseDark from '../../../styles/brands/base-dark.css?raw'
import baseLight from '../../../styles/brands/base-light.css?raw'
import { AlertDialog } from '../AlertDialog'
import { CommandPalette } from '../CommandPalette'
import { Drawer } from '../Drawer'
import { ThemeScope } from '../ThemeScope'
import { Dialog } from './Dialog'

// Both modes' tokens, so a dark value for the backdrop would show up here.
const style = document.createElement('style')
beforeAll(() => {
  style.textContent = baseLight + baseDark
  document.head.append(style)
})
afterAll(() => style.remove())
afterEach(cleanup)

const OVERLAYS: [string, React.ReactElement, string][] = [
  ['Dialog', <Dialog defaultOpen title="Rename">Body</Dialog>, '.dialog__overlay'],
  ['AlertDialog', <AlertDialog open onOpenChange={() => {}} title="Delete?" cancel={<button type="button">Cancel</button>} action={<button type="button">Delete</button>} />, '.dialog__overlay'],
  ['CommandPalette', <CommandPalette open onOpenChange={() => {}} groups={[]} />, '.dialog__overlay'],
  ['Drawer', <Drawer defaultOpen title="Filters">Body</Drawer>, '.drawer__overlay'],
  ['a menu Drawer', <Drawer defaultOpen variant="menu" title="Menu">Body</Drawer>, '.drawer__overlay'],
]

async function backdropOf(selector: string) {
  await expect.poll(() => document.querySelector(selector)).not.toBeNull()
  const overlay = document.querySelector(selector)!
  await Promise.all(overlay.getAnimations().map(animation => animation.finished))
  const { backgroundColor, opacity } = getComputedStyle(overlay)
  return { backgroundColor, opacity }
}

describe('overlay backdrops', () => {
  test.each(OVERLAYS)('%s: black at 50%%, so the page shows through', async (_name, overlay, selector) => {
    render(overlay)
    expect(await backdropOf(selector)).toEqual({ backgroundColor: 'rgba(0, 0, 0, 0.5)', opacity: '1' })
  })

  test.each(OVERLAYS)('%s: the same in dark', async (_name, overlay, selector) => {
    render(<ThemeScope mode="dark">{overlay}</ThemeScope>)
    await expect.poll(() => document.querySelector(selector)).not.toBeNull()
    expect(document.querySelector(selector)!.closest('[data-mode="dark"]')).not.toBeNull()
    expect(await backdropOf(selector)).toEqual({ backgroundColor: 'rgba(0, 0, 0, 0.5)', opacity: '1' })
  })
})
