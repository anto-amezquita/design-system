'use client'

import { forwardRef, useState } from 'react'
import { MoonIcon, SunIcon } from '@phosphor-icons/react'
import { IconButton } from '../IconButton'
import { cn } from '../../../lib/cn'
import type { ColorMode } from '../../../lib/color-mode'
import './ColorModeToggle.css'

type ColorModeToggleOwnProps = {
  /** The mode the page is in now, light or dark: `mode` from `useColorMode()`. */
  mode: ColorMode
  /** Called with the other mode on every press. Pass `setPreference` from `useColorMode()`, which applies the pick and remembers it. */
  onModeChange: (mode: ColorMode) => void
  /** The name a screen reader gets. Defaults to "Dark mode"; translate it, but keep it the same in both modes, since `aria-pressed` says whether it's on. */
  label?: string
  /** As on IconButton: `md` (default) is a 44px square, `sm` a smaller one whose hit area still reaches 44px. */
  size?: 'md' | 'sm'
  onClick?: (event: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void
}

// decisions/0007: native attributes reach the element.
type ColorModeToggleProps = Omit<React.HTMLAttributes<HTMLElement>, 'children' | 'aria-label' | 'aria-pressed' | 'onClick'> & ColorModeToggleOwnProps

/**
 * A light and dark switch: a sun in light, a moon in dark. It only shows and
 * reports the mode; `useColorMode()` applies and remembers it
 * (decisions/0032).
 */
export const ColorModeToggle = forwardRef<HTMLButtonElement | HTMLAnchorElement, ColorModeToggleProps>(function ColorModeToggle({
  mode,
  onModeChange,
  label = 'Dark mode',
  size = 'md',
  onClick,
  onPointerEnter,
  className,
  ...rest
}, ref) {
  const dark = mode === 'dark'
  // The server can't know the mode, so a dark page starts with the sun and
  // gets the moon once React runs. Until someone reaches for the button that
  // swap is instant, so it doesn't play on every page load.
  const [used, setUsed] = useState(false)

  return (
    <IconButton
      {...rest}
      ref={ref}
      label={label}
      size={size}
      aria-pressed={dark}
      className={cn('color-mode-toggle', used && 'color-mode-toggle--used', className)}
      onPointerEnter={event => {
        onPointerEnter?.(event)
        setUsed(true)
      }}
      onClick={event => {
        onClick?.(event)
        if (event.defaultPrevented) return
        setUsed(true)
        onModeChange(dark ? 'light' : 'dark')
      }}
      icon={
        <span className="color-mode-toggle__icons">
          <SunIcon className="color-mode-toggle__sun" weight="regular" />
          <MoonIcon className="color-mode-toggle__moon" weight="regular" />
        </span>
      }
    />
  )
})

ColorModeToggle.displayName = 'ColorModeToggle'
