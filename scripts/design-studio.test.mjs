/**
 * The Design Studio files' selectors (decisions/0029): each one scopes to its
 * brand's class, with dark under [data-color-mode="dark"], and never uses the
 * selectors the page files do. lib/design-studio.test.ts checks the values in
 * a browser.
 */

import { readdirSync, readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { designStudioClass } from '../brand/build.mjs'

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
})
