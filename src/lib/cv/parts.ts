import { cursorIndex, stageDone, stageReached, timeline, type Entry } from '@/lib/journey/engine';
import { visitStage } from '@/lib/journey/actions';
import type { Stage } from '@/lib/journey/steps';
import type { CvState, Experience } from '@/store/schema';
import type { CvView, SectionId } from './view';

// The CV map (R-79): which part of the CV each question fills, and how every part stands.

export type PartId = 'contact' | SectionId;

/** The stage whose questions fill each part. */
export const PART_STAGE: Record<PartId, Stage> = {
  contact: 1,
  work: 2,
  volunteer: 2,
  other: 2,
  skills: 3,
  education: 4,
  languages: 5,
  certs: 5,
  profile: 6,
};

const KIND_PART = { paid: 'work', volunteer: 'volunteer', other: 'other' } as const satisfies Record<NonNullable<Experience['kind']>, PartId>;

/** Stage 2 questions whose answers land under Skills, not under the job. */
const SKILL_STEPS = new Set<Entry['def']['kind']>(['pickTools', 'pickTopics', 'bestTools', 'bestTopics', 'pickStrong', 'flip']);

/** The CV part a question fills. Null for the first two questions and the last check: they are about the whole CV. */
export function partOf(state: CvState, { def, itemId }: Entry): PartId | null {
  switch (def.stage) {
    case 1:
      return 'contact';
    case 2: {
      if (def.kind === 'links') return 'contact';
      if (SKILL_STEPS.has(def.kind)) return 'skills';
      const kind = state.experiences.find((e) => e.id === itemId)?.kind;
      return kind ? KIND_PART[kind] : 'work';
    }
    case 3:
      return 'skills';
    case 4:
      return 'education';
    case 5:
      return def.kind === 'certificates' ? 'certs' : 'languages';
    case 6:
      return 'profile';
    default:
      return null;
  }
}

export type PartNote = 'last' | 'optional' | 'add_later' | 'one_language';
export type CvPart = {
  id: PartId;
  here: boolean;
  /** It has something on the CV. */
  filled: boolean;
  /** Filled, and its questions are behind the person. */
  done: boolean;
  /** How much of its questions is behind the person, 0 to 1. Skills can start during a job. */
  progress: number;
  /** Its questions can be opened again from the map. */
  canOpen: boolean;
  note?: PartNote;
};

/** Every part of the CV in the CV's own order, the empty ones included. The kinds of experience show only when used. */
export function cvParts(state: CvState, view: CvView, here: Entry): CvPart[] {
  const herePart = partOf(state, here);
  const reached = stageReached(state);
  // While an earlier part is open again, count from where the person was.
  const list = timeline(state);
  const at = Math.max(cursorIndex(state, list), ...[state.progress.returnTo, state.progress.fix?.from].map((cursor) => (cursor ? cursorIndex({ ...state, progress: { ...state.progress, cursor } }, list) : 0)));
  const owners = list.map((entry) => partOf(state, entry));
  const progressOf = (id: PartId) => {
    const steps = owners.flatMap((owner, i) => (owner === id ? [i] : []));
    return steps.length ? steps.filter((i) => i < at).length / steps.length : 0;
  };
  const kinds = new Set<PartId>(state.experiences.flatMap((e) => (e.kind ? [KIND_PART[e.kind]] : [])));
  if (herePart && PART_STAGE[herePart] === 2) kinds.add(herePart);
  if (kinds.size === 0) kinds.add('work');

  return (['contact', ...view.outline.map((s) => s.id)] as PartId[])
    .filter((id) => PART_STAGE[id] !== 2 || kinds.has(id))
    .map((id) => {
      const stage = PART_STAGE[id];
      const isHere = id === herePart;
      const filled = id === 'contact' ? Boolean(view.name || view.contactLine) : view.sections.some((s) => s.id === id);
      const passed = stage !== here.def.stage && (stageDone(state, stage) || stage < reached);
      const part: CvPart = { id, here: isHere, filled, done: filled && passed && !isHere, progress: filled || isHere ? progressOf(id) : 0, canOpen: stage !== here.def.stage && stage <= reached };
      if (filled) return part;
      if (id === 'languages' && state.languages.length === 1) part.note = 'one_language';
      else if (id === 'languages' || id === 'certs') part.note = 'optional';
      else if (passed) part.note = 'add_later';
      else if (id === 'profile') part.note = 'last';
      return part;
    });
}

/** Where each section is on the full CV page (R-128), for a link or the way back from a question. */
export const anchorOf = {
  job: (index: number) => `lines-${index + 1}`,
  school: (index: number) => `school-${index + 1}`,
  part: (id: PartId) => (id === 'profile' ? 'intro-text' : `part-${id}`),
};

/** Opens a part's questions from the map, then comes back to where the person was (R-13). */
export function visitPart(draft: CvState, id: PartId): void {
  visitStage(draft, PART_STAGE[id]);
  // Certifications share a stage with languages: go straight to their own question.
  if (id === 'certs' && draft.progress.returnTo) draft.progress.cursor = { stepId: 'S5.3' };
}
