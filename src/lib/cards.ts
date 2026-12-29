import { cards, rows } from '@/content/generated/decks';
import type { Card } from '@/content/types';
import type { Experience } from '@/store/schema';

// A card in the words that fit the experience (PRD R-90). Some cards are written for helping one's own family;
// in a paid job or as a volunteer, the same card talks about people in general.

/** The card with the words it uses outside the family. The same card when its words fit everywhere. */
export const outsideFamily = (card: Card): Card => (card.outsideFamily ? { ...card, ...card.outsideFamily } : card);

const usual = new Map<string, Card>(cards.map((c) => [c.id, c]));
const outside = new Map<string, Card>(cards.map((c) => [c.id, outsideFamily(c)]));

/** Roles that are about one's own family, even when they are paid. */
const FAMILY_ROLES = new Set(['caregiver', 'careerbreak', 'family-helper']);

export function cardFor(exp: Pick<Experience, 'kind' | 'roleId'> | undefined, id: string): Card | undefined {
  const work = exp?.kind === 'paid' || exp?.kind === 'volunteer';
  return (work && !FAMILY_ROLES.has(exp.roleId ?? '') ? outside : usual).get(id);
}

/** Questions about how things usually are, not about one time (R-107). The last one may be about someone's illness: no memory is asked for there. */
export const USUAL_QUESTIONS: readonly string[] = ['How often?', 'How many a day?', 'When?', 'How long?', 'Which tool?', 'Which team?', 'Which committee?', 'Can you say more? It’s optional.'];

/** The card's first question about one event. "Think of one time you did this." is shown there (R-107). */
export const oneTimeRow = (card: Card): string | undefined => card.rows.find((id) => rows[id] && !USUAL_QUESTIONS.includes(rows[id].question.en));

/** The cards that give a line, in the CV's order (R-23): "a lot" first, until the person puts them in their own order. */
export const orderedCards = (exp: Pick<Experience, 'cards' | 'arranged'>) =>
  exp.cards.filter((c) => c.sort !== 'not').sort((a, b) => (exp.arranged || a.sort === b.sort ? a.order - b.order : a.sort === 'lots' ? -1 : 1));

/** Saves the person's own order. */
export function arrangeCards(exp: Experience, cardIds: readonly string[]): void {
  exp.arranged = true;
  for (const c of exp.cards) if (cardIds.includes(c.cardId)) c.order = cardIds.indexOf(c.cardId);
}
