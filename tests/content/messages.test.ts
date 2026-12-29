import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';

// R-34: every message exists in both languages with the same {placeholders}.
type Tree = Record<string, Record<string, string>>;

function flat(tree: Tree): Array<readonly [string, string]> {
  return Object.entries(tree).flatMap(([group, items]) =>
    Object.entries(items).map(([key, text]) => [`${group}.${key}`, text] as const),
  );
}

function args(text: string) {
  const names = new Set<string>();
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{') {
      if (depth === 0) {
        const m = text.slice(i + 1).match(/^\s*(\w+)\s*[,}]/);
        if (m?.[1]) names.add(m[1]);
      }
      depth++;
    } else if (text[i] === '}') depth--;
  }
  return [...names].sort();
}

const enMap = new Map(flat(en as Tree));
const frMap = new Map(flat(fr as Tree));
const base = (map: Map<string, string>) => [...map.keys()].filter((key) => !/__(FR|US)$/.test(key)).sort();

describe('messages parity', () => {
  it('has the same keys in English and French', () => {
    expect(base(frMap)).toEqual(base(enMap));
  });

  it('only adds France variants for keys that exist', () => {
    for (const key of frMap.keys()) {
      if (key.endsWith('__FR')) expect(enMap.has(key.slice(0, -4)), key).toBe(true);
    }
  });

  it('only adds American variants for keys that exist (R-105)', () => {
    const us = [...enMap.keys(), ...frMap.keys()].filter((key) => key.endsWith('__US'));
    expect(us.length).toBeGreaterThan(0);
    for (const key of us) expect(enMap.has(key.slice(0, -4)), key).toBe(true);
  });

  it.each([...frMap.keys()])('%s uses the same placeholders as English', (key) => {
    const english = enMap.get(key.replace(/__(FR|US)$/, '')) ?? '';
    expect(args(frMap.get(key) ?? '')).toEqual(args(english));
  });

  it('has no empty messages', () => {
    for (const [key, text] of [...enMap, ...frMap]) expect(text.trim(), key).not.toBe('');
  });

  it('uses French screen spacing: no space before ? or !, a no-break space before :', () => {
    for (const [key, text] of frMap) {
      expect(text, key).not.toMatch(/ [?!;]/);
      expect(text, key).not.toMatch(/ :/);
    }
  });
});
