import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Recomputes the contrast table in SDD section 17 from the real CSS file (T-05).
// Two scopes: the dark page (@theme) and the light patches inside it (@utility on-light).
const css = readFileSync('src/styles/globals.css', 'utf8');

function block(start: string): string {
  const from = css.indexOf(start);
  if (from < 0) throw new Error(`${start} not found in globals.css`);
  return css.slice(from, css.indexOf('\n}', from));
}

function read(text: string) {
  return Object.fromEntries([...text.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1], m[2]])) as Record<
    string,
    string
  >;
}

const dark = read(block('@theme {'));
// The light scope only overrides some names; everything else (fixed colours) comes from @theme.
const light = { ...dark, ...read(block('@utility on-light {')) };

function luminance(hex: string) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(tokens: Record<string, string>, fg: string, bg: string) {
  const a = luminance(tokens[fg] ?? '');
  const b = luminance(tokens[bg] ?? '');
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const TEXT = 4.5;
const NON_TEXT = 3;

type Pair = [fg: string, bg: string, min: number];

// The night page: text, the main button, outlines of controls, the focus ring.
const darkPairs: Pair[] = [
  ['foreground', 'background', TEXT],
  ['foreground', 'card', TEXT],
  ['foreground', 'accent', TEXT],
  ['muted-foreground', 'background', TEXT],
  ['muted-foreground', 'card', TEXT],
  ['muted-foreground', 'accent', TEXT],
  ['primary-foreground', 'primary', TEXT],
  ['primary-foreground', 'blurple-dark', TEXT],
  ['secondary-foreground', 'secondary', TEXT],
  ['secondary-foreground', 'fog', TEXT],
  ['primary', 'background', NON_TEXT],
  ['fog', 'background', NON_TEXT], // the underline of a text field
  ['ring', 'background', NON_TEXT],
  ['ring', 'card', NON_TEXT],
  ['mint', 'card', NON_TEXT],
];

// Light patches: the CV paper, "Not quite" and "Nice" panels, stage dots, pile stamps.
const lightPairs: Pair[] = [
  ['foreground', 'background', TEXT],
  ['foreground', 'card', TEXT],
  ['ink', 'sunny', TEXT],
  ['ink', 'mint', TEXT],
  ['ink', 'sky', TEXT],
  ['ink', 'coral', TEXT],
  ['ink', 'amber', TEXT],
  ['ink', 'lilac', TEXT],
  ['ink', 'peach', TEXT],
  ['ink', 'mint-tint', TEXT],
  ['ink', 'sunny-tint', TEXT],
  ['muted-foreground', 'card', TEXT],
  ['muted-foreground', 'amber', TEXT],
  ['muted-foreground', 'mint-tint', TEXT],
  ['muted-foreground', 'sky-tint', TEXT],
  ['primary-foreground', 'primary', TEXT],
  ['primary', 'card', TEXT],
  ['line', 'card', NON_TEXT],
  ['ring', 'card', NON_TEXT],
];

describe('design token contrast (WCAG 2.2 AA)', () => {
  it('finds every token it needs in globals.css', () => {
    for (const [fg, bg] of darkPairs) expect([dark[fg], dark[bg]], `${fg} / ${bg}`).toEqual([expect.stringMatching(/^#/), expect.stringMatching(/^#/)]);
    for (const [fg, bg] of lightPairs) expect([light[fg], light[bg]], `${fg} / ${bg}`).toEqual([expect.stringMatching(/^#/), expect.stringMatching(/^#/)]);
  });

  it.each(darkPairs)('night page: %s on %s reaches %s:1', (fg, bg, min) => {
    expect(ratio(dark, fg, bg)).toBeGreaterThanOrEqual(min);
  });

  it.each(lightPairs)('light patch: %s on %s reaches %s:1', (fg, bg, min) => {
    expect(ratio(light, fg, bg)).toBeGreaterThanOrEqual(min);
  });

  it('matches the ratios written in the SDD', () => {
    expect(ratio(dark, 'foreground', 'background')).toBeCloseTo(18.67, 1);
    expect(ratio(dark, 'primary-foreground', 'primary')).toBeCloseTo(4.61, 1);
    expect(ratio(dark, 'muted-foreground', 'card')).toBeCloseTo(8.0, 0);
    expect(ratio(light, 'ink', 'paper')).toBeCloseTo(14.39, 1);
  });

  // Each stage's question panel is a gradient with white text (globals.css, .stage-N).
  const stages = [...css.matchAll(/\.stage-(\d) \{ --stage-from: (#[0-9a-f]{6}); --stage-to: (#[0-9a-f]{6}); \}/g)];

  it('has a gradient for each of the 8 stages', () => {
    expect(stages.map((m) => m[1])).toEqual(['0', '1', '2', '3', '4', '5', '6', '7']);
  });

  it.each(stages.flatMap((m) => [[m[1], m[2]], [m[1], m[3]]]))('stage %s: white text on %s reaches 4.5:1', (_stage, hex) => {
    expect(ratio({ white: '#ffffff', stop: hex as string }, 'white', 'stop')).toBeGreaterThanOrEqual(TEXT);
  });

  it('defines each colour name only once in @theme', () => {
    const names = [...block('@theme {').matchAll(/^\s*--color-([a-z-]+):/gim)].map((m) => m[1]);
    const repeated = names.filter((name, i) => names.indexOf(name) !== i && name !== '*');
    expect(repeated).toEqual([]);
  });

  it('has no red in the palette, and "destructive" is white or ink, never red (R-09)', () => {
    expect(Object.keys(dark).some((name) => /red|rose/.test(name))).toBe(false);
    expect(dark.destructive).toBe('#ffffff');
    expect(light.destructive).toBe('#2b2140');
  });
});
