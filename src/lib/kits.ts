import { kits } from '@/content/generated/kits';
import type { Kit } from '@/content/types';
import type { CvState } from '@/store/schema';

// Role kits (R-76, SDD 9.5): cards, tools, knowledge and situations written for one role.

const byRole = new Map(kits.flatMap((k) => k.roles.map((role) => [role, k] as const)));

export const kitForRole = (roleId: string | undefined): Kit | undefined => (roleId ? byRole.get(roleId) : undefined);

/** The kit used in stage 3: the first experience whose role has one. */
export function kitOf(state: Pick<CvState, 'experiences'>): Kit | undefined {
  for (const exp of state.experiences) {
    const kit = kitForRole(exp.roleId);
    if (kit) return kit;
  }
  return undefined;
}

/** True when the person said yes to a task that uses this knowledge. */
export function knowledgeBacked(state: Pick<CvState, 'experiences'>, skillId: string): boolean {
  const usedIn = kits.flatMap((k) => k.knowledge.filter((x) => x.skill === skillId).flatMap((x) => x.usedIn));
  return state.experiences.some((e) => e.cards.some((c) => c.sort !== 'not' && usedIn.includes(c.cardId)));
}

/** The knowledge to ask about: only what can count, so nobody taps something that is then ignored. */
export const knowledgeOptions = (state: Pick<CvState, 'experiences'>): string[] =>
  (kitOf(state)?.knowledge ?? []).map((x) => x.skill).filter((id) => knowledgeBacked(state, id));
