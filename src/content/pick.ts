import { americanizer } from '@/lib/us-english.mjs';
import { usWords } from './generated/us-words';
import type { Fr, Lang, Market, T } from './types';

/** Canada and the United States share Letter paper, Québec French and its date and spacing style (R-37, R-54, R-105). */
export const inNorthAmerica = (market: Market) => market === 'CA' || market === 'US';

/** The French text for a market: Québec for Canada and the United States, France for France and "somewhere else" (R-37). */
export function pickFr(fr: Fr, market: Market): string {
  return typeof fr === 'string' ? fr : inNorthAmerica(market) ? fr.CA : fr.FR;
}

const american = americanizer(usWords);

/** Our own English, with American words for the United States: "color", "resume" (R-105, bible 0.4). Never for what the person typed. */
export const pickEn = (en: string, market: Market): string => (market === 'US' ? american(en) : en);

/** One text from an English/French pair (SDD section 6.1). */
export function pick(t: T, lang: Lang, market: Market): string {
  if (market === 'US' && t.us) return t.us[lang];
  return lang === 'en' ? pickEn(t.en, market) : pickFr(t.fr, market);
}
