/**
 * Every close button has an icon button's shape (decisions/0033): the same
 * corners as an IconButton, which follow the brand's --button-border-radius.
 */

import { useEffect } from 'react'
import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'

import '../../../styles/brands/base-light.css'
import { IconButton } from '../../primitives/IconButton'
import { Alert } from '../Alert'
import { Drawer } from '../Drawer'
import { ToastProvider, useToast } from '../Toast'
import { Dialog } from './Dialog'

afterEach(cleanup)

function ShowToast() {
  const { toast } = useToast()
  useEffect(() => { toast({ title: 'Saved' }) }, [toast])
  return null
}

const closeButtons = {
  dialog: <Dialog open onOpenChange={() => {}} title="Sheet"><p>Text</p></Dialog>,
  drawer: <Drawer open title="Sheet"><p>Text</p></Drawer>,
  alert: <Alert dismissible title="Heads up">Text</Alert>,
  toast: <ToastProvider><ShowToast /></ToastProvider>,
}

describe('Close button', () => {
  test.each(Object.entries(closeButtons))('%s: the corners of an icon button', async (name, sheet) => {
    render(<><IconButton label="Reference" icon={<svg />} />{sheet}</>)
    await expect.poll(() => document.querySelector(`.${name}__close`)).not.toBeNull()
    const reference = getComputedStyle(screen.getByRole('button', { name: 'Reference', hidden: true })).borderRadius
    expect(reference).not.toBe('0px')
    expect(getComputedStyle(document.querySelector(`.${name}__close`)!).borderRadius).toBe(reference)
  })
})
