import walkthrough from '../../../tests/fixtures/walkthrough.json';
import { stepKey, timeline } from '@/lib/journey/engine';
import { ALL_STEPS } from '@/lib/journey/steps';
import { CvState, type CvState as State } from '@/store/schema';

/** A sample CV opened on one step, so a review link shows a change at once. `job` "support" gives an IT support job, with its own skills. */
export function sampleAt(stepId: string, job?: string): State | null {
  const def = ALL_STEPS.find((d) => d.id === stepId);
  if (!def) return null;
  const s = CvState.parse(structuredClone(walkthrough));
  const first = s.experiences[0]!;
  if (job === 'support') {
    const cards = ['IT1', 'IT2', 'IT3', 'IT4', 'T03'].map((cardId, order) => ({ cardId, sort: 'lots' as const, picks: {}, order, hidden: false }));
    s.experiences = [{ ...first, decks: ['digital'], worlds: ['digital'], roleId: 'support', current: false, cards }];
    s.skills = [];
    s.tools = [];
    s.toolPicks = [];
    s.scenarioAnswers = [];
  }
  // The first questions about a job open with nothing answered, as they do for a person: no example already picked.
  const early = ['S2.1', 'S2.2', 'S2.3'].indexOf(stepId);
  if (early !== -1) {
    const job = s.experiences[0]!;
    Object.assign(job, { roleId: undefined, customTitle: undefined, place: '', start: undefined, end: undefined, current: false, cards: [], stuck: [], rounds: 1, sortDone: false });
    if (early < 2) Object.assign(job, { worlds: undefined, decks: [] });
    if (early < 1) Object.assign(job, { choice: undefined, kind: undefined });
  }
  const itemId = def.per === 'experience' ? first.id : def.per === 'education' ? s.education[0]?.id : undefined;
  s.progress.cursor = itemId ? { stepId, itemId } : { stepId };
  s.progress.returnTo = undefined;
  // What comes before is done, and nothing after it is.
  const list = timeline(s);
  const at = list.findIndex((e) => e.key === stepKey(stepId, itemId));
  const before = at === -1 ? list.filter((e) => e.def.stage < def.stage) : list.slice(0, at);
  s.progress.completed = [...before.map((e) => e.key), ...Array.from({ length: def.stage }, (_, n) => `stage-${n}`)];
  return s;
}
