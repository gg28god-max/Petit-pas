import type { Fr, Lang, Market, T } from './types';

/** The French text for a market: Québec for Canada, France for France and "somewhere else" (R-37). */
export function pickFr(fr: Fr, market: Market): string {
  return typeof fr === 'string' ? fr : market === 'CA' ? fr.CA : fr.FR;
}

/** One text from an English/French pair (SDD section 6.1). */
export function pick(t: T, lang: Lang, market: Market): string {
  return lang === 'en' ? t.en : pickFr(t.fr, market);
}
