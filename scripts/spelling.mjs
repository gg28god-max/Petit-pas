// The word lists behind the gentle spelling check (R-104, SDD 8.8): npm run spelling.
// known: words this app knows. A typed word is only ever compared with these.
// fine: real English and French words that look like a known one, so they are never questioned.
// Both are worked out here, so the app needs no dictionary. The dictionaries are development tools only.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { distance, fold, MIN_LETTERS, reach, wordsOf } from '../src/lib/spelling-rules.mjs';

const require = createRequire(import.meta.url);

/** Every form of every word in a Hunspell dictionary. Forms with an apostrophe (l'école) are split when typed, so they are skipped. */
function expand(pkg) {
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

const en = new Set([...expand('dictionary-en'), ...expand('dictionary-en-ca')]);
const fr = expand('dictionary-fr');
const source = (name) => readFileSync(new URL(`../src/content/${name}`, import.meta.url), 'utf8');
const lists = source('generated/lists.ts');
const bible = readFileSync(new URL('../docs/03-content-bible.md', import.meta.url), 'utf8');
const row = (key) => bible.match(new RegExp(`^\\| ${key} \\| (.*) \\|$`, 'm'))[1].split(',').map((w) => w.trim());

const first = { en: row('spell_en'), fr: row('spell_fr') };
for (const [lang, dict] of [['en', en], ['fr', fr]]) {
  const wrong = first[lang].filter((w) => !dict.has(w));
  if (wrong.length) throw new Error(`Not in the ${lang} dictionary: ${wrong.join(', ')}`);
}
// The words of the job titles, schools, certificates and skills. The everyday words come first: they win a tie.
const skillNames = [...source('generated/skills.ts').matchAll(/"name": (\{[\s\S]*?\n {4}\})/g)].map((m) => m[1]).join(' ');
const text = [source('roles.ts'), lists, skillNames].join(' ');
const strings = [...text.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g)].map((m) => m[1] ?? m[2]).filter((x) => !/^[a-z]+\.[a-z-]+$/.test(x));
const all = [...new Set(strings.flatMap(wordsOf).map((w) => w.toLocaleLowerCase('fr')))].filter((w) => w.length >= MIN_LETTERS);
const tools = new Set([...skillNames.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].flatMap((m) => wordsOf(m[1])).map((w) => w.toLocaleLowerCase('fr')));
const known = {
  en: [...new Set([...first.en, ...all.filter((w) => en.has(w))])].filter((w) => w.length >= MIN_LETTERS),
  fr: [...new Set([...first.fr, ...all.filter((w) => fr.has(w))])].filter((w) => w.length >= MIN_LETTERS),
  names: all.filter((w) => tools.has(w) && !en.has(w) && !fr.has(w)),
};

const ask = new Set(row('spell_ask'));
const everyKnown = [...new Set([...known.en, ...known.fr, ...known.names])];
const isKnown = new Set(everyKnown);
const byStart = new Map();
for (const w of everyKnown) {
  const k = fold(w)[0];
  byStart.set(k, [...(byStart.get(k) ?? []), [w, fold(w)]]);
}
const fine = [...new Set([...en, ...fr])]
  .filter((w) => w.length >= MIN_LETTERS && !isKnown.has(w) && !ask.has(w))
  .filter((w) => {
    const f = fold(w);
    const far = reach(f);
    return (byStart.get(f[0]) ?? []).some(([, k]) => Math.abs(k.length - f.length) <= far && distance(f, k, far) <= far);
  })
  .sort((a, b) => (a < b ? -1 : 1));

writeFileSync(
  new URL('../src/content/generated/spelling.ts', import.meta.url),
  `// Generated by scripts/spelling.mjs (npm run spelling). Do not edit by hand.\n` +
    `// "fine" comes from the French dictionary of Grammalecte (Olivier R. and contributors, MPL 2.0: https://mozilla.org/MPL/2.0/)\n` +
    `// and the English SCOWL word lists (Kevin Atkinson and contributors). This file is available under the MPL 2.0.\n` +
    `export const known = { en: '${known.en.join(' ')}', fr: '${known.fr.join(' ')}', names: '${known.names.join(' ')}' };\n` +
    `export const fine = '${fine.join(' ')}';\n`,
);
console.log(`spelling: ${known.en.length} English, ${known.fr.length} French, ${known.names.length} names, ${fine.length} fine (dictionaries: ${en.size} and ${fr.size} words)`);
