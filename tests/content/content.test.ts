import { MAX_ROW_CHIPS } from '@/content/types';
import { chipsFor } from '@/lib/kits';
import { describe, expect, it } from 'vitest';
import { cards, decks, rows, worldCards } from '@/content/generated/decks';
import { kits } from '@/content/generated/kits';
import { certificates, education, languages } from '@/content/generated/lists';
import { samples } from '@/content/generated/samples';
import { scenarios, scenariosByDeck, skills } from '@/content/generated/skills';
import { Card, Certificate, ChipRow, Deck, Kit, MarketItem, Scenario, Skill } from '@/content/types';
import { pickFr } from '@/content/pick';
import { catalogRoleById } from '@/content/roles';
import { outsideFamily } from '@/lib/cards';
import { cardLine } from '@/lib/cv/line';
import { parsePattern, slotsOf } from '@/lib/pattern/parse';
import { combos } from './combos';

const variants = [
  { lang: 'en', market: 'CA', present: false },
  { lang: 'en', market: 'CA', present: true },
  { lang: 'en', market: 'US', present: false },
  { lang: 'fr', market: 'CA', present: false },
  { lang: 'fr', market: 'FR', present: false },
] as const;

describe('content shapes (zod)', () => {
  it('every card, row, deck, skill and scenario is valid', () => {
    for (const c of cards) expect(Card.safeParse(c).error, c.id).toBeUndefined();
    for (const r of Object.values(rows)) expect(ChipRow.safeParse(r).error, r.id).toBeUndefined();
    for (const d of decks) expect(Deck.safeParse(d).error, d.id).toBeUndefined();
    for (const s of skills) expect(Skill.safeParse(s).error, s.id).toBeUndefined();
    for (const s of scenarios) expect(Scenario.safeParse(s).error, s.id).toBeUndefined();
    for (const k of kits) expect(Kit.safeParse(k).error, k.id).toBeUndefined();
    for (const m of education) expect(MarketItem.safeParse(m).error, m.id).toBeUndefined();
    for (const c of certificates) {
      expect(Certificate.safeParse(c).error, c.id).toBeUndefined();
      for (const r of c.roles) expect(catalogRoleById(r), `${c.id} role ${r}`).toBeDefined();
    }
    expect(new Set(certificates.map((c) => c.id)).size).toBe(certificates.length);
  });

  it('has the counts the PRD expects', () => {
    expect(decks.flatMap((d) => d.cards)).toHaveLength(76);
    // Decks, then kits, then the first cards of each type of work (R-111).
    expect(cards).toHaveLength(76 + new Set(kits.flatMap((k) => [...k.cards, ...k.more])).size + 28);
    expect(decks).toHaveLength(6);
    expect(decks.flatMap((d) => d.roles)).toHaveLength(34);
    expect(decks.flatMap((d) => d.scenes)).toHaveLength(24);
    expect(skills.filter((s) => s.id.startsWith('s.'))).toHaveLength(24);
    expect(skills.filter((s) => s.id.startsWith('s.') && (s.proofs?.length ?? 0) === 3)).toHaveLength(24);
    expect(skills.filter((s) => s.id.startsWith('h.') && s.group)).toHaveLength(110);
    expect(skills.filter((s) => s.id.startsWith('h.') && !s.group)).toHaveLength(319);
    expect(skills.filter((s) => s.id.startsWith('k.'))).toHaveLength(161);
    expect(new Set(languages.map((l) => l.code)).size).toBe(languages.length);
  });

  it('has no broken links (SDD 7.6)', () => {
    const skillIds = new Set(skills.map((s) => s.id));
    const cardIds = new Set(cards.map((c) => c.id));
    for (const c of cards) {
      const home = [...(decks.find((d) => d.id === c.deck)?.cards ?? []), ...kits.flatMap((k) => [...k.cards, ...k.more]), ...Object.values(worldCards).flatMap((ids) => ids ?? [])];
      expect(home, c.id).toContain(c.id);
      for (const r of c.rows) expect(rows[r], `${c.id} row ${r}`).toBeDefined();
      for (const s of c.skills) expect(skillIds.has(s), `${c.id} skill ${s}`).toBe(true);
    }
    for (const d of decks) for (const sc of d.scenes) for (const id of sc.cards) expect(cardIds.has(id), id).toBe(true);
    for (const k of kits) {
      const kitCards = new Set([...k.cards, ...k.more]);
      for (const id of k.roles) expect(catalogRoleById(id), `${k.id} role ${id}`).toBeDefined();
      for (const id of [...k.tools, ...k.topics].flatMap((g) => g.skills)) expect(skillIds.has(id), `${k.id} ${id}`).toBe(true);
      for (const id of (k.canDoGroups ?? []).flatMap((g) => g.cards)) expect(kitCards.has(id), `${k.id} canDoGroup ${id}`).toBe(true);
      for (const id of k.knowledge.flatMap((x) => x.usedIn)) expect(kitCards.has(id), `${k.id} used in ${id}`).toBe(true);
      for (const id of k.scenarios) expect(scenarios.some((s) => s.id === id), id).toBe(true);
    }
    for (const list of Object.values(scenariosByDeck))
      for (const id of list) expect(scenarios.some((s) => s.id === id), id).toBe(true);
    for (const r of Object.values(rows))
      for (const ch of r.chips) for (const s of ch.skills ?? []) expect(skillIds.has(s), `${r.id}.${ch.id}`).toBe(true);
  });
});

it('a question never offers more than six choices (R-120)', () => {
  for (const c of cards) for (const id of c.rows) expect(chipsFor(rows[id]!, c.id).length, `${c.id} ${id}`).toBeLessThanOrEqual(MAX_ROW_CHIPS);
});

describe('every card pattern (SDD 7.6)', () => {
  // And the words some cards use outside the family (R-90).
  const versions = [...cards.map((card) => ({ card, name: card.id })), ...cards.filter((c) => c.outsideFamily).map((c) => ({ card: outsideFamily(c), name: `${c.id} outside the family` }))];
  for (const { card, name } of versions) {
    const patterns = [card.en.rest, ...(typeof card.fr === 'string' ? [card.fr] : [card.fr.CA, card.fr.FR])];

    it(`${name}: only uses its own rows, and every gap outside [ ] has a fallback`, () => {
      for (const p of patterns) {
        for (const { slot, optional } of slotsOf(parsePattern(p))) {
          expect(card.rows, `${card.id} uses ${slot.row}`).toContain(slot.row);
          if (!optional) expect(slot.fallback, `${card.id} {${slot.row}} needs a fallback`).toBeDefined();
        }
      }
    });

    it(`${name}: French never puts de, à, du, des, au or aux right before a gap`, () => {
      for (const p of patterns.slice(1)) {
        const before = p.split('{').slice(0, -1);
        for (const text of before) expect(text, `${card.id}: "${p}"`).not.toMatch(/(?:^|[\s[(])(?:de|à|du|des|au|aux)\s*\[?$|d[’']$/i);
      }
    });

    it(`${name}: every combination of up to 3 chips reads cleanly`, () => {
      for (const picks of combos(card.rows, 3, card.id)) {
        for (const v of variants) {
          const line = cardLine(card, { ...v, picks });
          const where = `${card.id} ${v.lang}-${v.market} ${JSON.stringify(picks)}: "${line}"`;
          expect(line, where).not.toMatch(/[{}[\]]/);
          expect(line, where).not.toMatch(/ {2}| ,|\s$|^\s/);
          expect(line.length, where).toBeLessThanOrEqual(160);
          expect(line, where).not.toMatch(/\.$/);
        }
      }
    });
  }
});

describe('sample lines in the bible', () => {
  const chipFor = (rowIds: string[], word: string) => {
    const w = word.toLowerCase();
    for (const id of rowIds) {
      const chip = rows[id]?.chips.find(
        (c) => c.id.toLowerCase() === w || c.en.toLowerCase().startsWith(w) || c.label?.en.toLowerCase() === w,
      );
      if (chip) return [id, chip.id] as const;
    }
    throw new Error(`No chip "${word}" in ${rowIds.join(', ')}`);
  };
  // "meals, homework, bedtime" names several chips of one multi row.
  const picksFor = (rowIds: string[], words: string[]) => {
    const picks: Record<string, string[]> = {};
    for (const [row, chip] of words.flatMap((w) => w.split(', ')).map((w) => chipFor(rowIds, w))) {
      picks[row] = [...(picks[row] ?? []), chip];
    }
    return picks;
  };
  for (const s of samples) {
    it(`${s.card} + ${s.chips.join(' + ') || 'no chip'}`, () => {
      const card = cards.find((c) => c.id === s.card);
      if (!card) throw new Error(s.card);
      const picks = picksFor(card.rows, s.chips);
      expect(cardLine(card, { lang: 'en', market: 'CA', picks })).toBe(s.en);
      // Samples are written with ordinary spaces; compare before French typography.
      const plain = (t: string) => t.replace(/[\u00A0\u202F]/g, ' ');
      expect(plain(cardLine(card, { lang: 'fr', market: 'CA', picks }))).toBe(s.frCA);
      if (s.frFR) expect(plain(cardLine(card, { lang: 'fr', market: 'FR', picks }))).toBe(s.frFR);
    });
  }
});

describe('French market variants', () => {
  it('every France variant differs from the Québec one', () => {
    const frs = [
      ...[...cards, ...cards.map(outsideFamily)].flatMap((c) => [c.fr, c.front.fr]),
      ...Object.values(rows).flatMap((r) => r.chips.map((c) => c.fr)),
    ];
    for (const f of frs) if (typeof f !== 'string') expect(f.CA, JSON.stringify(f)).not.toBe(f.FR);
    expect(pickFr({ CA: 'a', FR: 'b' }, 'OTHER')).toBe('b');
  });
});
