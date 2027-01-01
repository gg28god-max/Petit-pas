import { pickFr } from '@/content/pick';
import type { Chip, ChipRow, Lang, Market } from '@/content/types';
import { formatAmount, splitPick } from './amount';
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

function chipText(chip: Chip, slot: Slot, o: FillOptions, n?: number): string {
  if (n !== undefined) {
    const form = o.lang === 'en' ? chip.formsEn?.n : chip.formsFr?.n;
    if (form) return (typeof form === 'string' ? form : pickFr(form, o.market)).replace('{n}', formatAmount(n, o.lang));
  }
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
  const chips = ids.flatMap((pick) => {
    const { id, n } = splitPick(pick);
    const chip = row?.chips.find((c) => c.id === id);
    return chip ? [{ chip, n }] : [];
  });
  if (chips.length === 0) return slot.fallback ?? '';
  return joinList(
    chips.map(({ chip, n }) => chipText(chip, slot, o, n)),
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

export type FilledPart =
  | { kind: 'text'; text: string }
  | { kind: 'filled'; rowId: string; text: string }
  | { kind: 'slot'; rowId: string; text?: string; preview?: boolean };

export type FillPartsOptions = FillOptions & {
  /** Row currently being answered; renders an inline slot at its exact position when empty or previewing. */
  activeRowId?: string;
  /** Chip currently hovered/focused for live preview inside the active slot. */
  previewChipId?: string;
};

function splitAroundCore(piece: string): { lead: string; core: string; trail: string } {
  const leadMatch = piece.match(/^(\s*[,:;]\s*|\s+)/);
  const lead = leadMatch ? leadMatch[0] : '';
  const rest = piece.slice(lead.length);
  const trailMatch = rest.match(/(\s+)$/);
  const trail = trailMatch ? trailMatch[0] : '';
  const core = rest.slice(0, rest.length - trail.length);
  return { lead, core, trail };
}

function previewOptions(o: FillPartsOptions, rowId: string, chipId: string): FillOptions {
  const existing = o.picks[rowId] ?? [];
  // Only a row with several answers adds to what is there. In the others, a new answer takes the place of the old one.
  const next = existing.includes(chipId) ? existing : o.rows[rowId]?.multi ? [...existing, chipId] : [chipId];
  return { ...o, picks: { ...o.picks, [rowId]: next } };
}

/**
 * Segment-aware version of `fillPattern` for the interactive Paper Snippet builder:
 * preserves exact grammar (including optional prepositions, commas, tense, and fallbacks)
 * while tagging filled phrases and locating the active fill-in-the-blank slot.
 */
export function fillPatternParts(pattern: string, o: FillPartsOptions): FilledPart[] {
  const raw: FilledPart[] = [];
  const pushText = (text: string) => {
    if (!text) return;
    const prev = raw[raw.length - 1];
    if (prev?.kind === 'text') prev.text += text;
    else raw.push({ kind: 'text', text });
  };

  for (const part of parsed(pattern)) {
    if (part.kind === 'text') {
      pushText(part.text);
      continue;
    }

    if (part.kind === 'slot') {
      const pickedIds = o.picks[part.row] ?? [];
      const isActive = part.row === o.activeRowId;
      if (pickedIds.length > 0) {
        const usePreview = isActive && Boolean(o.previewChipId) && !pickedIds.includes(o.previewChipId!);
        const value = usePreview ? slotText(part, previewOptions(o, part.row, o.previewChipId!)) : slotText(part, o);
        raw.push({ kind: 'filled', rowId: part.row, text: value });
      } else if (isActive) {
        if (o.previewChipId) {
          const previewVal = slotText(part, previewOptions(o, part.row, o.previewChipId));
          raw.push({ kind: 'slot', rowId: part.row, text: previewVal, preview: true });
        } else {
          raw.push({ kind: 'slot', rowId: part.row, text: part.fallback || undefined, preview: false });
        }
      } else if (part.fallback) {
        pushText(part.fallback);
      }
      continue;
    }

    // Optional group: `[ ... {slot} ... ]`
    let piece = '';
    let empty = false;
    let pickedRowId: string | undefined;
    let hasActiveRow = false;
    for (const q of part.parts) {
      if (q.kind === 'text') {
        piece += q.text;
      } else {
        if (q.row === o.activeRowId) hasActiveRow = true;
        const pickedIds = o.picks[q.row] ?? [];
        if (pickedIds.length > 0 && !pickedRowId) pickedRowId = q.row;
        const usePreview = q.row === o.activeRowId && Boolean(o.previewChipId) && pickedIds.length > 0 && !pickedIds.includes(o.previewChipId!);
        const value = usePreview ? slotText(q, previewOptions(o, q.row, o.previewChipId!)) : slotText(q, o);
        if (!value) empty = true;
        piece += value;
      }
    }

    if (!empty) {
      if (pickedRowId) {
        const { lead, core, trail } = splitAroundCore(piece);
        pushText(lead);
        if (core) raw.push({ kind: 'filled', rowId: pickedRowId, text: core });
        pushText(trail);
      } else {
        pushText(piece);
      }
      continue;
    }

    if (hasActiveRow && o.activeRowId) {
      const firstText = part.parts[0]?.kind === 'text' ? part.parts[0].text : '';
      const lastPart = part.parts[part.parts.length - 1];
      const lastText = lastPart?.kind === 'text' ? lastPart.text : '';
      if (o.previewChipId) {
        const po = previewOptions(o, o.activeRowId, o.previewChipId);
        let previewPiece = '';
        let previewEmpty = false;
        for (const q of part.parts) {
          if (q.kind === 'text') previewPiece += q.text;
          else {
            const val = slotText(q, po);
            if (!val) previewEmpty = true;
            previewPiece += val;
          }
        }
        if (!previewEmpty) {
          const { lead, core, trail } = splitAroundCore(previewPiece);
          pushText(lead);
          raw.push({ kind: 'slot', rowId: o.activeRowId, text: core, preview: true });
          pushText(trail);
          continue;
        }
      }
      // Show a clean inline blank without a dangling comma before an empty slot
      const needsLeadSpace = /^\s/.test(firstText) || /^,/.test(firstText);
      const needsTrailSpace = /\s$/.test(lastText);
      if (needsLeadSpace) pushText(' ');
      raw.push({ kind: 'slot', rowId: o.activeRowId, preview: false });
      if (needsTrailSpace) pushText(' ');
    }
  }

  // Tidy whitespace & punctuation while preserving segment boundaries
  const tidied: FilledPart[] = [];
  for (const seg of raw) {
    if (seg.kind === 'text') {
      const clean = seg.text
        .replace(/\s+/g, ' ')
        .replace(/ +,/g, ',')
        .replace(/\( +/g, '(')
        .replace(/ +\)/g, ')');
      if (!clean) continue;
      const prev = tidied[tidied.length - 1];
      if (prev?.kind === 'text') {
        prev.text = (prev.text + clean)
          .replace(/\s+/g, ' ')
          .replace(/ +,/g, ',')
          .replace(/\( +/g, '(')
          .replace(/ +\)/g, ')');
      } else {
        tidied.push({ kind: 'text', text: clean });
      }
    } else {
      tidied.push({ ...seg });
    }
  }

  // Trim leading whitespace on first segment
  while (tidied.length > 0 && tidied[0]!.kind === 'text') {
    tidied[0]!.text = tidied[0]!.text.replace(/^ +/, '');
    if (!tidied[0]!.text) tidied.shift();
    else break;
  }

  // Trim trailing whitespace and trailing period on final text/filled segment
  while (tidied.length > 0 && tidied[tidied.length - 1]!.kind === 'text') {
    const last = tidied[tidied.length - 1] as { kind: 'text'; text: string };
    last.text = last.text.replace(/ +$/, '').replace(/\.$/, '');
    if (!last.text) tidied.pop();
    else break;
  }
  const finalSeg = tidied[tidied.length - 1];
  if (finalSeg?.kind === 'filled') {
    finalSeg.text = finalSeg.text.replace(/ +$/, '').replace(/\.$/, '');
  }

  // Avoid space directly before a comma across adjacent segments
  for (let i = 0; i < tidied.length - 1; i++) {
    const cur = tidied[i]!;
    const next = tidied[i + 1]!;
    if (cur.kind === 'text' && next.kind === 'text' && next.text.startsWith(',')) {
      cur.text = cur.text.replace(/ +$/, '');
    }
    if (cur.kind === 'text' && cur.text.endsWith(' ') && next.kind === 'filled' && next.text.startsWith(',')) {
      cur.text = cur.text.replace(/ +$/, '');
    }
  }

  return tidied;
}
