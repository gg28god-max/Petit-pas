import { bestOf } from '@/lib/skills/best';
import { PART_STAGE, partOf } from '@/lib/cv/parts';
import type { CvState } from '@/store/schema';
import { current, cursorIndex, timeline, type Entry } from './engine';
import { asksNothing, type Stage, type StepKind } from './steps';

// The short line and bar beside the CV map (R-80): how many small steps are left before the next thing, and what it is.

/** Work Experience is long, so it counts in three short chunks: the job, the person's skills, what they did there. */
type Chunk = 'job' | 'skills' | 'did';
const CHUNK: Partial<Record<StepKind, Chunk>> = {
  kind: 'job',
  world: 'job',
  role: 'job',
  roleFocus: 'job',
  links: 'job',
  placeDates: 'job',
  pickTools: 'skills',
  pickTopics: 'skills',
  bestTools: 'skills',
  bestTopics: 'skills',
  pickCan: 'skills',
  pickStrong: 'skills',
};

const chunkOf = ({ def }: Entry): Chunk | null => (def.stage === 2 ? (CHUNK[def.kind] ?? 'did') : null);
const groupOf = (e: Entry) => (e.def.stage === 2 ? `2:${e.itemId}:${chunkOf(e)}` : String(e.def.stage));

export type NextUp = { stage: Stage } | { chunk: 'skills' | 'did' };
export type SectionProgress = {
  /** Steps left, the current one included. Small, and it never goes up while the person answers (R-05). */
  left: number;
  /** How full the bar is, 0 to 1. */
  part: number;
  /** The bar is cut in one piece for each small step (R-88): how many are full, and how many there are. */
  done: number;
  total: number;
  /** What comes after. Left out when it isn't known yet, or when it is the part already lit on the map. */
  next?: NextUp;
};

/** Steps that only join the list after an answer. Counted from the start, so the number never jumps up. */
function stillToCome(s: CvState, rest: Entry[]): number {
  const has = (kind: StepKind) => rest.some((e) => e.def.kind === kind);
  if (has('eduLevel') && !has('eduSchool')) return 3;
  if (has('languages') && !has('languageLadder')) return 1;
  if (has('toolGrid') && !has('toolLadder') && bestOf(s, 'tools').length === 0) return 1;
  return 0;
}

/** `inside` is how far the person is within the current step, 0 to 1, when it asks one thing several times. */
export function sectionProgress(s: CvState, inside = 0): SectionProgress {
  // One answer of another job is being changed (R-112): that is the whole way.
  if (s.progress.fix) return { left: 1, part: inside, done: 0, total: 1 };
  const all = timeline(s);
  const list = all.filter((e) => !asksNothing(e.def));
  // On a screen that asks nothing, count from the first question after it.
  const now = all.slice(cursorIndex(s, all)).find((e) => !asksNothing(e.def));
  const at = Math.max(0, list.findIndex((e) => e.key === now?.key));
  const here = list[at] as Entry;
  const same = (e: Entry) => groupOf(e) === groupOf(here);
  const before = list.slice(0, at).filter(same).length;
  const rest = list.slice(at).filter(same);
  const left = rest.length + stillToCome(s, rest);
  // The end is close on the last check: half full, then full on the download.
  const part = here.def.kind === 'download' ? 1 : here.def.kind === 'checklist' ? 0.5 : (before + inside) / (before + left);
  const total = before + left;
  const progress: SectionProgress = { left, part, done: here.def.kind === 'download' ? total : before, total };

  let after = list.slice(at).find((e) => !same(e));
  // An earlier stage opened again ends where the person came from (R-13).
  if (s.progress.returnTo && after?.def.stage !== here.def.stage) after = current({ ...s, progress: { ...s.progress, cursor: s.progress.returnTo, returnTo: undefined } });
  if (!after) return progress;

  const chunk = chunkOf(after);
  if (here.def.stage === 2 && after.itemId === here.itemId && (chunk === 'skills' || chunk === 'did')) {
    // What follows the job depends on the role, so it isn't promised before the role is known.
    const exp = s.experiences.find((e) => e.id === here.itemId);
    return exp?.roleId || exp?.nameLater ? { ...progress, next: { chunk } } : progress;
  }
  const lit = partOf(s, here);
  const { stage } = after.def;
  return stage === here.def.stage || (lit && PART_STAGE[lit] === stage) ? progress : { ...progress, next: { stage } };
}
