import { skills } from '@/content/generated/skills';
import { alsoSpecialties, asksKitSkills, crossSkillGroups, kitForRole, picksHere, specialtyOf, toolGroups, toolsInAds, topicGroups } from '@/lib/kits';
import type { CvState } from '@/store/schema';

// "Pick your best" (PRD R-78). People tap as many tools and topics as they like; then, once all their jobs are in,
// they choose the ones that go on the CV. The fewer jobs there are, the more room the CV has for skills.

export type BestKind = 'tools' | 'topics';
/** Room on the CV with one job (or none), with two, and with three or more. */
const ROOM: Record<BestKind, number>[] = [{ tools: 8, topics: 8 }, { tools: 6, topics: 6 }, { tools: 6, topics: 4 }];
const PEOPLE_SKILLS = 3;

const kindOf = (id: string): BestKind => (id.startsWith('k.') ? 'topics' : 'tools');
const known = new Set(skills.map((x) => x.id));
/** What was picked. A saved tool the app no longer has is left out, so an old CV never breaks a screen. */
export const picksOf = (s: Pick<CvState, 'toolPicks' | 'knowledge' | 'ownTools'>, kind: BestKind): string[] =>
  (kind === 'tools' ? s.toolPicks : s.knowledge).filter((id) => known.has(id) || s.ownTools.some((o) => o.id === id));

/** An experience takes room on the CV once it has a title or a line. */
const takesRoom = (e: CvState['experiences'][number]): boolean =>
  Boolean(e.roleId || e.customTitle?.en?.trim() || e.customTitle?.fr?.trim() || e.cards.some((c) => c.sort !== 'not' && !c.hidden));

/** How many the CV has room for. A job added later never takes off what the person chose before (R-25). */
export function bestMax(s: CvState, kind: BestKind): number {
  const jobs = s.experiences.filter(takesRoom).length;
  const room = ROOM[Math.min(Math.max(jobs, 1), ROOM.length) - 1]![kind];
  return Math.max(room, picksOf(s, kind).filter((id) => s.best.includes(id)).length);
}

/** Everything the skills section holds. */
export const skillsMax = (s: CvState): number => bestMax(s, 'tools') + bestMax(s, 'topics') + PEOPLE_SKILLS;

const groupsOf = (s: CvState, kind: BestKind) => (kind === 'tools' ? toolGroups(s) : topicGroups(s));

/** More picks than the CV has room for, so there is something to choose. */
export const tooMany = (s: CvState, kind: BestKind): boolean => picksOf(s, kind).length > bestMax(s, kind);

/**
 * Asked in stage 3, once all the jobs are in. After that, only a job that is added or opened again asks right after
 * its picking, because the person then goes back to where they were and does not pass through stage 3.
 */
export const asksBest = (s: CvState, index: number, kind: BestKind): boolean => {
  if (!s.progress.completed.includes('stage-3') || !asksKitSkills(s, index) || !tooMany(s, kind)) return false;
  const here = kitForRole(s.experiences[index]?.roleId)?.[kind].flatMap((g) => g.skills) ?? [];
  return index === 0 || picksOf(s, kind).some((id) => here.includes(id));
};

/** The picks in the order of the groups on screen. Tools typed or found by search come last. */
export function inGroupOrder(s: CvState, kind: BestKind): string[] {
  const picks = picksOf(s, kind);
  const listed = groupsOf(s, kind).flatMap((g) => g.skills);
  return [...listed.filter((id) => picks.includes(id)), ...picks.filter((id) => !listed.includes(id))];
}

/** One from each list in turn: the first ones, then the second ones, and so on. */
const inTurn = (lists: string[][]): string[] =>
  Array.from({ length: Math.max(0, ...lists.map((l) => l.length)) }, (_, i) => lists.flatMap((l) => l[i] ?? [])).flat();

/** Picks that job ads often ask for (R-101), the most common first. With several jobs, each job in turn. */
export const picksInAds = (s: CvState, kind: BestKind): string[] => {
  const picks = picksOf(s, kind);
  const lists = kind === 'tools' ? s.experiences.map((e) => toolsInAds({ experiences: [e] }).filter((id) => picks.includes(id))) : [];
  return [...new Set(inTurn(lists))];
};

/** Picks that go with a specialty (R-115): primary track #1, secondary + Also track #2, outside-role hats #3. */
export const picksInFocus = (s: CvState, kind: BestKind): string[] => {
  const picks = picksOf(s, kind);
  const primary = inTurn(s.experiences.map((e) => (specialtyOf(e)?.[kind] ?? []).filter((id) => picks.includes(id))));
  const secondary = inTurn(
    s.experiences.map((e) => alsoSpecialties(e).flatMap((x) => x[kind]).filter((id) => picks.includes(id))),
  );
  const cross = inTurn(
    s.experiences.map((e) => crossSkillGroups(e, kind).flatMap((g) => g.skills).filter((id) => picks.includes(id))),
  );
  return [...new Set([...primary, ...secondary, ...cross])];
};

/** Keeps what is chosen, then the picks closest to a specialty, then what job ads often ask for, then fills the free places with a mix: one pick from each group, then a second one, and so on. */
export function suggestBest(s: CvState, kind: BestKind, keep: readonly string[] = []): string[] {
  const picks = inGroupOrder(s, kind);
  const groups = groupsOf(s, kind).map((g) => g.skills.filter((id) => picks.includes(id)));
  const listed = groups.flat();
  groups.push(picks.filter((id) => !listed.includes(id)));
  const mix = inTurn(groups);
  const free = Math.max(0, bestMax(s, kind) - keep.length);
  const order = [...new Set([...picksInFocus(s, kind), ...picksInAds(s, kind), ...mix])];
  return [...keep, ...order.filter((id) => !keep.includes(id)).slice(0, free)];
}

/** Already rated or put on the CV: a choice made before this screen existed, or on another one. */
const settled = (s: CvState, kind: BestKind): string[] =>
  inGroupOrder(s, kind).filter((id) => s.tools.some((x) => x.skillId === id) || s.skills.some((x) => x.skillId === id && x.status === 'added'));

/** What the "pick your best" screen shows as chosen when it opens. */
export function chosenBest(s: CvState, kind: BestKind): string[] {
  const best = s.best.filter((id) => picksOf(s, kind).includes(id));
  return (best.length ? best : settled(s, kind)).slice(0, bestMax(s, kind));
}

/** The picks the rest of the journey works with: all of them when they are few, or else the best ones. */
export function bestOf(s: CvState, kind: BestKind): string[] {
  if (!tooMany(s, kind)) return picksOf(s, kind);
  const best = s.best.filter((id) => picksOf(s, kind).includes(id));
  const use = best.length ? best : suggestBest(s, kind, settled(s, kind));
  return inGroupOrder(s, kind).filter((id) => use.includes(id));
}

/** Saves the choice. New ones go on the CV; ones no longer chosen come off it but stay picked. */
export function saveBest(d: CvState, kind: BestKind, ids: readonly string[]): void {
  const before = d.best;
  const off = picksOf(d, kind).filter((id) => !ids.includes(id) && (kind === 'topics' || before.includes(id) || d.tools.some((x) => x.skillId === id)));
  d.best = [...before.filter((id) => kindOf(id) !== kind), ...ids];
  d.tools = d.tools.filter((x) => !off.includes(x.skillId));
  d.skills = d.skills.filter((x) => !(x.status === 'added' && off.includes(x.skillId)));
  for (const id of ids) {
    if (before.includes(id)) continue; // already decided: a later "not now" or "with help" stays
    const found = d.skills.find((x) => x.skillId === id);
    if (found) found.status = 'added';
    else d.skills.push({ skillId: id, status: 'added', order: Math.max(-1, ...d.skills.map((x) => x.order)) + 1 });
  }
}

const CHOOSE: Record<BestKind, string> = { tools: 'S2.4f', topics: 'S2.4g' };
export const chooseStep = (kind: BestKind): string => CHOOSE[kind];

/** "Choose your 8" was pressed in the live panel (R-113): the question is open now, before stage 3. */
export const choosingNow = (s: CvState, index: number, kind: BestKind): boolean =>
  Boolean(s.progress.fix) && s.progress.cursor.stepId === CHOOSE[kind] && s.progress.cursor.itemId === s.experiences[index]?.id && tooMany(s, kind);

/** Chosen that way already, and no later job added tools or topics since: stage 3 doesn't ask again. */
export function choseEarly(s: CvState, kind: BestKind): boolean {
  if (!picksOf(s, kind).some((id) => s.best.includes(id))) return false;
  const at = s.experiences.findLastIndex((e) => s.progress.completed.includes(`${CHOOSE[kind]}#${e.id}`));
  if (at === -1) return false;
  const before = new Set(s.experiences.slice(0, at + 1).flatMap((_, i) => picksHere(s, i, kind)));
  return s.experiences.every((_, i) => i <= at || picksHere(s, i, kind).every((id) => before.has(id)));
}
