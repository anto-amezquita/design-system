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

// The overlays that render into document.body, outside the theme class.
// AME-110 tracks letting them render into a given container.
const OVERLAYS = 'Tooltip, Popover, Menu, ContextMenu, HoverCard, CommandPalette, Lightbox, AlertDialog, Drawer and Select'

export function designStudioLines(pkgName) {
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
    `\`data-color-mode\` only works on the element with the class; on a child without it, it does nothing. ${OVERLAYS} render into \`document.body\`, outside the class, so in a Design Studio frame they come out unstyled for now. Card's dark-mode rules and \`reset.css\` follow \`data-mode\` only: see the README's Design Studio section.`,
  ]
}
