import { decks } from '@/content/generated/decks';
import type { DeckId } from '@/content/types';
import type { Experience } from '@/store/schema';

// Rounds of cards (R-20, SDD 9.2): 6 cards first, then 8, most common first, never a card twice.
// From round 2, universal cards are mixed in. "I'm stuck" (R-27) moves a scene's cards to the front.

export const FIRST_ROUND = 6;
export const LATER_ROUND = 8;

const deckCards = (id: DeckId) => decks.find((d) => d.id === id)?.cards ?? [];

/** All cards for an experience in the order they will be shown. */
export function fullQueue(exp: Pick<Experience, 'decks' | 'stuck'>): string[] {
  const ids: DeckId[] = exp.decks.length ? exp.decks : ['universal'];
  // Two worlds take turns, so both show up early.
  const lists = ids.map(deckCards);
  const main: string[] = [];
  for (let i = 0; i < Math.max(...lists.map((l) => l.length)); i++) for (const l of lists) if (l[i]) main.push(l[i]!);
  const universal = ids.includes('universal') ? [] : deckCards('universal');
  // After the first round, one universal card after every 4 cards of the world.
  const mixed = main.slice(0, FIRST_ROUND);
  let u = 0;
  main.slice(FIRST_ROUND).forEach((id, i) => {
    mixed.push(id);
    if (i % 4 === 3 && universal[u]) mixed.push(universal[u++]!);
  });
  mixed.push(...universal.slice(u));
  const unique = [...new Set([...exp.stuck, ...mixed])];
  return unique;
}

type RoundInput = Pick<Experience, 'decks' | 'stuck'> & { cards: ReadonlyArray<{ cardId: string }> };

export function remaining(exp: RoundInput): string[] {
  const sorted = new Set(exp.cards.map((c) => c.cardId));
  return fullQueue(exp).filter((id) => !sorted.has(id));
}

/** The cards of a new round. */
export function nextRound(exp: RoundInput & { rounds: number }): string[] {
  return remaining(exp).slice(0, exp.rounds <= 1 ? FIRST_ROUND : LATER_ROUND);
}

/** Cards that will be levelled up (R-22, R-23): "a lot" first, at most 4, only cards with rows. */
export function levelUpCards(exp: Experience, hasRows: (cardId: string) => boolean): string[] {
  return exp.cards
    .filter((c) => c.sort !== 'not' && !c.hidden && hasRows(c.cardId))
    .sort((a, b) => (a.sort === b.sort ? a.order - b.order : a.sort === 'lots' ? -1 : 1))
    .slice(0, 4)
    .map((c) => c.cardId);
}

export const MAX_CHIPS = 3;
