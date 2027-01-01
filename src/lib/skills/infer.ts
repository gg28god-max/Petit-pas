import { cards } from '@/content/generated/decks';
import { canDo as canDoLines } from '@/content/generated/kits';
import { scenarios, skills as allSkills } from '@/content/generated/skills';
import type { ChipRow, Skill } from '@/content/types';
import { rowsForState } from '@/lib/cv/dynamic-rows';
import { knowledgeBacked } from '@/lib/kits';
import { bestOf, skillsMax } from '@/lib/skills/best';
import type { CvState } from '@/store/schema';

// Skill inference (SDD section 10). Signals are worked out each time from saved answers, never stored.

export type Signals = { total: number; actions: number };
type Tally = Map<string, Signals>;

const cardById = new Map(cards.map((c) => [c.id, c]));
export const skillById: ReadonlyMap<string, Skill> = new Map(allSkills.map((s) => [s.id, s]));

/** A skill by ID, including the tools this person typed. Those keep the same name in both languages, like a product name. */
export function skillOf(state: Pick<CvState, 'ownTools'>, id: string): Skill | undefined {
  const own = state.ownTools.find((o) => o.id === id);
  return own ? { id, name: { en: own.name, fr: own.name }, proper: true } : skillById.get(id);
}

function add(tally: Tally, skill: string, kind: 'action' | 'proof' | 'tile') {
  const s = tally.get(skill) ?? { total: 0, actions: 0 };
  s.total += 1;
  if (kind === 'action') s.actions += 1;
  tally.set(skill, s);
}

/** Signals from one experience's cards and chips. */
function experienceSignals(tally: Tally, exp: CvState['experiences'][number], rows: Record<string, ChipRow>) {
  for (const answer of exp.cards) {
    if (answer.sort === 'not') continue;
    const card = cardById.get(answer.cardId);
    if (!card) continue;
    for (const skill of card.skills) {
      add(tally, skill, 'action');
      if (answer.sort === 'lots') add(tally, skill, 'proof');
    }
    for (const [rowId, chipIds] of Object.entries(answer.picks)) {
      const row = rows[rowId];
      if (!row) continue;
      for (const chipId of chipIds) {
        const chip = row.chips.find((c) => c.id === chipId);
        if (!chip) continue;
        if (chip.proof) for (const skill of card.skills) add(tally, skill, 'proof');
        for (const skill of chip.skills ?? []) add(tally, skill, 'action');
      }
    }
  }
}

/** Skills behind the "I can…" sentences (S2.4c). */
const canDoSkills = (state: CvState) => [...new Set(canDoLines.filter((c) => state.canDo.includes(c.card)).map((c) => c.skill))];

export function signals(state: CvState): Tally {
  const tally: Tally = new Map();
  const rows = rowsForState(state);
  for (const exp of state.experiences) experienceSignals(tally, exp, rows);
  for (const answer of state.scenarioAnswers) {
    const scenario = scenarios.find((s) => s.id === answer.scenarioId);
    const option = scenario?.options.find((o) => o.id === answer.optionId);
    if (!option) continue;
    add(tally, option.skill, 'tile');
    if (answer.real) add(tally, option.skill, 'action');
  }
  // Picked before the cards (R-77): a tile. A yes to a card that shows the same skill is the action.
  for (const id of new Set([...canDoSkills(state), ...state.countOn])) add(tally, id, 'tile');
  // Optional 1-tap drill-downs add proof when the person owned a craft skill or picked concrete examples for a personal skill.
  for (const c of canDoLines) {
    if (state.canDo.includes(c.card) && state.canDoDepth?.[c.card] === 'owned') add(tally, c.skill, 'proof');
  }
  for (const id of state.countOn) {
    if (state.countOnProof?.[id]?.length) add(tally, id, 'proof');
  }
  // Knowledge counts when they say they used it (tile) and said yes to a task that uses it (action).
  for (const id of bestOf(state, 'topics')) {
    add(tally, id, 'tile');
    if (knowledgeBacked(state, id)) add(tally, id, 'action');
  }
  for (const tool of state.tools) {
    if (tool.ladder === 'help') continue; // basics never count
    add(tally, tool.skillId, 'action');
    if (tool.ladder === 'taught') add(tally, tool.skillId, 'proof');
  }
  return tally;
}

/** R-24: two signals, at least one of them an action. */
export const passes = (s: Signals | undefined) => Boolean(s && s.total >= 2 && s.actions >= 1);

const decided = (state: CvState) => new Set(state.skills.map((s) => s.skillId));

/**
 * The skills one experience shows (S2.7, SDD 10.3): those that pass, using all signals. At most 6.
 * One already on the CV stays, ticked, so the screen is the same after Back. Not when an earlier experience showed it.
 */
export function foundSkills(state: CvState, experienceId: string): string[] {
  const exp = state.experiences.find((e) => e.id === experienceId);
  if (!exp) return [];
  const rows = rowsForState(state);
  const own: Tally = new Map();
  experienceSignals(own, exp, rows);
  const all = signals(state);
  const before: Tally = new Map();
  for (const e of state.experiences.slice(0, state.experiences.indexOf(exp))) experienceSignals(before, e, rows);
  const done = new Set(state.skills.filter((s) => s.status !== 'added' || before.has(s.skillId)).map((s) => s.skillId));
  return [...own.keys()]
    .filter((id) => passes(all.get(id)) && !done.has(id) && skillOf(state, id))
    .sort((a, b) => (all.get(b)?.total ?? 0) - (all.get(a)?.total ?? 0))
    .slice(0, 6);
}

/** Skills that pass and are not decided yet (for S3.6). */
export function pendingSuggestions(state: CvState): string[] {
  const all = signals(state);
  const done = decided(state);
  return [...all.entries()]
    .filter(([id, s]) => passes(s) && !done.has(id) && skillOf(state, id))
    .sort((a, b) => b[1].total - a[1].total)
    .map(([id]) => id);
}

/** Skills the person picked before the cards (R-77) with no example yet. Shown at S3.6, so no pick is silently lost. */
export function pickedWithoutExample(state: CvState): string[] {
  const all = signals(state);
  const done = decided(state);
  return [...new Set([...canDoSkills(state), ...state.countOn, ...bestOf(state, 'topics')])].filter((id) => !passes(all.get(id)) && !done.has(id) && skillOf(state, id));
}

/** The skills shown on the CV, as many as it has room for (R-78), in the user's order (R-30: tools taught first, then on my own). */
export function chosenSkills(state: CvState): string[] {
  const added = state.skills
    .filter((s) => s.status === 'added')
    .sort((a, b) => a.order - b.order)
    .map((s) => s.skillId);
  return added.slice(0, skillsMax(state));
}

/** The two added soft skills with the most signals, for the intro (SDD 10.3). */
export function topSoftSkills(state: CvState): string[] {
  const all = signals(state);
  return chosenSkills(state)
    .filter((id) => id.startsWith('s.'))
    .sort((a, b) => (all.get(b)?.total ?? 0) - (all.get(a)?.total ?? 0))
    .slice(0, 2);
}
