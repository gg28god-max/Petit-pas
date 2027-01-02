import { answerLine } from '@/lib/cv/line';
import { cardFor, orderedCards } from '@/lib/cards';
import type { Cursor, CvState } from '@/store/schema';
import { asksNothing, ALL_STEPS, NEW_ITEM, LESSONS_ON, STAGES, STEPS, type Stage, type StepDef } from './steps';

// Engine functions (SDD section 9.2). Pure: they read state and return answers.

export type Entry = { def: StepDef; itemId?: string; key: string };

export const stepKey = (stepId: string, itemId?: string) => (itemId ? `${stepId}#${itemId}` : stepId);

const sameCursor = (a: Cursor, b: Cursor) => a.stepId === b.stepId && (a.itemId ?? '') === (b.itemId ?? '');

/** Every step shown for this state, in order. Lessons already done drop out unless the cursor is on them. */
export function timeline(s: CvState): Entry[] {
  const out: Entry[] = [];
  const cursor = s.progress.cursor;
  const push = (def: StepDef, index: number, itemId?: string) => {
    if (def.when && !def.when(s, index)) return;
    if (def.lesson && s.progress.lessonsDone.includes(def.lesson) && !sameCursor(cursor, { stepId: def.id, itemId })) return;
    out.push({ def, itemId, key: stepKey(def.id, itemId) });
  };
  for (let i = 0; i < STEPS.length; ) {
    const def = STEPS[i] as StepDef;
    if (!def.per) {
      push(def, 0);
      i++;
      continue;
    }
    // A run of steps that repeat for each experience (or school).
    const run: StepDef[] = [];
    while (i < STEPS.length && STEPS[i]?.per === def.per) run.push(STEPS[i++] as StepDef);
    const items = def.per === 'experience' ? s.experiences : s.education;
    const ids = items.length ? items.map((x) => x.id) : [NEW_ITEM];
    ids.forEach((id, index) => {
      for (const d of run) push(d, index, id);
    });
  }
  return out;
}

export function cursorIndex(s: CvState, list = timeline(s)): number {
  const c = s.progress.cursor;
  const exact = list.findIndex((e) => e.def.id === c.stepId && (e.itemId ?? '') === (c.itemId ?? ''));
  if (exact !== -1) return exact;
  const sameStep = list.findIndex((e) => e.def.id === c.stepId);
  if (sameStep !== -1) return sameStep;
  // Saved on a lesson that is no longer shown: go to the step that came after it.
  const at = ALL_STEPS.findIndex((d) => d.id === c.stepId);
  if (ALL_STEPS[at]?.kind === 'lesson') {
    const after = ALL_STEPS.slice(at).find((d) => d.kind !== 'lesson');
    const i = list.findIndex((e) => e.def.id === after?.id && (!c.itemId || e.itemId === c.itemId));
    if (i !== -1) return i;
  }
  // The step is gone (for example tools were answered earlier, at S2.4b): go to the step that comes after it.
  if (at !== -1 && !ALL_STEPS[at]?.per) {
    const i = list.findIndex((e) => ALL_STEPS.indexOf(e.def) > at);
    if (i !== -1) return i;
  }
  // Otherwise, the first step not done yet.
  const open = list.findIndex((e) => !s.progress.completed.includes(e.key));
  return open === -1 ? list.length - 1 : open;
}

export function current(s: CvState): Entry {
  const list = timeline(s);
  return list[cursorIndex(s, list)] as Entry;
}

export const toCursor = (e: Entry): Cursor => (e.itemId ? { stepId: e.def.id, itemId: e.itemId } : { stepId: e.def.id });

/** Questions a job still has after this one, when the answer being changed opened some (R-112): a new role can have its own. */
const stillOpen = (s: CvState, list: Entry[], i: number): Entry[] =>
  s.progress.fix?.more ? list.slice(i + 1).filter((e) => e.itemId === list[i]?.itemId && e.def.kind !== 'another' && !s.progress.completed.includes(e.key)) : [];

const SKILL_PICKS = new Set<StepDef['kind']>(['pickTools', 'pickTopics', 'bestTools', 'bestTopics', 'pickCan', 'pickStrong']);

/** Is this question part of the section being asked as a whole (R-128)? */
export function inScope(e: Entry, scope: NonNullable<CvState['progress']['fix']>['scope'], itemId?: string): boolean {
  const { kind, stage } = e.def;
  switch (scope) {
    case 'item':
      return e.itemId === itemId && kind !== 'another' && kind !== 'eduAnother';
    case 'contact':
      return stage === 1;
    case 'skills':
      // The tools, topics and strengths of a role are asked during its job.
      return stage === 3 || SKILL_PICKS.has(kind);
    case 'languages':
      return stage === 5 && kind !== 'certificates';
    case 'profile':
      return stage === 6;
    default:
      return false;
  }
}

/** Where the person was before they changed another job. If that question is gone, the next one about the same job. */
function fixFrom(s: CvState, from: Cursor, list: Entry[]): Cursor {
  if (list.some((e) => sameCursor(toCursor(e), from))) return from;
  const at = ALL_STEPS.findIndex((d) => d.id === from.stepId);
  const after = list.find((e) => e.itemId === from.itemId && ALL_STEPS.indexOf(e.def) > at);
  return after ? toCursor(after) : from;
}

/** The step after the cursor. A changed answer of another job goes back to where the user was (R-112). While a finished stage is reopened, leaving it returns to where the user was (R-13). */
export function next(s: CvState): { cursor: Cursor; returned: boolean } {
  const list = timeline(s);
  const i = cursorIndex(s, list);
  const here = list[i] as Entry;
  const after = list[i + 1];
  if (s.progress.fix) {
    const { scope } = s.progress.fix;
    const open = scope ? list.slice(i + 1).find((e) => inScope(e, scope, here.itemId)) : stillOpen(s, list, i)[0];
    return open ? { cursor: toCursor(open), returned: false } : { cursor: fixFrom(s, s.progress.fix.from, list), returned: true };
  }
  if (s.progress.returnTo && (!after || after.def.stage !== here.def.stage)) {
    return { cursor: s.progress.returnTo, returned: true };
  }
  return { cursor: after ? toCursor(after) : toCursor(here), returned: false };
}

/** The question before this one in a section asked as a whole (R-128). Null on its first one. */
export function backInside(s: CvState, list = timeline(s)): Cursor | null {
  const scope = s.progress.fix?.scope;
  const i = cursorIndex(s, list);
  const before = scope && list.slice(0, i).findLast((e) => inScope(e, scope, list[i]?.itemId));
  return before ? toCursor(before) : null;
}

/** The step shown before the cursor. Never loses answers. */
export function back(s: CvState): Cursor | null {
  const list = timeline(s);
  if (s.progress.fix) return backInside(s, list) ?? fixFrom(s, s.progress.fix.from, list);
  const i = cursorIndex(s, list);
  const before = list[i - 1];
  return before ? toCursor(before) : null;
}

export function firstOfStage(s: CvState, stage: Stage): Cursor | null {
  const e = timeline(s).find((x) => x.def.stage === stage);
  return e ? toCursor(e) : null;
}

/** Steps left in the current stage, the current one included (R-05: small numbers, never a total). */
export function remaining(s: CvState): number {
  const list = timeline(s);
  const i = cursorIndex(s, list);
  const stage = list[i]?.def.stage;
  return list.slice(i).filter((e) => e.def.stage === stage && !asksNothing(e.def)).length;
}

/** A stage is done when every step in it that isn't a lesson is done or was passed. */
export function stageDone(s: CvState, stage: Stage): boolean {
  const { completed } = s.progress;
  if (completed.includes(`stage-${stage}`)) return true;
  // Stage 0 used to end with a lesson: a CV saved on it has both answers but no "stage done" mark.
  return stage === 0 && !LESSONS_ON && completed.includes('S0.2') && completed.includes('S0.3');
}

/**
 * The furthest stage the person has opened: every stage up to it can be opened from the path. While a
 * finished stage is reopened, the stage they came from counts too, so they can always go straight back.
 */
export function stageReached(s: CvState): Stage {
  const from = [s.progress.returnTo, s.progress.fix?.from].map((cursor) => (cursor ? current({ ...s, progress: { ...s.progress, cursor } }).def.stage : 0));
  return Math.max(...from, current(s).def.stage, ...STAGES.filter((x) => stageDone(s, x))) as Stage;
}

/** How far into the current stage the user is, 0 to 1, for the progress bar. */
export function stagePart(s: CvState): number {
  const list = timeline(s);
  const here = list[cursorIndex(s, list)] as Entry;
  const steps = list.filter((e) => e.def.stage === here.def.stage);
  return steps.indexOf(here) / steps.length;
}

export function highestStageReached(s: CvState): Stage {
  return current(s).def.stage;
}

/** For the return line (R-12): the stage worked on last, and the stage of the next step. */
export function recap(s: CvState): { lastDone: Stage | null; next: Stage } {
  const list = timeline(s);
  const doneEntries = list.filter((e) => s.progress.completed.includes(e.key));
  const last = doneEntries[doneEntries.length - 1];
  return { lastDone: last ? last.def.stage : null, next: current(s).def.stage };
}

/** Visible CV lines for one experience (R-23): in the CV's order, at most 4. */
export function visibleCards(exp: CvState['experiences'][number]) {
  return orderedCards(exp).filter((c) => !c.hidden).slice(0, 4);
}

/** True when the CV has a name and one visible experience line (R-14). */
export function canDownload(s: CvState): boolean {
  if (!s.contact.name.trim()) return false;
  return s.experiences.some((e) => visibleCards(e).length > 0);
}

/** Lines for an experience, ready to show (used by the level-up screen and the CV model). */
export function experienceLines(exp: CvState['experiences'][number], lang: 'en' | 'fr', market: CvState['settings']['market']) {
  return visibleCards(exp).flatMap((answer) => {
    const card = cardFor(exp, answer.cardId);
    return card ? [{ answer, text: answerLine(card, answer, { lang, market, present: exp.current }) }] : [];
  });
}
