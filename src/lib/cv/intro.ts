import { introDurations, introFields, introGoals, introPatterns, introStudents } from '@/content/generated/lists';
import { kits } from '@/content/generated/kits';
import { pick } from '@/content/pick';
import type { IntroFieldId, Lang, Market } from '@/content/types';
import { cardFor } from '@/lib/cards';
import { visibleCards } from '@/lib/journey/engine';
import { RESULT_ROW, splitPick } from '@/lib/pattern/amount';
import { fillValues, frCityAfterA } from '@/lib/pattern/fill-values';
import { joinList } from '@/lib/pattern/join-list';
import { chosenSkills, skillOf } from '@/lib/skills/infer';
import { frTypography } from '@/lib/typography';
import type { CvState, Experience } from '@/store/schema';
import { rowsForState } from './dynamic-rows';
import { experiencesIn, introField, introFieldOptions } from './intro-fields';
import { cardLine } from './line';
import { ownWords } from './own-words';
import { dateKey, roleTitle } from './role-title';

// The intro (bible section 14, R-123): who the person is, one example, their skills, and sometimes what they look for.

export const INTRO_SKILLS_MAX = 3;
/** Details that make the example smaller: "on occasion", "fewer than 5 people". They stay in the line below it on the CV. */
const isWeak = (row: string, chip: string) => chip === 'occasional' || (row.endsWith('.size') && (chip === 'few' || chip === 'small'));
/** How many lines S6.2 offers. */
const EXAMPLES_MAX = 4;

/** Places that say nothing about the job. */
const VAGUE: readonly IntroFieldId[] = ['universal', 'other'];
const isKitField = (id: IntroFieldId) => kits.some((k) => k.id === id || k.specialties.some((s) => s.id === id));
const studying = (s: CvState) => s.education.find((e) => e.status === 'studying');
/** "Cash handling" inside a sentence: "cash handling". Names such as Figma, and "UX writing", stay. */
const lower = (text: string, lang: Lang) => (/^.[’']?\p{Lu}/u.test(text) ? text : text.charAt(0).toLocaleLowerCase(lang) + text.slice(1));
const upper = (text: string, lang: Lang) => text.charAt(0).toLocaleUpperCase(lang) + text.slice(1);

/** The jobs the intro is about: paid ones first, then the latest. */
function jobs(state: CvState): Experience[] {
  const field = introField(state);
  if (!field) return [];
  return experiencesIn(state, field).sort((a, b) => Number(b.kind === 'paid') - Number(a.kind === 'paid') || dateKey(b) - dateKey(a));
}

/** Who the person is. */
export function introWho(state: CvState, lang: Lang, market: Market): string {
  const field = introField(state);
  const f = field && introFields[field];
  if (!field || !f) return '';
  const years = state.profile.duration === 'lt1' ? undefined : introDurations.find((d) => d.id === state.profile.duration);
  const duration = years && pick(years.text, lang, market);
  const words = { field: pick(f.field, lang, market), where: pick(f.where, lang, market) };
  const write = (pattern: keyof typeof introPatterns, values: Record<string, string | undefined>) => upper(fillValues(pick(introPatterns[pattern], lang, market), values), lang);

  const job = jobs(state)[0];
  const study = studying(state);
  const student = study && introStudents[study.levelId];
  if (student && job?.kind !== 'paid') return write('student', { ...words, student: pick(student, lang, market) });

  const named = job && roleTitle(job, lang, market);
  if (!named?.title || named.otherLang) return write('field', { ...words, duration: duration && upper(duration, lang) });
  const title = named.title.replace(/\.$/, '');
  const kit = isKitField(field);
  const vague = VAGUE.includes(field);
  if (duration) return write('titleYears', { title, duration: lower(duration, lang), where: kit || vague ? '' : words.where });
  if (vague) return write('title', { title });
  if (!kit) return write('titlePlace', { title, where: words.where });
  // "UX designer for websites and apps", but not "Data analyst with spreadsheets and charts".
  return /^for /.test(pick(f.where, 'en', market)) ? write('titleFor', { title, where: words.where }) : write('title', { title });
}

/** The choices at S6.1 that change the sentence. "Product design" and "UX and UI design" of one job write the same title. */
export function introFieldChoices(state: CvState, lang: Lang, market: Market): IntroFieldId[] {
  const seen = new Set<string>();
  const first = introField(state);
  return introFieldOptions(state)
    .sort((a, b) => Number(b === first) - Number(a === first))
    .filter((id) => {
      const text = introWho({ ...state, profile: { fields: [id], duration: 'y1to2' } }, lang, market);
      return !seen.has(text) && Boolean(seen.add(text));
    });
}

export type IntroExample = { id: string; text: string };

/** The lines the intro can use, the strongest first: with a number, with a result, then done a lot. Shorter than on the CV: one detail for each question. */
export function introExamples(state: CvState, lang: Lang, market: Market): IntroExample[] {
  const about = jobs(state);
  const list = about.some((e) => visibleCards(e).length) ? about : state.experiences;
  const all = list.flatMap((exp) =>
    visibleCards(exp).flatMap((answer) => {
      const card = cardFor(exp, answer.cardId);
      if (!card) return [];
      const picks = Object.fromEntries(Object.entries(answer.picks).map(([row, ids]) => [row, ids.filter((id) => !isWeak(row, id)).slice(0, 1)]));
      const result = picks[RESULT_ROW]?.[0];
      const score = (result ? (splitPick(result).n !== undefined ? 8 : 4) : 0) + (answer.sort === 'lots' ? 2 : 0) + (Object.values(picks).some((ids) => ids.length) ? 1 : 0);
      // Always the past: it is an example of what the person did.
      return [{ id: `${exp.id}:${answer.cardId}`, text: ownWords(answer.own, lang)?.replace(/\.$/, '') ?? cardLine(card, { lang, market, picks, rows: rowsForState(undefined, answer.picks) }), score }];
    }),
  );
  return all
    .sort((a, b) => b.score - a.score)
    .slice(0, EXAMPLES_MAX)
    .map(({ id, text }) => ({ id, text }));
}

/** The example in the intro: the person's choice, while that line is still on the CV. */
export const introExample = (state: CvState, lang: Lang, market: Market): IntroExample | undefined => {
  const all = introExamples(state, lang, market);
  return all.find((x) => x.id === state.profile.example) ?? all[0];
};

/** The tools and topics on the CV that the intro can name. Not the ones marked "basics": "skilled in" would be too much. */
export function introSkillOptions(state: CvState): string[] {
  const basics = new Set(state.tools.filter((t) => t.ladder === 'help').map((t) => t.skillId));
  const options = chosenSkills(state).filter((id) => !id.startsWith('s.') && !basics.has(id) && skillOf(state, id));
  // A barista's intro names the cash first, not what they did as a volunteer somewhere else.
  const about = jobs(state);
  const shownBy = (list: Experience[]) => new Set<string>(list.flatMap((exp) => visibleCards(exp).flatMap((a) => cardFor(exp, a.cardId)?.skills ?? [])));
  const here = shownBy(about);
  const elsewhere = shownBy(state.experiences.filter((e) => !about.includes(e)));
  const far = (id: string) => Number(elsewhere.has(id) && !here.has(id));
  return options.sort((a, b) => far(a) - far(b));
}

export function introSkills(state: CvState): string[] {
  const options = introSkillOptions(state);
  const mine = state.profile.skills?.filter((id) => options.includes(id));
  // An empty choice is a choice. One whose skills all left the CV is not.
  return mine && (mine.length || !state.profile.skills?.length) ? mine : options.slice(0, INTRO_SKILLS_MAX);
}

/** What the person looks for helps a first CV. Later, it takes the place of something stronger. */
export const asksGoal = (state: CvState): boolean =>
  Boolean(studying(state)) || !state.experiences.some((e) => e.kind === 'paid') || !state.profile.duration || state.profile.duration === 'lt1';

/** The intro on the CV: the person's own words when they changed it (R-126). Empty when stage 6 has not been answered. */
export const introText = (state: CvState, lang: Lang, market: Market): string => ownWords(state.profile.own, lang) ?? introSuggestion(state, lang, market);

/** The intro built from the answers. */
export function introSuggestion(state: CvState, lang: Lang, market: Market): string {
  const who = introWho(state, lang, market);
  if (!who) return '';
  const sentences = [who];
  const write = (pattern: keyof typeof introPatterns, values: Record<string, string | undefined>) => fillValues(pick(introPatterns[pattern], lang, market), values);

  const example = introExample(state, lang, market)?.text;
  if (example) sentences.push(write('example', { example: lang === 'fr' ? lower(example, lang) : example }));

  const names = introSkills(state).map((id) => {
    const s = skillOf(state, id)!;
    const name = pick(s.name, lang, market);
    return s.proper ? name : lower(name, lang);
  });
  if (names.length) sentences.push(write('skills', { skills: joinList(names, lang) }));

  const goal = asksGoal(state) ? introGoals.find((g) => g.id === state.profile.goal) : undefined;
  if (goal) {
    const city = state.contact.city.split(',')[0]?.trim();
    let text = pick(introPatterns.goal, lang, market);
    if (lang === 'fr' && city) text = text.replace('[ à {city}]', ` ${frCityAfterA(city)}`);
    sentences.push(fillValues(text, { goal: pick(goal.text, lang, market), city }));
  }
  const text = sentences.join(' ');
  return lang === 'fr' ? frTypography(text, market) : text;
}
