import type { Lang } from '@/content/types';
import type { CvState } from '@/store/schema';

// The words people type themselves that go on the CV (R-39), for the spelling check (R-104).
// Never the name, the city or the contact details: those are theirs to spell.

export type Typed = { where: 'title' | 'place' | 'school' | 'program' | 'tool' | 'language'; id: string; lang: Lang; text: string };

export function typedText(state: CvState): Typed[] {
  const lang = state.settings.cvLocale;
  const all: Typed[] = [
    ...state.experiences.flatMap((e) => [
      ...(['en', 'fr'] as const).map((l) => ({ where: 'title' as const, id: e.id, lang: l, text: e.customTitle?.[l] ?? '' })),
      { where: 'place' as const, id: e.id, lang, text: e.place },
    ]),
    ...state.education.flatMap((e) => [
      { where: 'school' as const, id: e.id, lang, text: e.school },
      { where: 'program' as const, id: e.id, lang, text: e.program },
    ]),
    ...state.ownTools.map((o) => ({ where: 'tool' as const, id: o.id, lang, text: o.name })),
    ...state.languages.map((l) => ({ where: 'language' as const, id: l.code, lang, text: l.customName ?? '' })),
  ];
  return all.filter((t) => t.text.trim());
}

const isLetter = (c: string | undefined) => Boolean(c && /\p{L}/u.test(c));

/** The text with one whole word changed, everywhere it stands. */
export const swapWord = (text: string, word: string, better: string): string => {
  const clean = text.normalize('NFC');
  let out = '';
  for (let i = 0; i < clean.length; ) {
    const here = clean.startsWith(word, i) && !isLetter(clean[i - 1]) && !isLetter(clean[i + word.length]);
    out += here ? better : clean[i];
    i += here ? word.length : 1;
  }
  return out;
};

/** Changes one word where it was typed. */
export function correct(d: CvState, t: Typed, word: string, better: string): void {
  const fix = (text: string | undefined) => swapWord(text ?? '', word, better);
  const exp = d.experiences.find((e) => e.id === t.id);
  const edu = d.education.find((e) => e.id === t.id);
  if (t.where === 'title' && exp) exp.customTitle = { ...exp.customTitle, [t.lang]: fix(exp.customTitle?.[t.lang]) };
  if (t.where === 'place' && exp) exp.place = fix(exp.place);
  if (t.where === 'school' && edu) edu.school = fix(edu.school);
  if (t.where === 'program' && edu) edu.program = fix(edu.program);
  const tool = t.where === 'tool' && d.ownTools.find((o) => o.id === t.id);
  if (tool) tool.name = fix(tool.name);
  const language = t.where === 'language' && d.languages.find((l) => l.code === t.id);
  if (language) language.customName = fix(language.customName);
}
