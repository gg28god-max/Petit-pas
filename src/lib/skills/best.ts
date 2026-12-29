import { skills } from '@/content/generated/skills';
import { asksKitSkills, kitForRole, stepAnswered, toolGroups, toolsInAds, topicGroups } from '@/lib/kits';
import type { CvState } from '@/store/schema';

// "Pick your best" (PRD R-78). People tap as many tools and topics as they like; then they choose the few that go
// on the CV. With up to 3 people skills this makes 12, what the CV's skills section holds (R-30).

export type BestKind = 'tools' | 'topics';
export const BEST_MAX: Record<BestKind, number> = { tools: 6, topics: 3 };

const kindOf = (id: string): BestKind => (id.startsWith('k.') ? 'topics' : 'tools');
const known = new Set(skills.map((x) => x.id));
/** What was picked. A saved tool the app no longer has is left out, so an old CV never breaks a screen. */
export const picksOf = (s: Pick<CvState, 'toolPicks' | 'knowledge' | 'ownTools'>, kind: BestKind): string[] =>
  (kind === 'tools' ? s.toolPicks : s.knowledge).filter((id) => known.has(id) || s.ownTools.some((o) => o.id === id));
const groupsOf = (s: CvState, kind: BestKind) => (kind === 'tools' ? toolGroups(s) : topicGroups(s));

/** More picks than the CV has room for, so there is something to choose. */
export const tooMany = (s: CvState, kind: BestKind): boolean => picksOf(s, kind).length > BEST_MAX[kind];

/** Asked right after the picking, once for each kit that has picks. */
export const asksBest = (s: CvState, index: number, kind: BestKind): boolean => {
  if (!asksKitSkills(s, index) || !tooMany(s, kind)) return false;
  const here = kitForRole(s.experiences[index]?.roleId)?.[kind].flatMap((g) => g.skills) ?? [];
  return index === 0 || picksOf(s, kind).some((id) => here.includes(id));
};

/** Asked in stage 3 when it was not answered before the cards. Skipped is not answered. */
export const asksBestLater = (s: CvState, kind: BestKind): boolean => tooMany(s, kind) && !stepAnswered(s, kind === 'tools' ? 'S2.4f' : 'S2.4g');

/** The picks in the order of the groups on screen. Tools typed or found by search come last. */
export function inGroupOrder(s: CvState, kind: BestKind): string[] {
  const picks = picksOf(s, kind);
  const listed = groupsOf(s, kind).flatMap((g) => g.skills);
  return [...listed.filter((id) => picks.includes(id)), ...picks.filter((id) => !listed.includes(id))];
}

/** Picks that job ads often ask for (R-101), the most common first. */
export const picksInAds = (s: CvState, kind: BestKind): string[] => {
  const picks = picksOf(s, kind);
  return kind === 'tools' ? toolsInAds(s).filter((id) => picks.includes(id)) : [];
};

/** Keeps what is chosen, then what job ads often ask for, then fills the free places with a mix: one pick from each group, then a second one, and so on. */
export function suggestBest(s: CvState, kind: BestKind, keep: readonly string[] = []): string[] {
  const picks = inGroupOrder(s, kind);
  const groups = groupsOf(s, kind).map((g) => g.skills.filter((id) => picks.includes(id)));
  const listed = groups.flat();
  groups.push(picks.filter((id) => !listed.includes(id)));
  const mix = Array.from({ length: Math.max(0, ...groups.map((g) => g.length)) }, (_, i) => groups.flatMap((g) => g[i] ?? [])).flat();
  const free = Math.max(0, BEST_MAX[kind] - keep.length);
  const order = [...new Set([...picksInAds(s, kind), ...mix])];
  return [...keep, ...order.filter((id) => !keep.includes(id)).slice(0, free)];
}

/** Already rated or put on the CV: a choice made before this screen existed, or on another one. */
const settled = (s: CvState, kind: BestKind): string[] =>
  inGroupOrder(s, kind).filter((id) => s.tools.some((x) => x.skillId === id) || s.skills.some((x) => x.skillId === id && x.status === 'added'));

/** What the "pick your best" screen shows as chosen when it opens. */
export function chosenBest(s: CvState, kind: BestKind): string[] {
  const best = s.best.filter((id) => picksOf(s, kind).includes(id));
  return (best.length ? best : settled(s, kind)).slice(0, BEST_MAX[kind]);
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
