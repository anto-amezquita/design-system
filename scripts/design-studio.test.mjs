/**
 * The Design Studio files' selectors (decisions/0029): each one scopes to its
 * brand's class, with dark under [data-color-mode="dark"], and never uses the
 * selectors the page files do. lib/design-studio.test.ts checks the values in
 * a browser.
 */

import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import StyleDictionary from 'style-dictionary'
import { describe, expect, it } from 'vitest'

import { buildDesignStudioCss, designStudioClass } from '../brand/build.mjs'

const files = readdirSync('styles/design-studio').filter(f => f.endsWith('.css'))
const selectorsOf = source => [...source.matchAll(/^([^{}\n/][^{}]*)\{/gm)].map(([, s]) => s.split(',').map(p => p.trim()))

describe('styles/design-studio', () => {
  it('names portfolio\'s class amezquita-theme and every other brand <brand>-theme', () => {
    expect(designStudioClass('portfolio')).toBe('amezquita-theme')
    expect(designStudioClass('base')).toBe('base-theme')
    expect(designStudioClass('demo-cool')).toBe('demo-cool-theme')
  })

  for (const file of files) {
    const brand = file.replace(/\.css$/, '')
    const css = readFileSync(`styles/design-studio/${file}`, 'utf8')
    const className = designStudioClass(brand)

    describe(file, () => {
      it(`has a light block on .${className}, then a dark block`, () => {
        expect(selectorsOf(css)).toEqual([[`.${className}`], [`.${className}[data-color-mode="dark"]`]])
      })

      it('never uses :root, [data-mode] or [data-brand]', () => {
        expect(css).not.toContain(':root')
        expect(css).not.toContain('data-mode')
        expect(css).not.toContain('data-brand')
      })
    })
  }

  // No brand here has an empty dark block, but Style Dictionary writes nothing
  // for a file whose filter leaves no tokens, so the build has to write the
  // empty rule itself, as buildBrandCss() does for an empty <brand>-dark.css.
  it('writes an empty dark block when nothing changes in dark', async () => {
    const root = mkdtempSync(join(tmpdir(), 'design-studio-'))
    try {
      const write = (file, json) => {
        mkdirSync(join(root, 'tokens', file, '..'), { recursive: true })
        writeFileSync(join(root, 'tokens', file), JSON.stringify(json))
      }
      write('global.json', { color: { white: { $value: '#FFFFFF', $type: 'color' } } })
      write('components/demo.json', { 'demo-background': { $value: '{color-surface-primary}', $type: 'color' } })
      write('brands/base/light.json', { 'color-surface-primary': { $value: '{color.white}', $type: 'color' } })
      write('brands/base/dark.json', {})
      write('contrast-pairs.json', [])

      const file = await buildDesignStudioCss({ StyleDictionary, name: 'base', outDir: join(root, 'out'), root })
      const css = readFileSync(file, 'utf8')

      expect(css).not.toContain('undefined')
      expect(selectorsOf(css)).toEqual([['.base-theme'], ['.base-theme[data-color-mode="dark"]']])
      expect(css).toMatch(/\.base-theme\[data-color-mode="dark"\] \{\s*color-scheme: dark;\s*\}/)
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
})
