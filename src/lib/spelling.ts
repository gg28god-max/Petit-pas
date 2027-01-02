import { usWords } from '@/content/generated/us-words';
import { pickEn } from '@/content/pick';
import type { Lang, Market } from '@/content/types';
import { fine, known } from '@/content/generated/spelling';
import type { CvState } from '@/store/schema';
import { distance, fold, MIN_LETTERS, reach, wordsOf } from './spelling-rules.mjs';
import type { Typed } from './typed-text';

// The gentle spelling check (R-104, SDD 8.8). It runs on the device. Load this file only where it is needed: it carries the word lists.

export type Slip = Typed & { word: string; better: string };

const words = { en: known.en.split(' '), fr: known.fr.split(' '), names: known.names.split(' ') };
const real = new Set([...words.en, ...words.fr, ...words.names, ...fine.split(' ')]);
const folded = new Map([...words.en, ...words.fr, ...words.names].map((w) => [w, fold(w)]));

/** "neighborhood" → "neighbourhood". Only pairs that are one word spelled two ways, not "packages" and "parcels". */
const canadian = new Map(Object.entries(usWords).filter(([ca, us]) => distance(ca, us, 2) <= 2).map(([ca, us]) => [us, ca]));
const local = (word: string, market: Market) => (market === 'US' ? pickEn(word, market) : (canadian.get(word) ?? word));

/** The person's capitals, kept: "Resturant" → "Restaurant", "RESTURANT" → "RESTAURANT". */
const dress = (better: string, word: string) =>
  word === word.toLocaleUpperCase('fr') ? better.toLocaleUpperCase('fr') : /^\p{Lu}/u.test(word) ? better[0]!.toLocaleUpperCase('fr') + better.slice(1) : better;

/** A better spelling, or null when the word is fine, or when we can't tell. */
export function suggest(word: string, lang: Lang, market: Market = 'CA'): string | null {
  const w = word.toLocaleLowerCase('fr');
  if (w.length < MIN_LETTERS || real.has(w)) return null;
  const f = fold(w);
  const far = reach(f);
  let best: { word: string; n: number } | null = null;
  // The language of the CV first, so it wins a tie.
  for (const k of [...words[lang], ...words[lang === 'en' ? 'fr' : 'en'], ...words.names]) {
    const kf = folded.get(k)!;
    if (kf[0] !== f[0] || Math.abs(kf.length - f.length) > far) continue;
    const n = distance(f, kf, far);
    if (n > far || (best && n >= best.n)) continue;
    best = { word: k, n };
  }
  if (!best) return null;
  // Only the accents differ: a mistake in French, a habit in English.
  if (best.n === 0 && lang === 'en') return null;
  return dress(lang === 'en' ? local(best.word, market) : best.word, word);
}

export function findSlips(typed: Typed[], kept: CvState['keptWords'], market: Market = 'CA'): Slip[] {
  return typed.flatMap((t) => {
    const ours = new Set(wordsOf(t.built ?? '').map((w) => w.toLocaleLowerCase('fr')));
    return [...new Set(wordsOf(t.text))].flatMap((word) => {
      if (kept.includes(word.toLocaleLowerCase('fr')) || ours.has(word.toLocaleLowerCase('fr'))) return [];
      const better = suggest(word, t.lang, market);
      return better ? [{ ...t, word, better }] : [];
    });
  });
}
