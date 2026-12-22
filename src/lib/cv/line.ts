import { pickFr } from '@/content/pick';
import { rows as allRows } from '@/content/generated/decks';
import type { Card, ChipRow, Lang, Market } from '@/content/types';
import { fillPattern, type Picks } from '@/lib/pattern/fill';
import { frTypography } from '@/lib/typography';

export type LineOptions = {
  lang: Lang;
  market: Market;
  picks: Picks;
  present?: boolean;
  rows?: Record<string, ChipRow>;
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
    return fillPattern(`${verb} ${card.en.rest}`, fill);
  }
  return frTypography(fillPattern(pickFr(card.fr, o.market), fill), o.market);
}
