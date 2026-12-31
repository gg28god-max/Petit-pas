import { kits } from '@/content/generated/kits';
import { skillGroups, skills, worldGroups } from '@/content/generated/skills';
import type { CanDoGroup, Kit, PickGroup, Specialty } from '@/content/types';
import { closestJob, sameJob } from '@/lib/roles/match';
import type { CvState, Experience } from '@/store/schema';

// Role kits (R-76, SDD 9.5): cards, tools, knowledge and situations written for one role.

const byRole = new Map(kits.flatMap((k) => k.roles.map((role) => [role, k] as const)));

export const kitForRole = (roleId: string | undefined): Kit | undefined => (roleId ? byRole.get(roleId) : undefined);

/** The specialty of this job (R-115): "Android developer" inside "Software developer". */
export const specialtyOf = (exp: Pick<Experience, 'roleId' | 'focus'> | undefined): Specialty | undefined =>
  exp?.focus ? kitForRole(exp.roleId)?.specialties.find((x) => x.id === exp.focus && x.role === exp.roleId) : undefined;

/** The kit's tools or topics for this job. A specialty changes only the order: its own first, and the groups that have them. */
export function kitGroups(exp: Pick<Experience, 'roleId' | 'focus'> | undefined, kind: 'tools' | 'topics'): PickGroup[] {
  const groups = kitForRole(exp?.roleId)?.[kind] ?? [];
  const first = specialtyOf(exp)?.[kind] ?? [];
  if (!first.length) return groups;
  const rank = (id: string) => (first.includes(id) ? first.indexOf(id) : first.length);
  const best = (g: PickGroup) => Math.min(...g.skills.map(rank));
  return groups.map((g) => ({ ...g, skills: [...g.skills].sort((a, b) => rank(a) - rank(b)) })).sort((a, b) => best(a) - best(b));
}

/** S2.4c Craft pillars for this job, ordered so any specialty's own cards and pillar come first. */
export function kitCanDoGroups(exp: Pick<Experience, 'roleId' | 'focus'> | undefined): CanDoGroup[] {
  const groups = kitForRole(exp?.roleId)?.canDoGroups ?? [];
  const first = specialtyOf(exp)?.cards ?? [];
  if (!first.length || !groups.length) return groups;
  const rank = (id: string) => (first.includes(id) ? first.indexOf(id) : first.length);
  const best = (g: CanDoGroup) => Math.min(...g.cards.map(rank));
  return groups.map((g) => ({ ...g, cards: [...g.cards].sort((a, b) => rank(a) - rank(b)) })).sort((a, b) => best(a) - best(b));
}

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

/** Answered before the cards, so stage 3 doesn't ask again. Skipped is not answered. */
export const stepAnswered = (state: Pick<CvState, 'experiences' | 'progress'>, stepId: string): boolean =>
  state.experiences.some((e, i) => asksKitSkills(state, i) && state.progress.completed.includes(`${stepId}#${e.id}`));
export const toolsAnswered = (state: Pick<CvState, 'experiences' | 'progress'>): boolean => stepAnswered(state, 'S2.4b');
/** Topics used to be picked on the tools screen: a CV saved then has them, but no S2.4e. */
export const topicsAnswered = (state: Pick<CvState, 'experiences' | 'progress' | 'knowledge'>): boolean =>
  stepAnswered(state, 'S2.4e') || (stepAnswered(state, 'S2.4b') && state.knowledge.length > 0);

type Picks = Jobs & Pick<CvState, 'toolPicks' | 'knowledge' | 'progress'>;

/** Picks from another job. On the first job asked, what its other jobs list; on a later one, everything this kit doesn't list. */
export function picksElsewhere(state: Picks, index: number, kind: 'tools' | 'topics'): string[] {
  const here = kitForRole(state.experiences[index]?.roleId);
  if (!asksStrengths(state, index)) return [...state.toolPicks, ...state.knowledge];
  const others = state.experiences.filter((e, i) => i !== index && kitForRole(e.roleId) !== here);
  // A job without a kit has its tools picked at S3.4 only: before that, a till or a pan can only come from this screen's search box.
  const asked = others.filter((e) => kitForRole(e.roleId) || state.progress.completed.includes('S3.4'));
  return asked.length ? (kind === 'tools' ? toolGroups : topicGroups)({ experiences: asked }).flatMap((g) => g.skills) : [];
}

/** The tools or topics picked for this job, in the order of its screen: found or typed ones first, then the groups. */
export function picksHere(state: Picks, index: number, kind: 'tools' | 'topics'): string[] {
  if (!asksKitSkills(state, index)) return [];
  const picks = kind === 'tools' ? state.toolPicks : state.knowledge;
  const listed = kitGroups(state.experiences[index], kind).flatMap((g) => g.skills);
  const other = picksElsewhere(state, index, kind);
  return [...picks.filter((id) => !listed.includes(id) && !other.includes(id)), ...listed.filter((id) => picks.includes(id))];
}

/** Groups with no skill shown twice, and none left empty. Two groups with the same name become one. */
function mergeGroups(groups: PickGroup[]): PickGroup[] {
  const seen = new Set<string>();
  const out: PickGroup[] = [];
  for (const g of groups) {
    const fresh = g.skills.filter((id) => !seen.has(id));
    fresh.forEach((id) => seen.add(id));
    const same = out.find((o) => o.name.en === g.name.en);
    if (same) same.skills.push(...fresh);
    else if (fresh.length) out.push({ name: g.name, skills: fresh });
  }
  return out;
}

/** S3.4: only the tools that go with this person's jobs. A role's kit, or the groups of the place when it has none. */
export function toolGroups(state: Jobs): PickGroup[] {
  const jobs = state.experiences.length ? state.experiences : [undefined];
  const ofWorld = (deck: string): PickGroup[] =>
    (worldGroups[deck] ?? worldGroups.universal ?? []).map((id) => ({
      name: skillGroups.find((g) => g.id === id)!.name,
      skills: skills.filter((s) => s.group === id).map((s) => s.id),
    }));
  return mergeGroups(jobs.flatMap((e) => (kitForRole(e?.roleId) ? kitGroups(e, 'tools') : (e?.decks.length ? e.decks : ['universal']).flatMap(ofWorld))));
}

/** The job is the role itself, or a longer title for it ("Senior software developer"): then the role's numbers are true for it. */
const isRole = (e: Experience): boolean => {
  const typed = e.customTitle?.en?.trim() || e.customTitle?.fr?.trim();
  return !specialtyOf(e) && (!typed || sameJob(closestJob(typed), { roleId: e.roleId! }));
};

/** The tools job ads ask for most, for these roles (R-101). Empty when we have no numbers: a specialty or another title has none of its own, and its role's would mislead. */
export const toolsInAds = (state: Jobs): string[] => [...new Set(state.experiences.flatMap((e) => (isRole(e) ? (kitForRole(e.roleId)?.inAds[e.roleId!] ?? []) : [])))];

/** Every topic group of this person's roles. */
export const topicGroups = (state: Jobs): PickGroup[] => mergeGroups(state.experiences.flatMap((e) => kitGroups(e, 'topics')));

/** True when the person said yes to a task that uses this knowledge. */
export function knowledgeBacked(state: Pick<CvState, 'experiences'>, skillId: string): boolean {
  const usedIn = kits.flatMap((k) => k.knowledge.filter((x) => x.skill === skillId).flatMap((x) => x.usedIn));
  return state.experiences.some((e) => e.cards.some((c) => c.sort !== 'not' && usedIn.includes(c.cardId)));
}

/** The knowledge to ask about: only what can count, so nobody taps something that is then ignored. */
export const knowledgeOptions = (state: Pick<CvState, 'experiences'>): string[] =>
  (kitOf(state)?.knowledge ?? []).map((x) => x.skill).filter((id) => knowledgeBacked(state, id));
