/**
 * The fluid type sizes keep the two rules that let text grow when someone
 * zooms in (decisions/0008, WCAG 1.4.4), and each heading scale keeps its
 * order at every width (decisions/0013, 0030).
 *
 * Reads base's real tokens, so a new fluid size is checked without a change
 * here.
 */

import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const light = JSON.parse(readFileSync(new URL('../tokens/brands/base/light.json', import.meta.url), 'utf8'));

const CLAMP = /^clamp\(([\d.]+)rem, ([\d.]+)rem \+ ([\d.]+)vw, ([\d.]+)rem\)$/;
const fluid = Object.entries(light).filter(([name, token]) => name.startsWith('font-size-') && /vw|clamp/.test(token.$value));

/** The size in px at a viewport width, with a 16px root. */
function sizeAt(name, width) {
  const [min, base, vw, max] = light[name].$value.match(CLAMP).slice(1).map(Number);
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

describe('heading order', () => {
  it.each([
    ['compact', ['font-size-h1-fluid', 'font-size-h2-fluid', 'font-size-h3-fluid']],
    ['large', ['font-size-h1-large', 'font-size-h2-large', 'font-size-h3-large', 'font-size-h4-large']],
  ])('%s: no level is smaller than the one below it, from 200px to 2560px', (_, names) => {
    for (const width of widths) {
      const sizes = names.map(name => sizeAt(name, width));
      expect(sizes, `at ${width}px`).toEqual([...sizes].sort((a, b) => b - a));
    }
  });

  it('large: 48, 40, 32 and 24px on a phone, and 96, 64, 48 and 32px from a laptop up', () => {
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
