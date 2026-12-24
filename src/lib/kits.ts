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

type Jobs = Pick<CvState, 'experiences'>;

/** "Your skills" (R-77, S2.4b to S2.4d) comes before the cards, when the role is known by then and has a kit. */
const asksSkills = (state: Jobs, index: number): boolean => {
  const exp = state.experiences[index];
  return Boolean(exp && !exp.nameLater && kitForRole(exp.roleId));
};
const earlier = (state: Jobs, index: number) => state.experiences.slice(0, index).filter((_, i) => asksSkills(state, i));

/** What they know and can do: once for each kit, so two similar jobs never ask twice. */
export const asksKitSkills = (state: Jobs, index: number): boolean =>
  asksSkills(state, index) && !earlier(state, index).some((e) => kitForRole(e.roleId) === kitForRole(state.experiences[index]?.roleId));

/** What people count on them for: about the person, so once. */
export const asksStrengths = (state: Jobs, index: number): boolean => asksSkills(state, index) && earlier(state, index).length === 0;

/** Tools and knowledge were answered before the cards, so stage 3 doesn't ask again. Skipped is not answered. */
export const toolsAnswered = (state: Pick<CvState, 'experiences' | 'progress'>): boolean =>
  state.experiences.some((e, i) => asksKitSkills(state, i) && state.progress.completed.includes(`S2.4b#${e.id}`));

/** True when the person said yes to a task that uses this knowledge. */
export function knowledgeBacked(state: Pick<CvState, 'experiences'>, skillId: string): boolean {
  const usedIn = kits.flatMap((k) => k.knowledge.filter((x) => x.skill === skillId).flatMap((x) => x.usedIn));
  return state.experiences.some((e) => e.cards.some((c) => c.sort !== 'not' && usedIn.includes(c.cardId)));
}

/** The knowledge to ask about: only what can count, so nobody taps something that is then ignored. */
export const knowledgeOptions = (state: Pick<CvState, 'experiences'>): string[] =>
  (kitOf(state)?.knowledge ?? []).map((x) => x.skill).filter((id) => knowledgeBacked(state, id));
