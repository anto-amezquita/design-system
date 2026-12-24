'use client'

import { cn } from '../../../lib/cn'
import { useSheetFocusRestore } from '../../../hooks/useSheetFocusRestore'
import { BaseSheet } from '../BaseSheet'
import './Drawer.css'

type DrawerSide = 'right' | 'left' | 'bottom'
type DrawerSize = 'sm' | 'md' | 'lg' | 'full'

type DrawerOwnProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  defaultOpen?: boolean
  // Must be a single DOM element — React.Fragment is not supported (Radix asChild).
  trigger?: React.ReactElement
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
  modal?: boolean
  /** Call e.preventDefault() to prevent the drawer from closing on outside click. */
  onPointerDownOutside?: (e: Event) => void
  /** Call e.preventDefault() to prevent the drawer from closing on Escape key. */
  onEscapeKeyDown?: (e: KeyboardEvent) => void
}

type DrawerPanelProps = {
  /**
   * `'panel'` (default) has a visible title and the width `size` gives it.
   * `'menu'` is for a site's menu: it fills a phone and is a 384px panel from
   * tablet up, hides the title from sight (screen readers still get it), sets
   * the content half way down, and leaves the footer's layout to you. See
   * decisions/0033.
   */
  variant?: 'panel'
  /** The edge it comes from. A menu takes `'right'` or `'left'`, and its close button sits on that side. */
  side?: DrawerSide
  /** The width (or height, from the bottom) of a panel. A menu has its own and doesn't take this. */
  size?: DrawerSize
}

type DrawerMenuProps = {
  variant: 'menu'
  side?: 'right' | 'left'
  /** A menu has its own width. */
  size?: never
}

type DrawerProps = DrawerOwnProps & (DrawerPanelProps | DrawerMenuProps)

export function Drawer({
  open,
  onOpenChange,
  defaultOpen,
  trigger,
  title,
  description,
  children,
  footer,
  variant = 'panel',
  side = 'right',
  size = 'md',
  modal = true,
  onPointerDownOutside,
  onEscapeKeyDown,
}: DrawerProps) {
  const { triggerRef, onOpenAutoFocus, onCloseAutoFocus } = useSheetFocusRestore(modal, trigger, 'Drawer')

  const contentClass = cn(
    'drawer__content',
    side !== 'right' && `drawer__content--${side}`,
    variant === 'menu' ? 'drawer__content--menu' : size !== 'md' && `drawer__content--${size}`,
  )

  return (
    <BaseSheet
      open={open}
      onOpenChange={onOpenChange}
      defaultOpen={defaultOpen}
      modal={modal}
      trigger={trigger}
      triggerRef={triggerRef}
      contentClassName={contentClass}
      overlayClassName={modal !== false ? 'drawer__overlay' : undefined}
      blockName="drawer"
      closeLabel="Close drawer"
      title={title}
      hideTitle={variant === 'menu'}
      description={description}
      footer={footer}
      onPointerDownOutside={onPointerDownOutside}
      onEscapeKeyDown={onEscapeKeyDown}
      onOpenAutoFocus={onOpenAutoFocus}
      onCloseAutoFocus={onCloseAutoFocus}
    >
      {children}
    </BaseSheet>
  )
}
