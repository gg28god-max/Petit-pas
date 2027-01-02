import type { Lang } from '@/content/types';

// A result with a number (R-118). The number is kept with the choice: "errors:30" is the chip "errors" with 30.
// Nothing else is saved, so the line is still rebuilt from content in both languages.

/** The row that asks what got better. It comes last, and doesn't count in the 3 details of a line (R-22). */
export const RESULT_ROW = 'task.result';

/** Results told in percent can't go over 100. */
const PERCENT = new Set(['errors', 'support', 'tasks', 'faster', 'cost', 'uptime', 'target', 'won', 'loyal'])
/** 99.9% and 99% of the time online are not the same (R-121). */
export const takesDecimals = (chipId: string): boolean => chipId === 'uptime';
/** From 2, so "about 2 hours" is always a plural in both languages. */
const MIN = 2;
const MAX = 9_999_999;

export function splitPick(pick: string): { id: string; n?: number } {
  const m = pick.match(/^([a-z0-9]+):(\d+(?:\.\d+)?)$/);
  return m ? { id: m[1]!, n: Number(m[2]) } : { id: pick };
}

/** The choice to save: with the number when it makes sense, and without it otherwise. */
export function withAmount(chipId: string, typed: string): string {
  if (takesDecimals(chipId)) {
    const exact = typed.trim().replace(',', '.');
    const share = /^\d{1,3}(\.\d{0,3})?$/.test(exact) ? Number(exact) : 0;
    return share >= MIN && share <= 100 ? `${chipId}:${share}` : chipId;
  }
  const digits = typed.replace(/[\s,.\u00A0\u202F]/g, '');
  if (!/^\d+$/.test(digits)) return chipId;
  const n = Number(digits);
  return n >= MIN && n <= (PERCENT.has(chipId) ? 100 : MAX) ? `${chipId}:${n}` : chipId;
}

/** "1,200" and "99.9" in English. In French, "99,9" and a space that frTypography then makes unbreakable. */
export function formatAmount(n: number, lang: Lang): string {
  const [whole = '', part] = String(n).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : ' ');
  return part ? `${grouped}${lang === 'en' ? '.' : ','}${part}` : grouped;
}
