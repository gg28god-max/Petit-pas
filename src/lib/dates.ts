import { inNorthAmerica, pick } from '@/content/pick';
import { cvWords } from '@/content/generated/lists';
import type { Lang, Market } from '@/content/types';

export type YearMonth = { year: number; month?: number }; // month 1 to 12

function word(key: string, lang: Lang, market: Market): string {
  const t = cvWords[key];
  if (!t) throw new Error(`Missing CV word ${key}`);
  return pick(t, lang, market);
}

const capital = (s: string) => s.charAt(0).toLocaleUpperCase('fr') + s.slice(1);

export function monthName(month: number, lang: Lang, market: Market): string {
  const name = word('months', lang, market).split(', ')[month - 1];
  if (!name) throw new Error(`Bad month ${month}`);
  return name;
}

function oneDate(d: YearMonth, lang: Lang, market: Market): string {
  return d.month ? `${monthName(d.month, lang, market)} ${d.year}` : String(d.year);
}

/**
 * Date range for a CV entry (R-55, SDD section 11.2, bible section 17):
 * "January 2024 – December 2025" · « Janvier 2024 à décembre 2025 » (Québec) · « Janvier 2024 – Décembre 2025 » (France).
 * A French date at the start takes a capital; in the France style, both dates do.
 */
export function formatRange(
  start: YearMonth | undefined,
  end: YearMonth | undefined,
  current: boolean,
  lang: Lang,
  market: Market,
): string {
  const franceStyle = lang === 'fr' && !inNorthAmerica(market);
  const s = start && oneDate(start, lang, market);
  if (current && s) return capital(word('current', lang, market).replace('{start}', s));
  let e = end && oneDate(end, lang, market);
  if (s && e) {
    if (franceStyle) e = capital(e);
    return capital(word('range', lang, market).replace('{start}', s).replace('{end}', e));
  }
  return capital(s ?? e ?? '');
}
