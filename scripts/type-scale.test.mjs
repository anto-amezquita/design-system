/**
 * The fluid type sizes keep the two rules that let text grow when someone
 * zooms in (decisions/0008, WCAG 1.4.4), and each heading scale keeps its
 * order at every width (decisions/0013, 0030).
 *
 * Reads the real tokens, so a new fluid size, or a brand's own heading size,
 * is checked without a change here.
 */

import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { makeResolver } from '../lib/resolve-token.mjs';
import { loadBrands } from './brands.mjs';

const light = JSON.parse(readFileSync(new URL('../tokens/brands/base/light.json', import.meta.url), 'utf8'));
const primitives = JSON.parse(readFileSync(new URL('../tokens/global.json', import.meta.url), 'utf8'));
const brands = [{ name: 'base', light: {} }, ...loadBrands()];

const CLAMP = /^clamp\(([\d.]+)rem, ([\d.]+)rem \+ ([\d.]+)vw, ([\d.]+)rem\)$/;
const FIXED = /^([\d.]+)(px|rem)$/;
const fluid = Object.entries(light).filter(([name, token]) => name.startsWith('font-size-') && /vw|clamp/.test(token.$value));

/** The size in px at a viewport width, with a 16px root. `tokens` is base, or base with a brand over it. */
function sizeAt(name, width, tokens = light) {
  const value = makeResolver(tokens, primitives)(name);
  const fixed = value.match(FIXED);
  if (fixed) return Number(fixed[1]) * (fixed[2] === 'rem' ? 16 : 1);
  const [min, base, vw, max] = value.match(CLAMP).slice(1).map(Number);
  return Math.min(Math.max(min * 16, base * 16 + (vw * width) / 100), max * 16);
}

const widths = Array.from({ length: 237 }, (_, i) => 200 + i * 10);

describe('fluid type sizes', () => {
  it('finds them', () => {
    expect(fluid.map(([name]) => name)).toEqual(expect.arrayContaining(['font-size-h1-fluid', 'font-size-h1-large']));
  });

  it.each(fluid.map(([name, token]) => [name, token.$value]))('%s mixes rem and vw, and is at most 2.5x its smallest', (name, value) => {
    const parts = value.match(CLAMP);
    expect(parts, `${name}: ${value} is not clamp(rem, rem + vw, rem)`).not.toBeNull();
    const [min, base, , max] = parts.slice(1).map(Number);
    expect(base).toBeGreaterThan(0);
    expect(max / min).toBeLessThanOrEqual(2.5);
  });
});

const compact = ['font-size-h1-fluid', 'font-size-h2-fluid', 'font-size-h3-fluid', 'font-size-h4', 'font-size-h5'];
const large = ['font-size-h1-large', 'font-size-h2-large', 'font-size-h3-large', 'font-size-h4-large', 'font-size-h5'];

/** Levels left out of a brand's check, each with the reason. */
const EXCEPTIONS = {
  // Level 4 is a fixed 28px, for bold card titles, and level 3 starts at 24px on a phone.
  'demo-warm compact': ['font-size-h4'],
};

/** The first width where a level is smaller than the one below it, or null. */
function outOfOrder(names, tokens) {
  for (const width of widths) {
    const sizes = names.map(name => sizeAt(name, width, tokens));
    if (sizes.some((size, i) => i > 0 && size > sizes[i - 1])) return { width, sizes };
  }
  return null;
}

// Levels 4 and 5 are tokens a brand may set, so every brand here is checked.
describe('heading order', () => {
  it.each(brands.flatMap(brand => [[brand.name, 'compact', compact, brand.light], [brand.name, 'large', large, brand.light]]))(
    '%s, %s: no level is smaller than the one below it, from 200px to 2560px',
    (brand, scale, names, overrides) => {
      const skipped = EXCEPTIONS[`${brand} ${scale}`] ?? [];
      expect(outOfOrder(names.filter(name => !skipped.includes(name)), { ...light, ...overrides })).toBeNull();
    },
  );

  it('every exception is still needed', () => {
    for (const key of Object.keys(EXCEPTIONS)) {
      const [name, scale] = key.split(' ');
      const brand = brands.find(b => b.name === name);
      expect(outOfOrder(scale === 'large' ? large : compact, { ...light, ...brand.light }), key).not.toBeNull();
    }
  });

  it('catches a brand whose level 5 is larger than level 4 on a phone', () => {
    expect(outOfOrder(large, { ...light, 'font-size-h5': { $value: '26px', $type: 'dimension' } })).not.toBeNull();
  });

  it('large: 48, 40, 32 and 24px on a phone, and 96, 64, 48 and 32px from 1440px up', () => {
    const at = width => [1, 2, 3, 4].map(level => Math.round(sizeAt(`font-size-h${level}-large`, width)));
    expect(at(375)).toEqual([48, 40, 32, 24]);
    expect(at(1440)).toEqual([96, 64, 48, 32]);
    expect(at(1920)).toEqual([96, 64, 48, 32]);
  });

  it('large: every level is at least 6px apart from the next, so they read as different sizes', () => {
    for (const width of widths) {
      const sizes = [1, 2, 3, 4].map(level => sizeAt(`font-size-h${level}-large`, width));
      for (let i = 1; i < sizes.length; i++) expect(sizes[i - 1] - sizes[i], `level ${i} to ${i + 1} at ${width}px`).toBeGreaterThanOrEqual(6);
    }
  });
});
