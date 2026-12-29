import { describe, expect, it } from 'vitest';
import { arrangeCards, orderedCards } from '@/lib/cards';
import { blankExperience } from '@/lib/journey/actions';
import { visibleCards } from '@/lib/journey/engine';

const card = (cardId: string, sort: 'lots' | 'did' | 'not', order: number) => ({ cardId, sort, order, picks: {}, hidden: false });
const job = () => ({ ...blankExperience('job'), cards: [card('U01', 'did', 0), card('U02', 'lots', 1), card('U03', 'not', 2), card('U04', 'did', 3), card('U05', 'lots', 4), card('U06', 'did', 5)] });
const ids = (list: { cardId: string }[]) => list.map((c) => c.cardId);

describe('the order of the lines (R-23)', () => {
  it('starts with "a lot"', () => {
    expect(ids(orderedCards(job()))).toEqual(['U02', 'U05', 'U01', 'U04', 'U06']);
  });

  it('is the person’s own once they move one, "a lot" or not', () => {
    const exp = job();
    arrangeCards(exp, ['U06', 'U02', 'U01', 'U05', 'U04']);
    expect(ids(orderedCards(exp))).toEqual(['U06', 'U02', 'U01', 'U05', 'U04']);
    // The CV shows the first four of that order.
    expect(ids(visibleCards(exp))).toEqual(['U06', 'U02', 'U01', 'U05']);
    // A card sorted later comes last.
    exp.cards.push(card('U07', 'lots', exp.cards.length));
    expect(ids(orderedCards(exp)).at(-1)).toBe('U07');
  });
});
