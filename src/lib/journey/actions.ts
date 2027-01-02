import type { CvState, Education, Experience } from '@/store/schema';
import { back, backInside, current, firstOfStage, next, timeline } from './engine';
import { milestoneForStage, onMilestone, onStep, XP, type Gain } from './economy';
import { asksNothing, NEW_ITEM, type Stage } from './steps';

// Journey actions. Each one changes a draft of the saved state (see useStore.apply) and
// returns what happened, so the screen can celebrate. Pure apart from the time and new IDs.

export type Outcome = Gain & { returned?: boolean; /** Go back to this part of the full CV (R-128). */ cv?: string };

const newId = () => Math.random().toString(36).slice(2, 10);

export const blankExperience = (id = newId()): Experience => ({
  id,
  decks: [],
  titleForm: 'f',
  place: '',
  current: false,
  cards: [],
  rounds: 1,
  stuck: [],
  sortDone: false,
});

export const blankEducation = (id = newId()): Education => ({ id, levelId: '', school: '', program: '' });

/** The experience the cursor points at, created on first answer. */
export function experienceHere(draft: CvState): Experience {
  const itemId = draft.progress.cursor.itemId;
  const found = draft.experiences.find((e) => e.id === itemId);
  if (found) return found;
  const exp = blankExperience();
  draft.experiences.push(exp);
  draft.progress.cursor = { ...draft.progress.cursor, itemId: exp.id };
  return exp;
}

export function educationHere(draft: CvState): Education {
  const itemId = draft.progress.cursor.itemId;
  const found = draft.education.find((e) => e.id === itemId);
  if (found) return found;
  const edu = blankEducation();
  draft.education.push(edu);
  draft.progress.cursor = { ...draft.progress.cursor, itemId: edu.id };
  return edu;
}

/** Back from a changed answer of another job, or else from a reopened stage. Only one of them ends at a time. */
function wentBack(draft: CvState): string | undefined {
  const p = draft.progress;
  const { fix } = p;
  if (!fix) p.returnTo = undefined;
  p.fix = undefined;
  // An experience or a school added and then left empty is not kept.
  if (fix?.scope === 'item') {
    draft.experiences = draft.experiences.filter((e) => e.id !== p.cursor.itemId || e.kind || e.choice || e.cards.length);
    draft.education = draft.education.filter((e) => e.id !== p.cursor.itemId || e.levelId || e.school);
  }
  return fix?.cv;
}

/** Opens one question about a job from its tab in the live panel (R-112). Leaving it comes back here. */
export function changeAnswer(draft: CvState, stepId: string, itemId: string): void {
  const p = draft.progress;
  const from = p.fix?.from ?? p.cursor;
  // The question they came from is the one they asked for: simply go back to it.
  p.fix = from.stepId === stepId && from.itemId === itemId ? undefined : { from, more: false };
  p.cursor = { stepId, itemId };
}

/** Ends the current step and moves on. Points, stage end, milestones (SDD 9.3). */
export function finish(draft: CvState, now = Date.now()): Outcome {
  const here = current(draft);
  const p = draft.progress;
  const isLesson = here.def.kind === 'lesson';
  const firstTime = !p.completed.includes(here.key);
  if (firstTime) p.completed.push(here.key);
  if (isLesson && here.def.lesson && !p.lessonsDone.includes(here.def.lesson)) p.lessonsDone.push(here.def.lesson);
  const gain: Outcome = firstTime ? onStep(p, now, isLesson ? XP.lesson : asksNothing(here.def) ? 0 : XP.step) : { xp: 0 };

  // Did this end the stage for the first time?
  const list = timeline(draft);
  const i = list.findIndex((e) => e.key === here.key);
  const after = list[i + 1];
  const stage = here.def.stage;
  if ((!after || after.def.stage !== stage) && !p.completed.includes(`stage-${stage}`)) {
    p.completed.push(`stage-${stage}`);
    p.xp += XP.stage;
    gain.xp += XP.stage;
    gain.stageDone = stage;
    const m = milestoneForStage(stage);
    if (m) gain.milestone = onMilestone(p, m);
  }

  if (here.def.id === 'S1.1' && !gain.milestone) gain.milestone = nameMilestone(draft);

  // A new kind or role can open questions this job never had.
  if (p.fix && (here.def.kind === 'kind' || here.def.kind === 'role')) p.fix.more = true;
  const move = next(draft);
  if (move.returned) {
    gain.cv = wentBack(draft);
    gain.returned = true;
  }
  // The last step (download) stays where it is.
  p.cursor = move.cursor;
  return gain;
}

/** "Skip for now": moves on without marking the step done and without points (SDD 9.2). */
export function skip(draft: CvState): Outcome {
  const move = next(draft);
  const cv = move.returned ? wentBack(draft) : undefined;
  draft.progress.cursor = move.cursor;
  return { xp: 0, returned: move.returned, cv };
}

export function goBack(draft: CvState): Outcome | undefined {
  const before = back(draft);
  if (!before) return undefined;
  const cv = draft.progress.fix && !backInside(draft) ? wentBack(draft) : undefined;
  draft.progress.cursor = before;
  return { xp: 0, cv };
}

/** Opens a finished stage from the path (R-13). Leaving it returns to where the user was. */
export function openStage(draft: CvState, stage: Stage): void {
  const here = current(draft);
  if (here.def.stage === stage) return;
  const start = firstOfStage(draft, stage);
  if (!start) return;
  if (!draft.progress.returnTo) draft.progress.returnTo = draft.progress.fix?.from ?? draft.progress.cursor;
  draft.progress.fix = undefined;
  draft.progress.cursor = start;
}

/** Leaves a reopened stage at once (the path's "Back to the path" or another stage). */
export function returnToCursor(draft: CvState): void {
  if (!draft.progress.returnTo) return;
  draft.progress.cursor = draft.progress.returnTo;
  draft.progress.fix = undefined;
  draft.progress.returnTo = undefined;
}

/** A tap on a stage, on the path or the roadmap: opens it, or goes back to where the user was. */
export function visitStage(draft: CvState, stage: Stage): void {
  const { returnTo } = draft.progress;
  if (returnTo && stage === current({ ...draft, progress: { ...draft.progress, cursor: returnTo } }).def.stage) returnToCursor(draft);
  else openStage(draft, stage);
}

/** Name typed at S1.1 gives milestone 1 (SDD 9.3). */
export function nameMilestone(draft: CvState): number | undefined {
  return draft.contact.name.trim() ? onMilestone(draft.progress, 1) : undefined;
}

export { NEW_ITEM };
