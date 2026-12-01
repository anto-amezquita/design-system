/**
 * styles/design-studio/<brand>.css must give an element with the brand's class
 * exactly what base-light + base-dark + <brand>-light + <brand>-dark give a
 * whole page, for every token, in both modes, with nothing loaded but that one
 * file (decisions/0029). Runs in Chromium so the real cascade decides, the same
 * way lib/brand-scope.test.ts checks the scoped files.
 */

import { afterEach, describe, expect, it } from 'vitest'

const read = (files: Record<string, string>) =>
  Object.fromEntries(Object.entries(files).map(([file, css]) => [file.split('/').pop()!.replace(/\.css$/, ''), css]))

const brandFiles = read(import.meta.glob<string>('../styles/brands/*.css', { query: '?raw', import: 'default', eager: true }))
const studioFiles = read(import.meta.glob<string>('../styles/design-studio/*.css', { query: '?raw', import: 'default', eager: true }))

// Written out, not from designStudioClass(): brand/build.mjs imports node:fs, which can't load in the browser, and a second list catches a renamed class.
const CLASS: Record<string, string> = {
  base: 'base-theme',
  'demo-cool': 'demo-cool-theme',
  'demo-soft': 'demo-soft-theme',
  'demo-warm': 'demo-warm-theme',
  portfolio: 'amezquita-theme',
}

type Mode = 'light' | 'dark'

// Every custom property any file under test declares, so a token one file sets
// and the other leaves out shows up as a difference, not a skip.
const CSS_VARS = [
  ...new Set(
    [...Object.values(brandFiles), ...Object.values(studioFiles)].flatMap(css =>
      [...css.matchAll(/^\s+(--[\w-]+):/gm)].map(([, name]) => name),
    ),
  ),
]

function load(css: string[], htmlMode: Mode | null, body: string) {
  document.head.querySelectorAll('style[data-design-studio-test]').forEach(s => s.remove())
  const style = document.createElement('style')
  style.dataset.designStudioTest = ''
  style.textContent = css.join('\n')
  document.head.append(style)
  if (htmlMode) document.documentElement.dataset.mode = htmlMode
  else delete document.documentElement.dataset.mode
  document.body.innerHTML = body
}

function valuesOf(selector: string) {
  const el = document.querySelector(selector)
  if (!el) throw new Error(`No element matches ${selector}`)
  const style = getComputedStyle(el)
  return Object.fromEntries(CSS_VARS.map(v => [v, style.getPropertyValue(v).trim()]))
}

// What a whole page shows with the existing files, in the README's load order.
function wholePage(brand: string, mode: Mode) {
  const css = [brandFiles['base-light'], brandFiles['base-dark']]
  if (brand !== 'base') css.push(brandFiles[`${brand}-light`], brandFiles[`${brand}-dark`])
  load(css, mode, '<div id="probe"></div>')
  return valuesOf('#probe')
}

afterEach(() => {
  document.head.querySelectorAll('style[data-design-studio-test]').forEach(s => s.remove())
  delete document.documentElement.dataset.mode
  document.body.innerHTML = ''
})

it('has one file per brand, and every brand has one', () => {
  expect(Object.keys(studioFiles).sort()).toEqual(Object.keys(CLASS).sort())
})

for (const [brand, className] of Object.entries(CLASS)) {
  describe(`design-studio/${brand}.css`, () => {
    it(`gives .${className} what the page files give a light page`, () => {
      const expected = wholePage(brand, 'light')
      load([studioFiles[brand]], null, `<div id="probe" class="${className}"></div>`)
      expect(valuesOf('#probe')).toEqual(expected)
    })

    it(`gives .${className}[data-color-mode="dark"] what the page files give a dark page`, () => {
      const expected = wholePage(brand, 'dark')
      load([studioFiles[brand]], null, `<div id="probe" class="${className}" data-color-mode="dark"></div>`)
      expect(valuesOf('#probe')).toEqual(expected)
    })

    it('sets nothing outside the class', () => {
      load([studioFiles[brand]], 'dark', `<div id="outside" data-brand="${brand}" data-color-mode="dark"></div>`)
      const values = valuesOf('#outside')
      expect(Object.values(values).filter(Boolean)).toEqual([])
    })
  })
}
