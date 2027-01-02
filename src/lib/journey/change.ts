import type { PartId } from '@/lib/cv/parts';
import { linksJob } from '@/lib/links';
import type { Cursor, CvState } from '@/store/schema';
import { blankEducation, blankExperience } from './actions';
import { current, inScope, timeline, toCursor } from './engine';
import { NEW_ITEM, stepById } from './steps';

// Changing the CV from the full CV page (R-128): one answer, a whole section from zero, one more job or school, or one less.

/** A section of the CV a person can change: a part of it, one experience, or one school. */
export type Section = { part: Exclude<PartId, 'work' | 'volunteer' | 'other' | 'education'> } | { part: 'job' | 'school'; id: string };

export const QUESTIONS = {
  name: ['S1.1'],
  city: ['S1.2'],
  phone: ['S1.3'],
  email: ['S1.4'],
  links: ['S2.3c'],
  kind: ['S2.1'],
  title: ['S2.5b', 'S2.3'],
  where: ['S2.4'],
  tasks: ['S2.5'],
  details: ['S2.6'],
  // Asked during the job when its role has a kit, or else in stage 3.
  tools: ['S2.4b', 'S3.4'],
  topics: ['S2.4e', 'S3.5b'],
  skills: ['S3.6'],
  diploma: ['S4.1'],
  school: ['S4.2'],
  status: ['S4.3'],
  languages: ['S5.1'],
  levels: ['S5.2'],
  certs: ['S5.3'],
  intro_job: ['S6.1'],
  intro_example: ['S6.2'],
} as const;
export type Question = keyof typeof QUESTIONS;

const ASKS: Record<Section['part'], readonly Question[]> = {
  contact: ['name', 'city', 'phone', 'email', 'links'],
  profile: ['intro_job', 'intro_example'],
  job: ['title', 'where', 'tasks', 'details', 'kind'],
  skills: ['skills', 'tools', 'topics'],
  school: ['diploma', 'school', 'status'],
  languages: ['languages', 'levels'],
  certs: ['certs'],
};

/** The questions behind a section, each with where it is asked. Only those this person has. */
export function questionsOf(state: CvState, section: Section): Array<{ id: Question; at: Cursor }> {
  const list = timeline(state).filter((e) => !('id' in section) || e.itemId === section.id);
  return ASKS[section.part].flatMap((id) => {
    if (id === 'links' && linksJob(state) === -1) return [];
    for (const step of QUESTIONS[id]) {
      const entry = list.find((e) => e.def.id === step);
      if (entry) return [{ id, at: toCursor(entry) }];
    }
    return [];
  });
}

type Fix = NonNullable<CvState['progress']['fix']>;

/** Opens a question from the full CV. Leaving it comes back to that part of the CV. */
export function changeFromCv(draft: CvState, at: Cursor, cv: string, scope?: Fix['scope']): void {
  const p = draft.progress;
  p.fix = { from: p.fix?.from ?? p.cursor, more: false, scope, cv };
  p.cursor = at;
}

const SCOPE = { contact: 'contact', skills: 'skills', languages: 'languages', profile: 'profile', certs: undefined, job: 'item', school: 'item' } as const satisfies Record<Section['part'], Fix['scope']>;

/** Clears a section, then asks it from its first question. */
export function startOver(draft: CvState, section: Section, cv: string): void {
  const scope = SCOPE[section.part];
  const itemId = 'id' in section ? section.id : undefined;
  const mine = timeline(draft).filter((e) => (scope ? inScope(e, scope, itemId) : e.def.kind === 'certificates')).map((e) => e.key);
  draft.progress.completed = draft.progress.completed.filter((key) => !mine.includes(key) && !(itemId && key.endsWith(`#${itemId}`)));
  switch (section.part) {
    case 'contact':
      // The links are asked with a job, so they stay: each one is changed by its own button.
      Object.assign(draft.contact, { name: '', city: '', phone: '', email: '' });
      break;
    case 'profile':
      draft.profile = { fields: [] };
      break;
    case 'skills':
      Object.assign(draft, { toolPicks: [], tools: [], ownTools: [], knowledge: [], best: [], skills: [], scenarioAnswers: [], canDo: [], canDoDepth: {}, countOn: [], countOnProof: {} });
      break;
    case 'languages':
      draft.languages = [];
      break;
    case 'certs':
      draft.certificates = [];
      draft.noCertificates = false;
      break;
    case 'job':
      draft.experiences = draft.experiences.map((e) => (e.id === itemId ? blankExperience(e.id) : e));
      break;
    case 'school':
      draft.education = draft.education.map((e) => (e.id === itemId ? blankEducation(e.id) : e));
  }
  const first = timeline(draft).find((e) => (scope ? inScope(e, scope, itemId) : e.def.kind === 'certificates'));
  if (first) changeFromCv(draft, toCursor(first), cv, scope);
}

/** One more experience or school, asked from its first question. */
export function addFromCv(draft: CvState, what: 'job' | 'school', cv: string): void {
  const stage = what === 'job' ? 2 : 4;
  const items = what === 'job' ? draft.experiences : draft.education;
  // They are about to answer that very question: nothing to come back to.
  const here = current(draft);
  if (!items.length && here.def.stage === stage && (here.itemId ?? NEW_ITEM) === NEW_ITEM) return;
  const item = what === 'job' ? blankExperience() : blankEducation();
  (items as Array<typeof item>).push(item);
  changeFromCv(draft, { stepId: what === 'job' ? 'S2.1' : 'S4.1', itemId: item.id }, cv, 'item');
}

/** Takes an experience or a school off the CV, with its answers. */
export function removeItem(draft: CvState, id: string): void {
  const p = draft.progress;
  draft.experiences = draft.experiences.filter((e) => e.id !== id);
  draft.education = draft.education.filter((e) => e.id !== id);
  p.completed = p.completed.filter((key) => !key.endsWith(`#${id}`));
  if (draft.profile.example?.startsWith(`${id}:`)) draft.profile.example = undefined;
  // Nobody is sent back to a question about something that is gone.
  const list = timeline(draft);
  const still = (cursor: Cursor): Cursor => {
    if (cursor.itemId !== id) return cursor;
    // The same question about another one, or the first question of that section.
    const entry = list.find((e) => e.def.id === cursor.stepId) ?? list.find((e) => e.def.stage === stepById[cursor.stepId]?.stage);
    return entry ? toCursor(entry) : { stepId: cursor.stepId };
  };
  if (p.fix) p.fix.from = still(p.fix.from);
  if (p.returnTo) p.returnTo = still(p.returnTo);
  if (p.fix && p.cursor.itemId === id) {
    p.cursor = p.fix.from;
    p.fix = undefined;
  } else p.cursor = still(p.cursor);
}
