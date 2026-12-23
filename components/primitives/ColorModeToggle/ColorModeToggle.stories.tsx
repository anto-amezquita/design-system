import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { ColorModeToggle } from './ColorModeToggle'
import type { ColorMode } from '@/lib/color-mode'
import { darkModeDecorator } from '@/lib/storybook'

const meta: Meta<typeof ColorModeToggle> = {
  title: 'Components/ColorModeToggle',
  component: ColorModeToggle,
  args: { mode: 'light', onModeChange: () => {} },
  argTypes: {
    mode: { control: 'inline-radio', options: ['light', 'dark'] },
    size: { control: 'inline-radio', options: ['md', 'sm'] },
  },
}

export default meta
type Story = StoryObj<typeof ColorModeToggle>

const row: React.CSSProperties = { display: 'flex', gap: 'var(--space-element-gap)', alignItems: 'center' }

// On a real page: const { mode, setPreference } = useColorMode()
// Here the mode is local, so the story doesn't change Storybook's own page.
export const Default: Story = {
  render: args => {
    const [mode, setMode] = useState<ColorMode>(args.mode)
    return <ColorModeToggle {...args} mode={mode} onModeChange={setMode} />
  },
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole('button', { name: 'Dark mode' })
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  },
}

export const States: Story = {
  render: () => (
    <div style={row}>
      <ColorModeToggle mode="light" onModeChange={() => {}} />
      <ColorModeToggle mode="dark" onModeChange={() => {}} />
    </div>
  ),
}

export const Small: Story = {
  render: () => (
    <div style={row}>
      <ColorModeToggle size="sm" mode="light" onModeChange={() => {}} />
      <ColorModeToggle size="sm" mode="dark" onModeChange={() => {}} />
    </div>
  ),
}

export const DarkMode: Story = {
  ...States,
  name: 'Dark mode',
  decorators: [darkModeDecorator],
}
