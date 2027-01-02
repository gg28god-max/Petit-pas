import { cards as allCards, decks as allDecks, rows as allRows } from '@/content/generated/decks';
import { pickEn, pickFr } from '@/content/pick';
import { catalogRoleById, roleCatalog, UNIVERSAL_STARTERS, type CatalogRole } from '@/content/roles';
import { kits } from '@/content/generated/kits';
import type { DeckId, Fr, Lang, Market, Role, Specialty, T } from '@/content/types';
import type { Experience } from '@/store/schema';

/** Anything with a job title in both languages: a role, or a specialty of one. */
type Titled = Pick<Role, 'en' | 'fr'>;

export type RoleMatch = {
  role: CatalogRole;
  score: number;
  /** True when the match came from everyday words/aliases rather than the exact title. */
  viaAlias: boolean;
};

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'at', 'in', 'of', 'for', 'to', 'and', 'or', 'my', 'i', 'was', 'did', 'work', 'worked',
  'le', 'la', 'les', 'un', 'une', 'des', 'du', 'de', 'd', 'au', 'aux', 'en', 'et', 'ou', 'a', 'mon', 'ma', 'mes', 'je',
]);

/** Lowercase, strip accents and punctuation for forgiving bilingual search. */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’\-/_.,:;!?()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokensOf(text: string): string[] {
  const raw = normalizeText(text).split(' ').filter(Boolean);
  const filtered = raw.filter((w) => w.length > 1 && !STOP_WORDS.has(w));
  return filtered.length ? filtered : raw;
}

/** Fast bounded Levenshtein distance (returns > 1 early when strings differ by more than 1 edit). */
export function withinOneEdit(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      edits++;
      if (edits > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  if (i < a.length || j < b.length) edits++;
  return edits <= 1;
}

function frForms(value: Fr): string[] {
  return typeof value === 'string' ? [value] : [value.CA, value.FR];
}

function canonicalStrings(role: Titled): string[] {
  return [
    role.en,
    ...frForms(role.fr.f),
    ...frForms(role.fr.m),
  ].map(normalizeText);
}

function aliasStrings(role: CatalogRole): string[] {
  return [
    ...role.aliases.en,
    ...role.aliases.fr,
    role.gloss.en,
    ...frForms(role.gloss.fr),
  ].map(normalizeText);
}

function scorePhrase(q: string, qTokens: string[], target: string, base: number): number {
  if (!target) return 0;
  if (target === q) return base + 40;
  if (target.startsWith(q)) return base + 26;
  if (target.includes(` ${q}`)) return base + 18;
  if (q.length >= 3 && target.includes(q)) return base + 10;

  const tTokens = tokensOf(target);
  if (qTokens.length === 0 || tTokens.length === 0) return 0;

  let hits = 0;
  for (const qt of qTokens) {
    const exact = tTokens.some((tt) => tt === qt);
    const prefix = !exact && qt.length >= 3 && tTokens.some((tt) => tt.startsWith(qt));
    const fuzzy = !exact && !prefix && qt.length >= 5 && tTokens.some((tt) => tt.length >= 4 && tt[0] === qt[0] && withinOneEdit(qt, tt));
    if (exact) hits += 1;
    else if (prefix) hits += 0.8;
    else if (fuzzy) hits += 0.65;
  }
  if (hits === 0) return 0;
  const ratio = hits / qTokens.length;
  // Require at least half the meaningful query tokens to match (or 1 strong hit for short queries).
  if (qTokens.length >= 2 && ratio < 0.5) return 0;
  // Prefer titles whose full length is closest to the query (e.g. "Receptionist" over "Medical receptionist").
  const coverage = hits / Math.max(qTokens.length, tTokens.length);
  return Math.round(base * 0.65 * ratio + 6 * coverage);
}

const bestScore = (q: string, qTokens: string[], targets: string[], base: number) => Math.max(0, ...targets.map((x) => scorePhrase(q, qTokens, x, base)));

/** Return the catalog role if the query is an exact normalized match to any canonical EN or FR title. */
export function findExactRole(query: string): CatalogRole | undefined {
  const q = normalizeText(query);
  if (!q) return undefined;
  return roleCatalog.find((role) => canonicalStrings(role).includes(q));
}

/**
 * Search the bilingual role catalog using everyday words, typos, accents, and both EN & FR terms.
 * Returns at most `limit` (default 5) ranked matches so the list stays calm (W3C COGA).
 */
export function searchRoles(
  query: string,
  options: { decks?: DeckId[]; kind?: Experience['kind']; limit?: number } = {},
): RoleMatch[] {
  const q = normalizeText(query);
  if (q.length < 2) return [];
  const qTokens = tokensOf(query);
  const decks = options.decks ?? [];
  const limit = options.limit ?? 5;

  const results: RoleMatch[] = [];
  for (const role of roleCatalog) {
    const bestCanonical = bestScore(q, qTokens, canonicalStrings(role), 60);
    const bestAlias = bestScore(q, qTokens, aliasStrings(role), 46);
    const baseScore = Math.max(bestCanonical, bestAlias);
    if (baseScore < 18) continue;

    let bonus = 0;
    if (decks.some((d) => role.decks.includes(d))) bonus += 7;
    if (options.kind && role.kindHint === options.kind) bonus += 4;

    results.push({
      role,
      score: baseScore + bonus,
      viaAlias: bestAlias > bestCanonical,
    });
  }

  return results
    .sort((a, b) => b.score - a.score || a.role.en.localeCompare(b.role.en))
    .slice(0, limit);
}

/** The job whose questions fit best (R-114): a role, or a specialty of one (R-115). */
export type ClosestJob = { roleId: string; focus?: string };
export type JobMatch = ClosestJob & Titled & { gloss: T };

const specialties: Specialty[] = kits.flatMap((k) => k.specialties);
export const jobOf = (x: CatalogRole | Specialty): JobMatch =>
  'role' in x ? { roleId: x.role, focus: x.id, en: x.en, fr: x.fr, gloss: x.gloss } : { roleId: x.id, en: x.en, fr: x.fr, gloss: x.gloss };
export const sameJob = (a: ClosestJob | undefined, b: ClosestJob | undefined): boolean => a?.roleId === b?.roleId && a?.focus === b?.focus;

/** The title and meaning of a saved job. */
export function jobByIds({ roleId, focus }: Partial<ClosestJob>): JobMatch | undefined {
  const found = specialties.find((x) => x.id === focus && x.role === roleId) ?? catalogRoleById(roleId);
  return found && jobOf(found);
}

/** Words every specialty shares: "engineer" alone must not bring "Android developer" to a DevOps engineer. */
const SHARED = new Set(['developer', 'engineer', 'dev', 'programmer', 'app', 'apps', 'applications', 'side', 'end', 'designer', 'design', 'developpeuse', 'developpeur', 'programmeuse', 'programmeur', 'ingenieure', 'ingenieur', 'web']);
const ownWords = new Map(specialties.map((x) => [x, [...canonicalStrings(x), ...x.also].flatMap(tokensOf).filter((w) => !SHARED.has(w))]));

/** `searchRoles`, with the specialties among the results. A plain role comes first when both fit as well. */
export function searchJobs(query: string, options: { decks?: DeckId[]; kind?: Experience['kind']; limit?: number } = {}): JobMatch[] {
  const q = normalizeText(query);
  const qTokens = tokensOf(query);
  const limit = options.limit ?? 5;
  const telling = qTokens.filter((w) => !SHARED.has(w));
  const roles = searchRoles(query, options).map((m) => ({ job: jobOf(m.role), score: m.score }));
  const special =
    q.length < 2
      ? []
      : specialties.flatMap((x) => {
          if (telling.length && !telling.some((w) => ownWords.get(x)!.some((own) => own.startsWith(w)))) return [];
          const score = Math.max(bestScore(q, qTokens, canonicalStrings(x), 60), bestScore(q, qTokens, x.also, 46));
          const near = catalogRoleById(x.role)?.decks.some((d) => options.decks?.includes(d));
          return score < 18 ? [] : [{ job: jobOf(x), score: score + (near ? 7 : 0) + (options.kind === 'paid' ? 4 : 0) - 1 }];
        });
  return [...roles, ...special].sort((a, b) => b.score - a.score).slice(0, limit).map((x) => x.job);
}

/** "Back-end", "back end" and "backend" are the same word. */
const squash = (text: string) => normalizeText(text).replaceAll(' ', '');

/** The job with exactly this title, in either language, and the form that was typed. */
export function findExactJob(text: string): { job: JobMatch; form?: 'f' | 'm' } | undefined {
  const q = squash(text);
  if (!q) return undefined;
  const found = findExactRole(text) ?? specialties.find((x) => canonicalStrings(x).map(squash).includes(q));
  if (!found) return undefined;
  const is = (form: 'f' | 'm') => frForms(found.fr[form]).map(squash).includes(q);
  return { job: jobOf(found), form: is('f') === is('m') ? undefined : is('f') ? 'f' : 'm' };
}

/** Words a job title ends with in English ("pastry chef") or starts with in French (« chef pâtissier »). Not "department" or "helped a customer". */
const TITLE_END = /(?:er|or|ist|ian|eer|ess|man|woman|assistant|accountant|attendant|consultant|agent|superintendent|chef|cook|nurse|guard|clerk|aide|host|coach|guide|lead|head|tech|intern|pilot|volunteer|representative|associate|specialist|professional|architect|apprentice)$/;
const TITLE_START = /^(?:.+(?:eur|euse|rice|ier|iere|ien|ienne|iste|logue)|agente?|aide|commis|preposee?|cheffe?|adjointe?|assistante?|consultante?|gerante?|chargee?|surveillante?|enseignante?|stagiaire|benevole|architecte|responsable|directrice|apprentie?)$/;
const DID_IT = /^(?:.+ed|drove|sold|made|took|ran|taught|did|was|were|built|wrote|cut|kept|led|gave|grew|fed|i|je|j)$/;

/** Words in "-ed" that describe a job, not something done: "Registered nurse", "Embedded engineer" (R-122). */
const ED_IN_TITLE = /^(?:embedded|registered|certified|licen[sc]ed|chartered|accredited|qualified|skilled|experienced|advanced|applied|distributed|automated|specialized|specialised|bed|med|seed|feed|shed)$/;

/** Is this a job title ("Pastry chef"), or a few words about what they did ("washed dishes")? */
export function looksLikeTitle(text: string): boolean {
  const words = normalizeText(text).split(' ');
  return (!DID_IT.test(words[0]!) || ED_IN_TITLE.test(words[0]!)) && (TITLE_END.test(words.at(-1)!) || TITLE_START.test(words[0]!));
}

/**
 * The closest job for a typed title, only when there is no doubt: the same title, a specialty named in it ("Senior Android
 * developer"), an everyday name of one job ("head chef"), or a longer version of a title we know ("night nurse", « infirmière de nuit »). Otherwise the person chooses (R-114).
 */
export function closestJob(text: string): JobMatch | undefined {
  const exact = findExactJob(text);
  if (exact) return exact.job;
  const q = normalizeText(text);
  const longest = <X>(found: { x: X; title: string }[]) => found.sort((a, b) => b.title.length - a.title.length)[0]?.x;
  const special = longest(
    specialties.flatMap((x) => [...canonicalStrings(x), ...x.also].filter((title) => ` ${q} `.includes(` ${title} `)).map((title) => ({ x, title }))),
  );
  if (special) return jobOf(special);
  // An everyday title we wrote for one job only: "head chef", "store clerk".
  const everyday = q.includes(' ') ? roleCatalog.filter((x) => [...x.aliases.en, ...x.aliases.fr].map(normalizeText).includes(q)) : [];
  if (everyday.length === 1) return jobOf(everyday[0]!);
  const role = longest(
    roleCatalog.flatMap((x) => {
      const [en, ...fr] = canonicalStrings(x) as [string, ...string[]];
      return [...(q.endsWith(` ${en}`) ? [en] : []), ...fr.filter((title) => q.startsWith(`${title} `))].map((title) => ({ x, title }));
    }),
  );
  return role && jobOf(role);
}

/**
 * What the CV says (R-114): the typed title, or the job's own? A real title is kept ("Pastry chef"). A description ("drove a van"),
 * a part of the job's title ("developer") or a one-word everyday name for it ("waiter") becomes the job's title. The person can switch.
 */
export function keepsTyped(text: string, job: ClosestJob | undefined): boolean {
  const q = normalizeText(text);
  if (!q) return false;
  const found = job && jobByIds(job);
  if (!found) return true;
  const titles = canonicalStrings(found);
  if (titles.map(squash).includes(squash(text))) return false;
  const everyday = !q.includes(' ') && (catalogRoleById(found.roleId)?.aliases ?? { en: [], fr: [] });
  return looksLikeTitle(text) && !titles.some((x) => ` ${x} `.includes(` ${q} `)) && !(everyday && [...everyday.en, ...everyday.fr].map(normalizeText).includes(q));
}

/** A search word of ours that is no job title: a store, a restaurant or a place ("Dollarama", "gas station"). The person picks the job first (R-130). */
export function namesAPlace(text: string): boolean {
  const q = normalizeText(text);
  return Boolean(q) && !looksLikeTitle(text) && roleCatalog.some((r) => [...r.aliases.en, ...r.aliases.fr].map(normalizeText).includes(q));
}

const cardMap = new Map(allCards.map((c) => [c.id, c]));

/**
 * Zero-AI reverse lookup: given the task cards a user sorted ("Did this" / "Did this a lot!"),
 * score and return the top matching roles from the catalog.
 */
export function suggestRolesFromCards(
  exp: Pick<Experience, 'cards' | 'decks' | 'kind'> | undefined,
  limit = 5,
): CatalogRole[] {
  if (!exp) return starterRolesFor([], undefined).slice(0, limit);

  const skillWeights = new Map<string, number>();
  const cardDecks = new Map<DeckId, number>();

  for (const answer of exp.cards) {
    if (answer.sort === 'not') continue;
    const w = answer.sort === 'lots' ? 2 : 1;
    const card = cardMap.get(answer.cardId);
    if (!card) continue;
    cardDecks.set(card.deck, (cardDecks.get(card.deck) ?? 0) + w);
    for (const s of card.skills) {
      // Hard skills carry stronger role signal than universal soft skills.
      const sw = s.startsWith('h.') ? w * 3 : w * 1;
      skillWeights.set(s, (skillWeights.get(s) ?? 0) + sw);
    }
    for (const [rowId, picks] of Object.entries(answer.picks ?? {})) {
      const row = allRows[rowId];
      if (!row) continue;
      for (const chipId of picks) {
        const chip = row.chips.find((c) => c.id === chipId);
        for (const s of chip?.skills ?? []) {
          const sw = s.startsWith('h.') ? w * 2 : w * 1;
          skillWeights.set(s, (skillWeights.get(s) ?? 0) + sw);
        }
      }
    }
  }

  // If no positive cards were sorted yet, fall back cleanly to the starter roles for their worlds.
  if (skillWeights.size === 0) {
    return starterRolesFor(exp.decks, exp.kind).slice(0, limit);
  }

  const chosenDecks: DeckId[] = exp.decks.filter((d) => d !== 'universal');
  const scored = roleCatalog.map((role) => {
    let score = 0;
    for (const s of role.skills) {
      score += skillWeights.get(s) ?? 0;
    }
    for (const d of role.decks) {
      if (chosenDecks.includes(d)) score += 3;
      if (d !== 'universal') score += Math.min(4, cardDecks.get(d) ?? 0);
    }
    if (exp.kind && role.kindHint === exp.kind) score += 2;
    else if (exp.kind === 'paid' && role.kindHint === 'other') score -= 2;
    return { role, score };
  });

  return scored
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.role.en.localeCompare(b.role.en))
    .slice(0, limit)
    .map((x) => x.role);
}

/** Starter chips for S2.3: deck roles when worlds were chosen, or kind-aware everyday starters for "I'm not sure". */
export function starterRolesFor(deckIds: DeckId[], kind?: Experience['kind']): CatalogRole[] {
  const realDecks = deckIds.filter((d) => d !== 'universal');
  if (realDecks.length > 0) {
    const out: CatalogRole[] = [];
    const seen = new Set<string>();
    for (const deckId of realDecks) {
      const deck = allDecks.find((d) => d.id === deckId);
      for (const r of deck?.roles ?? []) {
        if (seen.has(r.id)) continue;
        seen.add(r.id);
        const meta = catalogRoleById(r.id);
        out.push({
          ...(meta ?? { gloss: { en: r.en, fr: r.fr.f }, aliases: { en: [], fr: [] }, decks: [deckId], skills: [] }),
          ...r,
        });
      }
    }
    return out;
  }
  const ids = UNIVERSAL_STARTERS[kind ?? 'paid'];
  return ids.map((id) => catalogRoleById(id)).filter((r): r is CatalogRole => Boolean(r));
}

/** Display title of a role in a given language and market. */
export function roleLabel(role: Titled, lang: Lang, market: Market, form?: 'f' | 'm'): string {
  if (lang === 'en') return pickEn(role.en, market);
  if (form) return pickFr(role.fr[form], market);
  const f = pickFr(role.fr.f, market);
  const m = pickFr(role.fr.m, market);
  return f === m ? f : `${f} · ${m}`;
}
