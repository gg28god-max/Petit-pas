// Reads a Hunspell dictionary (a development tool only): used by spelling.mjs and by the American spelling test.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);

/** Every form of every word in a Hunspell dictionary. Forms with an apostrophe (l'école) are split when typed, so they are skipped. */
export function expand(pkg) {
  const dir = dirname(require.resolve(pkg));
  const read = (name) => readFileSync(join(dir, name), 'utf8').split(/\r?\n/);
  const rules = new Map();
  const aff = read('index.aff');
  const long = aff.includes('FLAG long');
  const flagsOf = (s = '') => (long ? (s.match(/../g) ?? []) : [...s]);
  for (const line of aff) {
    const [type, flag, strip, add, cond] = line.split(/\s+/);
    if (type !== 'PFX' && type !== 'SFX') continue;
    if (!rules.has(flag)) rules.set(flag, { type, list: [] });
    if (cond === undefined) continue;
    const [text, more] = add.split('/');
    const at = cond === '.' ? null : new RegExp(type === 'PFX' ? `^${cond}` : `${cond}$`);
    rules.get(flag).list.push({ strip: strip === '0' ? '' : strip, add: text === '0' ? '' : text, at, more: flagsOf(more) });
  }
  const out = new Set();
  const grow = (word, flags, depth) => {
    if (!/['’0-9.-]/.test(word)) out.add(word.toLocaleLowerCase('fr'));
    if (depth === 3) return;
    for (const f of flags) {
      const rule = rules.get(f);
      if (!rule) continue;
      for (const r of rule.list) {
        if (r.add.includes("'") || (r.at && !r.at.test(word))) continue;
        if (rule.type === 'PFX' && word.startsWith(r.strip)) grow(r.add + word.slice(r.strip.length), depth ? [] : flags.filter((x) => rules.get(x)?.type === 'SFX'), depth + 1);
        else if (rule.type === 'SFX' && word.endsWith(r.strip)) grow(word.slice(0, word.length - r.strip.length) + r.add, r.more, depth + 1);
      }
    }
  };
  for (const line of read('index.dic').slice(1)) {
    const [entry] = line.split(/[\t ]/);
    const cut = entry.indexOf('/');
    grow(cut === -1 ? entry : entry.slice(0, cut), flagsOf(cut === -1 ? '' : entry.slice(cut + 1)), 0);
  }
  return out;
}
