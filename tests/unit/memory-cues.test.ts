import { describe, expect, it } from 'vitest';
import { cards, decks, rows } from '@/content/generated/decks';
import { oneTimeRow, USUAL_QUESTIONS } from '@/lib/cards';
import { scenesLeft } from '@/lib/journey/rounds';

const shop = decks.find((d) => d.id === 'shops')!;
const sorted = (ids: string[]) => ids.map((cardId) => ({ cardId }));

describe('the moments behind "I’m stuck" (R-27)', () => {
  it('offers only moments with cards not sorted yet, and only those cards', () => {
    const [first, second] = shop.scenes;
    const left = scenesLeft({ decks: ['shops'], cards: sorted([...first!.cards, second!.cards[0]!]) });
    expect(left.map((s) => s.title.en)).toEqual(shop.scenes.slice(1).map((s) => s.title.en));
    expect(left[0]!.cards).toEqual(second!.cards.slice(1));
  });

  it('offers nothing when every card was seen, and never more than four moments', () => {
    expect(scenesLeft({ decks: ['shops'], cards: sorted(shop.scenes.flatMap((s) => s.cards)) })).toEqual([]);
    expect(scenesLeft({ decks: ['shops', 'office'], cards: [] })).toHaveLength(4);
  });

  it('moves on to the second place when the first has no moment left', () => {
    const left = scenesLeft({ decks: ['shops', 'office'], cards: sorted(shop.scenes.flatMap((s) => s.cards)) });
    expect(left).toHaveLength(4);
  });
});

describe('"Think of one time you did this." (R-107)', () => {
  it('knows only questions that exist', () => {
    const asked = new Set(Object.values(rows).map((r) => r.question.en));
    expect(USUAL_QUESTIONS.filter((q) => !asked.has(q))).toEqual([]);
  });

  it('is never on a question about how often, how many a day, or an illness', () => {
    for (const card of cards) {
      const id = oneTimeRow(card);
      if (id) expect(rows[id]!.question.en, card.id).not.toMatch(/often|a day|How long|When\?|optional/);
    }
    const byId = (id: string) => cards.find((c) => c.id === id)!;
    expect(oneTimeRow(byId('U01'))).toBe('who');
    expect(byId('U04').rows[0]).toBe('often');
    expect(oneTimeRow(byId('U04'))).not.toBe('often');
  });
});
