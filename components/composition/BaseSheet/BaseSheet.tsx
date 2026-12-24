'use client'

import * as RadixDialog from '@radix-ui/react-dialog'
import { XIcon } from '@phosphor-icons/react'
import { Heading } from '../../primitives/Heading'
import { VisuallyHidden } from '../../primitives/VisuallyHidden'
import { useThemeScopeAttributes } from '../../../lib/theme-scope'

export type BaseSheetProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  defaultOpen?: boolean
  modal?: boolean
  /** Must be a single DOM element — React.Fragment is not supported (Radix asChild). */
  trigger?: React.ReactElement
  triggerRef?: React.Ref<HTMLButtonElement>
  contentClassName: string
  /** CSS class for the overlay. Pass undefined to suppress the overlay entirely. */
  overlayClassName?: string
  /** Called as the content mounts, before Radix moves focus into it. */
  onOpenAutoFocus?: (e: Event) => void
  onCloseAutoFocus?: (e: Event) => void
  /** Called on pointer-down outside the content — call e.preventDefault() to prevent close. */
  onPointerDownOutside?: (e: Event) => void
  /** Called when Escape is pressed — call e.preventDefault() to prevent close. */
  onEscapeKeyDown?: (e: KeyboardEvent) => void
  /** BEM block prefix — drives all inner class names (e.g. "dialog" → dialog__header) */
  blockName: string
  closeLabel: string
  title: string
  /** Hide the title from sight. It still names the sheet for screen readers. */
  hideTitle?: boolean
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export function BaseSheet({
  open,
  onOpenChange,
  defaultOpen,
  modal,
  trigger,
  triggerRef,
  contentClassName,
  overlayClassName,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onPointerDownOutside,
  onEscapeKeyDown,
  blockName,
  closeLabel,
  title,
  hideTitle = false,
  description,
  children,
  footer,
}: BaseSheetProps) {
  const b = (element: string) => `${blockName}__${element}`

  // Content portals to <body>; this keeps a ThemeScope's brand and mode on it (decisions/0021).
  const scope = useThemeScopeAttributes()

  // Radix's Title renders <h2> by default and wires up aria-labelledby via
  // context — asChild preserves both while composing Heading for the visual
  // styling (docs/backlog.md migration). level=4 matches this title's static
  // H4 size (the same as AlertDialog's .dialog__title); as="h2" keeps the real
  // DOM tag unchanged. weight="title" is the bold weight both Dialog and
  // Drawer titles use (decisions/0010).
  const heading = (
    <RadixDialog.Title asChild>
      <Heading level={4} as="h2" weight="title" className={b('title')}>{title}</Heading>
    </RadixDialog.Title>
  )

  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange} defaultOpen={defaultOpen} modal={modal}>
      {trigger && (
        <RadixDialog.Trigger asChild ref={triggerRef}>
          {trigger}
        </RadixDialog.Trigger>
      )}

      <RadixDialog.Portal>
        {overlayClassName && <RadixDialog.Overlay {...scope} className={overlayClassName} />}
        <RadixDialog.Content
          {...scope}
          className={contentClassName}
          {...(!description && { 'aria-describedby': undefined })}
          onOpenAutoFocus={onOpenAutoFocus}
          onCloseAutoFocus={onCloseAutoFocus}
          onPointerDownOutside={onPointerDownOutside}
          onEscapeKeyDown={onEscapeKeyDown}
        >
          <div className={b('header')}>
            {hideTitle ? <VisuallyHidden as="div">{heading}</VisuallyHidden> : heading}
            <RadixDialog.Close className={b('close')} aria-label={closeLabel}>
              <XIcon size={16} weight="regular" aria-hidden="true" />
            </RadixDialog.Close>
          </div>

          {description && (
            <RadixDialog.Description className={b('description')}>
              {description}
            </RadixDialog.Description>
          )}

          <div className={b('body')}>{children}</div>

          {footer && <div className={b('footer')}>{footer}</div>}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}
