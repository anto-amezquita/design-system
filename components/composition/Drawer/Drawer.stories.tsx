import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, waitFor, within } from 'storybook/test'
import { useState } from 'react'
import { Drawer } from './Drawer'
import { Button } from '@/components/primitives/Button'
import { Checkbox } from '@/components/primitives/Checkbox'
import { ColorModeToggle } from '@/components/primitives/ColorModeToggle'
import { Heading } from '@/components/primitives/Heading'
import { IconButton } from '@/components/primitives/IconButton'
import { EnvelopeSimpleIcon, GithubLogoIcon, LinkedinLogoIcon, ListIcon } from '@phosphor-icons/react'
import { ThemeScope } from '../ThemeScope'

const meta: Meta<typeof Drawer> = {
  title: 'Components/Drawer',
  component: Drawer,
  argTypes: {
    side: { control: 'radio', options: ['right', 'left', 'bottom'] },
    size: { control: 'radio', options: ['sm', 'md', 'lg', 'full'] },
  },
}

export default meta
type Story = StoryObj<typeof Drawer>

export const Default: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <Drawer
        open={open}
        onOpenChange={setOpen}
        trigger={<Button onClick={() => setOpen(true)}>Open drawer</Button>}
        title="Settings"
        description="Configure your preferences below."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => setOpen(false)}>Save changes</Button>
          </>
        }
      >
        <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
          Drawer body content goes here.
        </p>
      </Drawer>
    )
  },
}

export const FilterPanel: Story = {
  name: 'Filter panel (with Checkboxes)',
  render: () => {
    const [open, setOpen] = useState(false)
    const [filters, setFilters] = useState({
      design: true,
      frontend: false,
      ai: true,
      research: false,
      strategy: false,
    })

    const toggle = (key: keyof typeof filters) =>
      setFilters(prev => ({ ...prev, [key]: !prev[key] }))

    const activeCount = Object.values(filters).filter(Boolean).length

    return (
      <Drawer
        open={open}
        onOpenChange={setOpen}
        trigger={
          <Button variant="secondary" onClick={() => setOpen(true)}>
            Filter {activeCount > 0 ? `(${activeCount})` : ''}
          </Button>
        }
        title="Filter projects"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setFilters({ design: false, frontend: false, ai: false, research: false, strategy: false })}>
              Clear all
            </Button>
            <Button onClick={() => setOpen(false)}>Apply</Button>
          </>
        }
      >
        <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <legend style={{ fontWeight: 'var(--font-weight-semibold)', marginBottom: '8px', color: 'var(--color-text-primary)', fontSize: 'var(--font-size-sm)' }}>
            Discipline
          </legend>
          {(Object.keys(filters) as (keyof typeof filters)[]).map(key => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Checkbox
                id={`filter-${key}`}
                checked={filters[key]}
                onCheckedChange={() => toggle(key)}
              />
              <label
                htmlFor={`filter-${key}`}
                style={{ cursor: 'pointer', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)' }}
              >
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </label>
            </div>
          ))}
        </fieldset>
      </Drawer>
    )
  },
}

export const AllSides: Story = {
  name: 'All sides',
  render: () => {
    const [side, setSide] = useState<'right' | 'left' | 'bottom' | null>(null)
    return (
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {(['right', 'left', 'bottom'] as const).map(s => (
          <Button key={s} variant="secondary" onClick={() => setSide(s)}>
            From {s}
          </Button>
        ))}
        <Drawer
          open={side !== null}
          onOpenChange={open => { if (!open) setSide(null) }}
          title={`Drawer — ${side}`}
          description={`Slides in from the ${side}.`}
          side={side ?? 'right'}
        >
          <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
            Content inside a {side} drawer.
          </p>
        </Drawer>
      </div>
    )
  },
}

export const Sizes: Story = {
  name: 'Size variants',
  render: () => {
    const [size, setSize] = useState<'sm' | 'md' | 'lg' | 'full' | null>(null)
    return (
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {(['sm', 'md', 'lg', 'full'] as const).map(s => (
          <Button key={s} variant="secondary" onClick={() => setSize(s)}>
            {s}
          </Button>
        ))}
        <Drawer
          open={size !== null}
          onOpenChange={open => { if (!open) setSize(null) }}
          title={`${size?.toUpperCase()} drawer`}
          size={size ?? 'md'}
        >
          <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
            max-width: {size === 'sm' ? '320px' : size === 'md' ? '480px' : size === 'lg' ? '640px' : '100%'}
          </p>
        </Drawer>
      </div>
    )
  },
}

// A site's menu: links half way down, contact and the theme switch at the foot.
// Open from the start, like `Open` below, at phone and tablet width.
export const Menu: Story = {
  name: 'Menu',
  tags: ['!autodocs'],
  parameters: {
    chromatic: { viewports: [375, 768] },
    a11y: { config: { rules: [{ id: 'color-contrast', selector: '[role="dialog"], [role="dialog"] *' }] } },
  },
  play: async () => {
    const menu = await within(document.body).findByRole('dialog', { name: 'Menu' })
    await waitFor(() => expect(menu).toBeVisible())
  },
  render: () => (
    <Drawer
      defaultOpen
      variant="menu"
      title="Menu"
      trigger={<IconButton label="Menu" icon={<ListIcon />} />}
      footer={
        <section aria-labelledby="menu-contact">
          <Heading level={5} as="h3" id="menu-contact">Say hello</Heading>
          {/* The icons, not their touch areas, start and end on the text edge. */}
          <div style={{ display: 'flex', marginInline: 'calc((var(--size-touch-target) - var(--size-icon-md)) / -2)' }}>
            <IconButton label="Email" icon={<EnvelopeSimpleIcon />} />
            <IconButton label="LinkedIn" icon={<LinkedinLogoIcon />} />
            <IconButton label="GitHub" icon={<GithubLogoIcon />} />
            <ColorModeToggle style={{ marginInlineStart: 'auto' }} mode="light" onModeChange={() => {}} />
          </div>
        </section>
      }
    >
      <nav aria-label="Main">
        <ul style={{ display: 'grid', gap: 'var(--space-element-gap)', margin: 0, padding: 0, listStyle: 'none' }}>
          {['Work', 'About', 'Resources'].map(label => (
            <li key={label}>
              <a href="#menu" style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-family-base)', fontSize: 'var(--font-size-xl)', fontWeight: 'var(--font-weight-title)', textDecoration: 'none' }}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </Drawer>
  ),
}

export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [
    (Story) => (
      // A ThemeScope, not a plain data-mode div: the drawer portals to <body>
      // and only follows the dark mode out of a scope (decisions/0021).
      <ThemeScope mode="dark" style={{ background: 'var(--color-surface-primary)', padding: '24px', borderRadius: '8px', minHeight: '200px' }}>
        <Story />
      </ThemeScope>
    ),
  ],
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <Drawer
        open={open}
        onOpenChange={setOpen}
        trigger={<Button onClick={() => setOpen(true)}>Open in dark mode</Button>}
        title="Dark mode drawer"
        description="Verify colors and borders look correct in dark mode."
        footer={<Button onClick={() => setOpen(false)}>Close</Button>}
      >
        <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
          Background, border, text, and close button should all use dark mode tokens.
        </p>
      </Drawer>
    )
  },
}

// Renders open from the start, for Chromatic and /design-sync: both capture a
// story without running clicks, so the closed stories above only ever showed
// the trigger. Kept off the docs page, where an open overlay would cover it.
export const Open: Story = {
  name: 'Open',
  tags: ['!autodocs'],
  parameters: {
    a11y: {
      config: {
        rules: [
          {
            // While a modal is open, the page behind it is inert and hidden
            // from assistive tech, and the backdrop dims its trigger to
            // ~1.3:1. Contrast is checked where it matters: the open dialog
            // and everything in it. Every other rule checks the whole page.
            id: 'color-contrast',
            selector: '[role="dialog"], [role="dialog"] *',
          },
        ],
      },
    },
  },
  play: async () => {
    const overlay = await within(document.body).findByRole('dialog', { name: 'Settings' })
    // Past its entrance animation.
    await waitFor(() => expect(overlay).toBeVisible())
  },
  render: () => (
    <Drawer
      defaultOpen
      trigger={<Button>Open drawer</Button>}
      title="Settings"
      description="Configure your preferences below."
      footer={
        <>
          <Button variant="ghost">Cancel</Button>
          <Button>Save changes</Button>
        </>
      }
    >
      <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
        Drawer body content goes here.
      </p>
    </Drawer>
  ),
}
