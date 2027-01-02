import { pick } from '@/content/pick';
import { chosenSkills, skillOf } from '@/lib/skills/infer';
import type { CvState } from '@/store/schema';
import type { PartId } from './parts';
import type { CvView } from './view';

// The words that are on the CV right now, piece by piece (R-109). An answer that adds or changes none of them only
// guides the next questions, and the app never shows it as if it were on the CV.

export type CvWord = {
  part: PartId;
  key: string;
  text: string;
  /** Names that read well side by side: skills, languages, certificates. */
  list?: boolean;
};

export function cvWords(state: CvState, view: CvView): CvWord[] {
  const { name, city, phone, email } = state.contact;
  const words: CvWord[] = Object.entries({ name, city, phone, email }).map(([key, text]) => ({ part: 'contact', key, text: text.trim() }));
  for (const link of view.links) words.push({ part: 'contact', key: link.id, text: link.text });
  for (const s of view.sections) {
    if (s.id === 'skills') {
      for (const id of chosenSkills(state)) {
        const skill = skillOf(state, id);
        if (skill) words.push({ part: 'skills', key: id, text: pick(skill.name, view.lang, state.settings.market), list: true });
      }
      continue;
    }
    for (const l of s.lines) words.push({ part: s.id, key: l.key, text: l.text, list: s.id !== 'profile' });
    for (const e of s.entries) {
      words.push({ part: s.id, key: `${e.key}:title`, text: e.title }, { part: s.id, key: `${e.key}:about`, text: e.subtitle });
      for (const b of e.bullets) words.push({ part: s.id, key: b.key, text: b.text });
    }
  }
  return words.filter((w) => w.text);
}

/** What just landed on the CV: the first new or changed words, with the names beside them in a list. Undefined when nothing new is written. */
export function landed(before: readonly CvWord[], after: readonly CvWord[]): (Pick<CvWord, 'part' | 'text'> & { keys: string[] }) | undefined {
  const id = (w: CvWord) => `${w.part} ${w.key} ${w.text}`;
  const had = new Set(before.map(id));
  const fresh = after.filter((w) => !had.has(id(w)));
  // The intro is written again from the answers (R-123): the news is the answer itself.
  const first = fresh.find((w) => w.part !== 'profile') ?? fresh[0];
  if (!first) return undefined;
  return { part: first.part, keys: fresh.map((w) => w.key), text: first.list ? fresh.filter((w) => w.part === first.part).map((w) => w.text).join(', ') : first.text };
}

/** One short line for each part that has something in it, for the folded CV: the name, the job titles, the skills. */
export function partSummary(words: readonly CvWord[], part: PartId): string | undefined {
  const mine = words.filter((w) => w.part === part);
  const titles = mine.filter((w) => w.key.endsWith(':title'));
  const names = titles.length ? titles : mine.filter((w) => w.list);
  return names.length ? names.map((w) => w.text).join(', ') : mine[0]?.text;
}
