import { pickEn, pickFr } from '@/content/pick';
import { rows as allRows } from '@/content/generated/decks';
import type { Card, ChipRow, Lang, Market } from '@/content/types';
import { type FilledPart, fillPattern, fillPatternParts, type Picks } from '@/lib/pattern/fill';
import { frTypography } from '@/lib/typography';
import type { CardAnswer } from '@/store/schema';
import { ownWords } from './own-words';

export type LineOptions = {
  lang: Lang;
  market: Market;
  picks: Picks;
  present?: boolean;
  rows?: Record<string, ChipRow>;
};

export type LinePartsOptions = LineOptions & {
  activeRowId?: string;
  previewChipId?: string;
};

/**
 * One CV line from a card and the chosen chips (SDD section 7).
 * English: verb (past, or present for a current job) + the filled rest.
 * French: the whole filled pattern, which starts with a noun of action, then French typography.
 */
export function cardLine(card: Card, o: LineOptions): string {
  const fill = { lang: o.lang, market: o.market, picks: o.picks, rows: o.rows ?? allRows, present: o.present };
  if (o.lang === 'en') {
    const verb = o.present ? card.en.present : card.en.past;
    return pickEn(fillPattern(`${verb} ${card.en.rest}`, fill), o.market);
  }
  return frTypography(fillPattern(pickFr(card.fr, o.market), fill), o.market);
}

/** The line as it is on the CV: the person's own words when they changed it (R-126). */
export const answerLine = (card: Card, answer: CardAnswer, o: Omit<LineOptions, 'picks'>): string => ownWords(answer.own, o.lang) ?? cardLine(card, { ...o, picks: answer.picks });

/**
 * Segment-aware CV line for the live Paper Snippet builder (S2.6):
 * returns plain text, chosen phrase tokens, and the active fill-in-the-blank slot
 * in their exact grammatical positions for both English and French.
 */
export function cardLineParts(card: Card, o: LinePartsOptions): FilledPart[] {
  const fill = {
    lang: o.lang,
    market: o.market,
    picks: o.picks,
    rows: o.rows ?? allRows,
    present: o.present,
    activeRowId: o.activeRowId,
    previewChipId: o.previewChipId,
  };
  const pattern = o.lang === 'en' ? `${o.present ? card.en.present : card.en.past} ${card.en.rest}` : pickFr(card.fr, o.market);
  const parts = fillPatternParts(pattern, fill);
  if (o.lang === 'en') return parts.map((p) => (p.text ? { ...p, text: pickEn(p.text, o.market) } : p));
  return parts.map((p) => {
    if (p.kind === 'slot') return p.text ? { ...p, text: frTypography(p.text, o.market) } : p;
    // Preserve intentional boundary spaces while applying French typography (including NBSP before : ; ? !)
    const lead = p.text.match(/^ +(?![:;?!»])/)?.[0] ?? '';
    const trail = p.text.match(/(?<![«]) +$/)?.[0] ?? '';
    const inner = p.text.slice(lead.length, p.text.length - trail.length);
    return { ...p, text: `${lead}${inner ? frTypography(inner, o.market) : ''}${trail}` };
  });
}
