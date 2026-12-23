import { cards, decks } from '@/content/generated/decks';
import { catalogRoleById } from '@/content/roles';
import type { DeckId } from '@/content/types';
import { kitForRole } from '@/lib/kits';
import type { Experience } from '@/store/schema';

// Rounds of cards (R-20, SDD 9.2): 6 cards first, then 8, most common first, never a card twice.
// From round 2, universal cards are mixed in. The chosen role brings its own cards forward.
// A role with a kit (R-76) starts with the kit's own cards instead.
// "I'm stuck" (R-27) moves a scene's cards to the front, before everything else.

export const FIRST_ROUND = 6;
export const LATER_ROUND = 8;

const deckCards = (id: DeckId) => decks.find((d) => d.id === id)?.cards ?? [];

const cardSkills = new Map(cards.map((c) => [c.id, c.skills]));

/** A hands-on skill ("h.") says much more about a role than a people skill ("s."). */
const HARD_WEIGHT = 3;
/** One shared people skill is too weak a link to move a card. */
const MIN_FIT = 2;

/** Cards that fit the role first, best fit first. The others, and ties, keep their order. */
function roleFirst(ids: string[], roleId: string | undefined): string[] {
  const skills = new Set(catalogRoleById(roleId)?.skills);
  if (skills.size === 0) return ids;
  const fit = (id: string) => {
    const score = (cardSkills.get(id) ?? []).reduce((n, s) => n + (skills.has(s) ? (s.startsWith('h.') ? HARD_WEIGHT : 1) : 0), 0);
    return score >= MIN_FIT ? score : 0;
  };
  return [...ids].sort((a, b) => fit(b) - fit(a));
}

type QueueInput = Pick<Experience, 'decks' | 'stuck' | 'roleId'>;

/** All cards for an experience in the order they will be shown. */
export function fullQueue(exp: QueueInput): string[] {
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
  const kit = kitForRole(exp.roleId);
  const unique = [...new Set([...exp.stuck, ...(kit ? [...kit.cards, ...kit.more] : []), ...roleFirst(mixed, exp.roleId)])];
  return unique;
}

type RoundInput = QueueInput & { cards: ReadonlyArray<{ cardId: string }> };

export function remaining(exp: RoundInput): string[] {
  const sorted = new Set(exp.cards.map((c) => c.cardId));
  return fullQueue(exp).filter((id) => !sorted.has(id));
}

/** The cards of a new round. */
export function nextRound(exp: RoundInput & { rounds: number }): string[] {
  return remaining(exp).slice(0, exp.rounds <= 1 ? (kitForRole(exp.roleId)?.cards.length ?? FIRST_ROUND) : LATER_ROUND);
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
