import { skills as allSkills } from '@/content/generated/skills';
import { pickEn } from '@/content/pick';
import type { Lang, Skill } from '@/content/types';
import { normalizeText, withinOneEdit } from '@/lib/roles/match';
import type { CvState } from '@/store/schema';

// The search box on the tools screens (R-77): every tool and topic, by name in either language or by what people type.

type OwnTools = CvState['ownTools'];

export const OWN_MAX = 40;

/** "Node.js", "node js" and "NodeJS" are the same word here. "C", "C#" and "C++" are not. */
const squash = (text: string) => normalizeText(text).replace(/ /g, '');

const namesOf = (s: Skill, lang: Lang): string[] => [...(lang === 'en' ? [s.name.en, pickEn(s.name.en, 'US')] : typeof s.name.fr === 'string' ? [s.name.fr] : Object.values(s.name.fr)), ...(s.also ?? [])];

const indexOf = (lang: Lang) =>
  allSkills
    .filter((s) => !s.id.startsWith('s.')) // people skills have their own screen
    .map((s) => ({ id: s.id, names: [...new Set(namesOf(s, lang).map(squash))], words: [...new Set(namesOf(s, lang).flatMap((n) => normalizeText(n).split(' ')))] }));
const index: Record<Lang, ReturnType<typeof indexOf>> = { en: indexOf('en'), fr: indexOf('fr') };

/** One wrong, missing or extra letter, or two swapped ("javascirpt"). */
function oneSlip(a: string, b: string): boolean {
  if (withinOneEdit(a, b)) return true;
  if (a.length !== b.length) return false;
  const i = [...a].findIndex((ch, k) => ch !== b[k]);
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
}

function score(names: string[], words: string[], q: string): number {
  if (names.includes(q)) return 5;
  if (q.length === 1) return 0; // "R" and "C" are languages: one letter only finds those
  if (names.some((n) => n.startsWith(q))) return 4;
  if (words.some((w) => w.startsWith(q))) return 3;
  if (q.length >= 3 && names.some((n) => n.includes(q))) return 2;
  // One slip of the finger, on words long enough for it to be clear.
  return q.length >= 5 && [...names, ...words].some((n) => n.length >= 5 && oneSlip(n, q)) ? 1 : 0;
}

type Options = { lang?: Lang; near?: readonly string[]; own?: OwnTools; limit?: number };
type Result = { ids: string[]; exact: boolean };

/**
 * Best matches first; between equals, the ones that go with the person's role, then the shorter name.
 * `exact`: we already have this tool. The other language is only tried when the app's language finds nothing sure,
 * so "doc" in English never brings up "gestion documentaire".
 */
export function searchSkills(text: string, options: Options = {}): Result {
  const lang = options.lang ?? 'en';
  const here = searchIn(text, lang, options);
  if (here.exact) return here;
  const other = searchIn(text, lang === 'en' ? 'fr' : 'en', options);
  return other.exact || here.ids.length === 0 ? other : here;
}

function searchIn(text: string, lang: Lang, { near = [], own = [], limit = 6 }: Options): Result {
  const q = squash(text);
  if (!q) return { ids: [], exact: false };
  const typed = own.map((o) => ({ id: o.id, names: [squash(o.name)], words: normalizeText(o.name).split(' ') }));
  const found = [...typed, ...index[lang]]
    .map((s) => ({ id: s.id, score: score(s.names, s.words, q), near: near.includes(s.id), length: s.names[0]!.length }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || Number(b.near) - Number(a.near) || a.length - b.length);
  return { ids: found.slice(0, limit).map((s) => s.id), exact: found[0]?.score === 5 };
}

/** What the person typed, ready to keep: no line breaks or double spaces, and short enough for a CV line. */
export const cleanOwn = (text: string): string => text.replace(/[\s\u0000-\u001f]+/g, ' ').trim().slice(0, OWN_MAX).trim();

/** h.own-a, h.own-b … h.own-z, h.own-aa: letters only, like every skill ID. Never one already in use. */
export function nextOwnId(used: readonly string[]): string {
  for (let n = 0; ; n++) {
    let letters = '';
    for (let x = n; x >= 0; x = Math.floor(x / 26) - 1) letters = String.fromCharCode(97 + (x % 26)) + letters;
    const id = `h.own-${letters}`;
    if (!used.includes(id)) return id;
  }
}
