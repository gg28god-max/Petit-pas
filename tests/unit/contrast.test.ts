import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Recomputes the contrast table in SDD section 17 from the real CSS file (T-05).
const css = readFileSync('src/styles/globals.css', 'utf8');
const tokens = Object.fromEntries(
  [...css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1], m[2]]),
);

function luminance(hex: string) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(fg: string, bg: string) {
  const a = luminance(tokens[fg] ?? '');
  const b = luminance(tokens[bg] ?? '');
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const TEXT = 4.5;
const NON_TEXT = 3;

const pairs: Array<[fg: string, bg: string, min: number]> = [
  ['ink', 'paper', TEXT],
  ['ink', 'white', TEXT],
  ['ink', 'sunny', TEXT],
  ['ink', 'mint', TEXT],
  ['ink', 'sky', TEXT],
  ['ink', 'coral', TEXT],
  ['ink', 'amber', TEXT],
  ['ink', 'lilac', TEXT],
  ['ink', 'peach', TEXT],
  ['ink', 'sunny-tint', TEXT],
  ['ink', 'lilac-tint', TEXT],
  ['white', 'violet', TEXT],
  ['white', 'ink', TEXT],
  ['violet', 'paper', TEXT],
  ['violet', 'white', TEXT],
  ['muted', 'paper', TEXT],
  ['muted', 'white', TEXT],
  ['muted', 'amber', TEXT],
  ['muted', 'mint-tint', TEXT],
  ['muted', 'sky-tint', TEXT],
  ['muted', 'lilac-tint', TEXT],
  ['line', 'paper', NON_TEXT],
  ['line', 'white', NON_TEXT],
];

describe('design token contrast (WCAG 2.2 AA)', () => {
  it('finds every token it needs in globals.css', () => {
    for (const [fg, bg] of pairs) {
      expect(tokens[fg], fg).toMatch(/^#/);
      expect(tokens[bg], bg).toMatch(/^#/);
    }
  });

  it.each(pairs)('%s on %s reaches %s:1', (fg, bg, min) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(min);
  });

  it('matches the ratios written in the SDD', () => {
    expect(contrast('ink', 'paper')).toBeCloseTo(14.39, 1);
    expect(contrast('white', 'violet')).toBeCloseTo(6.08, 1);
    expect(contrast('line', 'paper')).toBeCloseTo(3.47, 1);
  });

  it('defines each colour name only once across the @theme blocks', () => {
    const names = [...css.matchAll(/^\s*--color-([a-z-]+):/gim)].map((m) => m[1]);
    const repeated = names.filter((name, i) => names.indexOf(name) !== i && name !== '*');
    expect(repeated).toEqual([]);
  });

  it('has no red in the palette (R-09)', () => {
    expect(Object.keys(tokens).some((name) => /red|rose|destructive/.test(name))).toBe(false);
  });
});
