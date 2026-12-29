import { catalogRoleById, type CatalogRole } from '@/content/roles';
import type { DeckId } from '@/content/types';
import type { Experience } from '@/store/schema';

// The answers to S2.1 (PRD R-94). Eight plain choices, and three places on the CV (`kind`, PRD 6.2).

export type Choice = NonNullable<Experience['choice']>;
type Kind = NonNullable<Experience['kind']>;

type ChoiceSpec = {
  kind: Kind;
  /** The answer already says where it happened, so S2.2 is not asked. */
  deck?: DeckId;
  /** Roles to suggest at S2.3, before the person types. */
  roles?: string[];
};

export const CHOICES = {
  paid: { kind: 'paid' },
  internship: { kind: 'paid' },
  odd: { kind: 'paid', roles: ['freelance', 'babysitter', 'petsitter', 'cleaner', 'landscaper'] },
  volunteer: { kind: 'volunteer' },
  family: { kind: 'other', deck: 'caring', roles: ['caregiver', 'careerbreak', 'household-manager', 'family-helper'] },
  school: { kind: 'other', deck: 'school', roles: ['student', 'project', 'peer-mentor', 'committee'] },
  team: { kind: 'other', deck: 'school', roles: ['team', 'committee', 'peer-mentor', 'event-organizer'] },
  project: { kind: 'other', roles: ['project', 'creator', 'event-organizer'] },
} as const satisfies Record<Choice, ChoiceSpec>;

export const CHOICE_IDS = Object.keys(CHOICES) as Choice[];
const specOf = (choice?: Choice): ChoiceSpec | undefined => (choice ? CHOICES[choice] : undefined);

/** The choice to show as picked. CVs saved before the eight choices only have the kind. */
export const choiceOf = (exp?: Pick<Experience, 'choice' | 'kind'>): Choice | undefined =>
  exp?.choice ?? (exp?.kind === 'paid' || exp?.kind === 'volunteer' ? exp.kind : undefined);

export const placeKnown = (exp?: Pick<Experience, 'choice'>): boolean => Boolean(specOf(exp?.choice)?.deck);

/** Saves the answer. The same answer again changes nothing, so the place already picked stays. */
export function choose(exp: Experience, choice: Choice): void {
  if (choiceOf(exp) !== choice) {
    const { deck } = CHOICES[choice] as ChoiceSpec;
    if (deck || placeKnown(exp)) {
      exp.decks = deck ? [deck] : [];
      exp.worlds = undefined;
    }
  }
  exp.choice = choice;
  exp.kind = CHOICES[choice].kind;
}

/** Suggested roles for the answer, the ones from the places picked at S2.2 first. */
export function rolesForChoice(exp?: Pick<Experience, 'choice' | 'decks'>): CatalogRole[] | undefined {
  const roles = specOf(exp?.choice)?.roles?.map(catalogRoleById).filter((r): r is CatalogRole => Boolean(r));
  const here = (r: CatalogRole) => Number(r.decks.some((d) => exp?.decks.includes(d)));
  return roles?.sort((a, b) => here(b) - here(a));
}
