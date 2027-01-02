import { isSenior } from '@/lib/roles/senior';
import walkthrough from '../../../tests/fixtures/walkthrough.json';
import { stepKey, timeline } from '@/lib/journey/engine';
import { kitForRole, kitGroups, specialtyOf } from '@/lib/kits';
import { closestJob, keepsTyped, type ClosestJob } from '@/lib/roles/match';
import { RESULT_ROW } from '@/lib/pattern/amount';
import { ALL_STEPS } from '@/lib/journey/steps';
import { CvState, type CvState as State } from '@/store/schema';

/** Sample jobs in "Computers and technology"; the others are in "Art, design and media". */
const TECH = new Set(['support', 'webdev', 'software-dev', 'qa-tester', 'data-analyst']);

/** A sample CV opened on one step, so a review link shows a change at once. `job` is a role with its own skills: "support", "ux-designer". `jobs`: how many of them. `full`: more tools or topics already picked than the CV has room for. `title`: a typed job title, "Android developer" (R-114). */
export function sampleAt(stepId: string, job?: string, jobs = 1, full = false, title = ''): State | null {
  const def = ALL_STEPS.find((d) => d.id === stepId);
  const closest: ClosestJob | undefined = title ? (closestJob(title) ?? (job ? { roleId: job } : undefined)) : undefined;
  if (kitForRole(closest?.roleId)) job ??= closest?.roleId;
  const kit = kitForRole(job);
  if (!def || (job && !kit)) return null;
  const s = CvState.parse(structuredClone(walkthrough));
  const first = s.experiences[0]!;
  if (kit) {
    const groups = { tools: kitGroups({ roleId: job, focus: closest?.focus }, 'tools'), topics: kitGroups({ roleId: job, focus: closest?.focus }, 'topics') };
    const cards = kit.cards.map((cardId, order) => ({ cardId, sort: 'lots' as const, picks: {}, order, hidden: false }));
    s.certificates = []; // the sample's own goes with its café job
    s.experiences = Array.from({ length: Math.min(Math.max(Math.trunc(jobs) || 1, 1), 5) }, (_, i) => ({ ...first, id: i ? `${first.id}${i}` : first.id, decks: [kit.world], worlds: [kit.world === 'office' ? 'office' : TECH.has(job!) ? 'tech' : 'digital'], roleId: job, current: false, cards }));
    // Inside a job, the one before it is the sample's own café job, so its tab has something else to show (R-112).
    if (def.per === 'experience' && s.experiences.length > 1) {
      const last = s.experiences.at(-1)!;
      s.experiences = [{ ...first, worlds: ['shops'] }, ...s.experiences.slice(1, -1), { ...last, place: '', start: undefined, end: undefined }];
    }
    s.skills = [];
    s.tools = [];
    // Something to choose from on "pick your best".
    s.toolPicks = stepId === 'S3.4b' ? groups.tools.flatMap((g) => g.skills.slice(0, 2)) : [];
    s.knowledge = stepId === 'S3.5e' ? groups.topics.flatMap((g) => g.skills) : [];
    s.scenarioAnswers = [];
    // Inside a job, the skill questions before this one are answered, and the tasks not yet: what a person has there.
    const answered = (id: string) => def.stage === 2 && ALL_STEPS.findIndex((d) => d.id === id) < ALL_STEPS.indexOf(def);
    if (answered('S2.4b')) s.toolPicks = groups.tools.flatMap((g) => g.skills.slice(0, 1)).slice(0, 5);
    if (answered('S2.4e')) s.knowledge = groups.topics.flatMap((g) => g.skills.slice(0, 1)).slice(0, 3);
    if (full && stepId === 'S2.4b') s.toolPicks = groups.tools.flatMap((g) => g.skills.slice(0, 3)).slice(0, 12);
    if (full && stepId === 'S2.4e') s.knowledge = groups.topics.flatMap((g) => g.skills.slice(0, 4)).slice(0, 12);
    s.canDo = answered('S2.4c') ? kit.cards.slice(0, 2) : [];
    s.countOn = answered('S2.4d') ? kit.strengths.slice(0, 2) : [];
    // The intro is written from the lines and the skills, so its links need some (R-123).
    if (def.stage >= 6) {
      const best: Record<string, string> = { ux: 'tasks:85', dev: 'errors:30', sales: 'won:40' };
      const of = s.experiences[0]!.cards;
      if (best[kit.id]) of[2]!.picks = { [RESULT_ROW]: [best[kit.id]!] };
      const ids = [...groups.tools.flatMap((g) => g.skills.slice(0, 1)).slice(0, 3), ...groups.topics.flatMap((g) => g.skills.slice(0, 1)).slice(0, 2), ...kit.strengths.slice(0, 2)];
      s.skills = ids.map((skillId, order) => ({ skillId, status: 'added', order }));
    }
    if (stepId.startsWith('S2.4') || stepId === 'S2.5') Object.assign(s.experiences.at(def.per === 'experience' ? -1 : 0)!, { cards: [], rounds: 1, sortDone: false });
  }
  const target = def.per === 'experience' && jobs > 1 ? s.experiences.at(-1)! : s.experiences[0]!;
  // The list after the cards, with room left on the CV (R-116).
  if (full && stepId === 'S2.5' && kit) Object.assign(target, { cards: kit.cards.map((cardId, order) => ({ cardId, sort: order < 3 ? 'lots' : 'not', picks: {}, order, hidden: false })), sortDone: true });
  // Something for the spelling check to find (R-104).
  if (stepId === 'S7.1') {
    s.experiences[0]!.place = 'Resturant Chez Paul';
    if (s.education[0]) s.education[0].school = 'Univeristy of Montréal';
  }
  // The first questions about a job open with nothing answered, as they do for a person: no example already picked.
  const early = ['S2.1', 'S2.2', 'S2.3'].indexOf(stepId);
  if (early !== -1) {
    const exp = target;
    Object.assign(exp, { roleId: undefined, customTitle: undefined, place: '', start: undefined, end: undefined, current: false, cards: [], stuck: [], rounds: 1, sortDone: false });
    // Nor any skill of the sample's café job.
    if (!kit) Object.assign(s, { toolPicks: [], tools: [], ownTools: [], knowledge: [], skills: [], best: [], canDo: [], countOn: [], scenarioAnswers: [], certificates: [] });
    if (early < 2) Object.assign(exp, { worlds: undefined, decks: [] });
    if (early < 1) Object.assign(exp, { choice: undefined, kind: undefined });
  }
  if (title) Object.assign(target, { roleId: closest?.roleId, focus: closest?.focus, customTitle: keepsTyped(title, closest) ? { [s.settings.cvLocale]: title } : undefined });
  // Nothing ticked yet, so the link opens on the tasks a senior title or a track gets first (R-120, R-121).
  if (isSenior(target) || specialtyOf(target)) s.canDo = [];
  const itemId = def.per === 'experience' ? target.id : def.per === 'education' ? s.education[0]?.id : undefined;
  s.progress.cursor = itemId ? { stepId, itemId } : { stepId };
  s.progress.returnTo = undefined;
  // What comes before is done, and nothing after it is.
  const list = timeline(s);
  const at = list.findIndex((e) => e.key === stepKey(stepId, itemId));
  const before = at === -1 ? list.filter((e) => e.def.stage < def.stage) : list.slice(0, at);
  s.progress.completed = [...before.map((e) => e.key), ...Array.from({ length: def.stage }, (_, n) => `stage-${n}`)];
  return s;
}
