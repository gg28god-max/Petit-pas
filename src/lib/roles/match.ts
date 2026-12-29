import { cards as allCards, decks as allDecks, rows as allRows } from '@/content/generated/decks';
import { pickEn, pickFr } from '@/content/pick';
import { catalogRoleById, roleCatalog, UNIVERSAL_STARTERS, type CatalogRole } from '@/content/roles';
import type { DeckId, Fr, Lang, Market } from '@/content/types';
import type { Experience } from '@/store/schema';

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

function canonicalStrings(role: CatalogRole): string[] {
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
    const fuzzy = !exact && !prefix && qt.length >= 5 && tTokens.some((tt) => tt.length >= 4 && withinOneEdit(qt, tt));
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
    let bestCanonical = 0;
    for (const c of canonicalStrings(role)) {
      bestCanonical = Math.max(bestCanonical, scorePhrase(q, qTokens, c, 60));
    }
    let bestAlias = 0;
    for (const a of aliasStrings(role)) {
      bestAlias = Math.max(bestAlias, scorePhrase(q, qTokens, a, 46));
    }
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
export function roleLabel(role: CatalogRole, lang: Lang, market: Market, form?: 'f' | 'm'): string {
  if (lang === 'en') return pickEn(role.en, market);
  if (form) return pickFr(role.fr[form], market);
  const f = pickFr(role.fr.f, market);
  const m = pickFr(role.fr.m, market);
  return f === m ? f : `${f} · ${m}`;
}
