import { cards } from '@/content/generated/decks';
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
