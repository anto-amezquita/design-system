/**
 * Every overlay dims the page with the same see-through colour,
 * --color-backdrop (decisions/0034), in light and in dark. A solid backdrop
 * would hide the page, and two different ones would dim it unevenly.
 */

import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import '../../../styles/brands/base-light.css'
import { AlertDialog } from '../AlertDialog'
import { CommandPalette } from '../CommandPalette'
import { Drawer } from '../Drawer'
import { ThemeScope } from '../ThemeScope'
import { Dialog } from './Dialog'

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
    expect(await backdropOf(selector)).toEqual({ backgroundColor: 'rgba(0, 0, 0, 0.5)', opacity: '1' })
  })
})
