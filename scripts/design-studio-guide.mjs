/**
 * The Design Studio section of the agent-facing files: the generated skill
 * (build-skill.mjs) and llms.txt / llms-full.txt (build-llms-txt.mjs). One
 * source, so the three say the same thing (decisions/0029).
 *
 * The file-to-class list comes from the brand folders and designStudioClass(),
 * the same as the build, so a new brand shows up here without an edit.
 */

import { designStudioClass } from '../brand/build.mjs'
import { listBrands } from './brands.mjs'

// The overlays that render into document.body, outside the theme class, and
// the components that open one of them. AME-110 tracks letting them render
// into a given container.
const OVERLAYS = 'Tooltip, Popover, Menu, ContextMenu, HoverCard, CommandPalette, Lightbox, Dialog, AlertDialog, Drawer and Select'
const OPENS_OVERLAY = "Combobox, MultiSelect, DatePicker, DateRangePicker, TimePicker and TagInput (their Popover), DataTable's column filters (Select), TopNav's menu (Drawer) and SideNav's icon-rail tooltips"

// readmeUrl: the full URL of the README's Design Studio section, from site-urls.mjs.
export function designStudioLines(pkgName, readmeUrl) {
  const brands = ['base', ...listBrands()]
  return [
    '## Design Studio',
    '',
    'Building a design in Design Studio? It themes an element with a class and switches it to dark with `data-color-mode="dark"` on that same element. Import the brand\'s Design Studio file instead of the `styles/brands/` files, and load nothing else for tokens:',
    '',
    '```tsx',
    `import '${pkgName}/styles/design-studio/portfolio.css'`,
    '',
    '<div className="amezquita-theme" data-color-mode="dark">…</div>',
    '```',
    '',
    ...brands.map(brand => `- \`styles/design-studio/${brand}.css\`: \`.${designStudioClass(brand)}\``),
    '',
    `\`data-color-mode\` only works on the element with the class; on a child without it, it does nothing. ${OVERLAYS} render into \`document.body\`, outside the class, so in a Design Studio frame they come out unstyled for now, and so do the overlays opened by ${OPENS_OVERLAY}.`,
    '',
    'The file sets tokens only, not `color` or `background`. Put `color: var(--color-text-primary)` and `background: var(--color-surface-primary)` on the element with the class yourself: `reset.css` sets them on `body`, which is outside the class and has none of these tokens.',
    '',
    `Card's dark-mode rules follow \`data-mode\` only: see [the README's Design Studio section](${readmeUrl}).`,
  ]
}
