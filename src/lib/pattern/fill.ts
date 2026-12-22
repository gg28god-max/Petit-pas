import { pickFr } from '@/content/pick';
import type { Chip, ChipRow, Lang, Market } from '@/content/types';
import { joinList } from './join-list';
import { type Part, type Slot, parsePattern } from './parse';

export type Picks = Record<string, readonly string[]>;
export type FillOptions = {
  lang: Lang;
  market: Market;
  picks: Picks;
  rows: Record<string, ChipRow>;
  present?: boolean; // English present tense for a current job (SDD section 7.4)
};

const cache = new Map<string, Part[]>();
function parsed(pattern: string): Part[] {
  let parts = cache.get(pattern);
  if (!parts) {
    parts = parsePattern(pattern);
    cache.set(pattern, parts);
  }
  return parts;
}

function chipText(chip: Chip, slot: Slot, o: FillOptions): string {
  if (slot.form) {
    const form = o.lang === 'en' ? chip.formsEn?.[slot.form] : chip.formsFr?.[slot.form];
    if (form === undefined) throw new Error(`Chip ${chip.id} has no form @${slot.form} in ${o.lang}`);
    return typeof form === 'string' ? form : pickFr(form, o.market);
  }
  if (o.lang === 'en') return o.present && chip.enNow ? chip.enNow : chip.en;
  return pickFr(chip.fr, o.market);
}

function slotText(slot: Slot, o: FillOptions): string {
  const row = o.rows[slot.row];
  const ids = o.picks[slot.row] ?? [];
  const chips = ids.map((id) => row?.chips.find((c) => c.id === id)).filter((c): c is Chip => Boolean(c));
  if (chips.length === 0) return slot.fallback ?? '';
  return joinList(
    chips.map((c) => chipText(c, slot, o)),
    o.lang,
  );
}

/** Clean-up after filling (SDD section 7.2, step 5). CV lines have no final full stop. */
export function tidy(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/ +,/g, ',')
    .replace(/\( +/g, '(')
    .replace(/ +\)/g, ')')
    .trim()
    .replace(/\.$/, '');
}

/** Fills a pattern's gaps with the chosen chips. Optional parts with an empty gap are removed whole. */
export function fillPattern(pattern: string, o: FillOptions): string {
  let out = '';
  for (const part of parsed(pattern)) {
    if (part.kind === 'text') out += part.text;
    else if (part.kind === 'slot') out += slotText(part, o);
    else {
      let piece = '';
      let empty = false;
      for (const q of part.parts) {
        if (q.kind === 'text') piece += q.text;
        else {
          const value = slotText(q, o);
          if (!value) empty = true;
          piece += value;
        }
      }
      if (!empty) out += piece;
    }
  }
  return tidy(out);
}
