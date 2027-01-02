import { orderedCards } from '@/lib/cards';
import { cards, decks, worldCards } from '@/content/generated/decks';
import { catalogRoleById } from '@/content/roles';
import type { DeckId, Scene } from '@/content/types';
import { alsoSpecialties, kitCanDoCardIds, kitForRole, outOfTrack, specialtyOf } from '@/lib/kits';
import { isSenior } from '@/lib/roles/senior';
import type { Experience } from '@/store/schema';
import { pickedWorlds, WORLD_DECKS } from './worlds';

// Rounds of cards (R-20, SDD 9.2): 6 cards first, then 8, most common first, never a card twice.
// A type of work picked at S2.2 may have its own first cards, before its deck (R-111).
// From round 2, universal cards are mixed in. The chosen role comes before the place: cards from its own worlds first, best fit first.
// A role with a kit (R-76) starts with the kit's own cards instead, those for the skills picked at S2.4c first (R-77).
// "I'm stuck" (R-27) moves a scene's cards to the front, before everything else.

export const FIRST_ROUND = 6;
export const LATER_ROUND = 8;
/** Tasks shown at a time in the list after the cards (R-116). */
export const MORE_TASKS = 5;

const deckCards = (id: DeckId) => decks.find((d) => d.id === id)?.cards ?? [];

const cardSkills = new Map(cards.map((c) => [c.id, c.skills]));

/** Cards of one type of work (bible 8.8) whose hands-on skill no deck covers: driving, packing, hand tools. */
const inDecks = new Set(decks.flatMap((d) => d.cards));
const deckSkills = new Set([...inDecks].flatMap((id) => cardSkills.get(id) ?? []));
const workOnly = cards.filter((c) => !inDecks.has(c.id) && Object.values(worldCards).some((ids) => ids?.includes(c.id)));

/** The ones a role needs, so a delivery driver gets "You delivered parcels" whatever place was picked (R-111). */
function roleOnly(roleId: string | undefined): string[] {
  const hands = new Set(catalogRoleById(roleId)?.skills.filter((s) => s.startsWith('h.') && !deckSkills.has(s)));
  return hands.size ? workOnly.filter((c) => c.skills.some((s) => hands.has(s))).map((c) => c.id) : [];
}

/** A hands-on skill ("h.") says much more about a role than a people skill ("s."). */
const HARD_WEIGHT = 3;
/** One shared people skill is too weak a link to move a card. */
const MIN_FIT = 2;

/**
 * Cards that fit the role first, best fit first. The others, and ties, keep their order. `place` holds the first cards of
 * the type of work, when it has its own: then any other card needs a hands-on skill in common, so a painter never starts
 * with "You counted the cash" (R-111).
 */
function roleFirst(ids: string[], roleId: string | undefined, place: readonly string[]): string[] {
  const skills = new Set(catalogRoleById(roleId)?.skills);
  if (skills.size === 0) return ids;
  const fit = (id: string) => {
    const score = (cardSkills.get(id) ?? []).reduce((n, s) => n + (skills.has(s) ? (s.startsWith('h.') ? HARD_WEIGHT : 1) : 0), 0);
    const near = !place.length || place.includes(id) || (cardSkills.get(id) ?? []).some((s) => s.startsWith('h.') && skills.has(s));
    return near && score >= MIN_FIT ? score : 0;
  };
  return [...ids].sort((a, b) => fit(b) - fit(a));
}

type QueueInput = Pick<Experience, 'decks' | 'stuck' | 'roleId' | 'worlds'> & {
  focus?: string;
  alsoFocus?: string[];
  customTitle?: Experience['customTitle'];
  /** Cards that go with the "I can…" sentences picked at S2.4c (R-77). */
  canDo?: readonly string[];
  /** Optional S2.4c autonomy depth: owned -> solo -> unset -> tried. */
  canDoDepth?: Record<string, 'tried' | 'solo' | 'owned'>;
};

/**
 * The worlds to take cards from, in groups: the role's own worlds first, then the other places the person chose.
 * A designer in an office gets design cards before office cards. Without a role from the list: the places chosen.
 */
function worldGroups(exp: Pick<Experience, 'decks' | 'roleId'>): [own: DeckId[], others: DeckId[]] {
  const chosen: DeckId[] = exp.decks.length ? exp.decks : ['universal'];
  const role = catalogRoleById(exp.roleId)?.decks ?? [];
  if (role.length === 0) return [chosen, []];
  const both = chosen.filter((d) => role.includes(d));
  const own = both.length ? both : role;
  return [own, chosen.filter((d) => !own.includes(d))];
}

/** The same worlds as one list, for the hint and the "I'm stuck" scenes at S2.5. */
export const worldsFor = (exp: Pick<Experience, 'decks' | 'roleId'>): DeckId[] => worldGroups(exp).flat();

/** Two lists take turns, so both show up early. */
function takeTurns(lists: string[][]): string[] {
  const out: string[] = [];
  for (let i = 0; i < Math.max(0, ...lists.map((l) => l.length)); i++) for (const l of lists) if (l[i]) out.push(l[i]!);
  return out;
}

const DEPTH_RANK: Record<'owned' | 'solo' | 'tried', number> = { owned: 0, solo: 1, tried: 3 };

/** What a senior title is judged on, asked first for one: research, workshops, design systems and critique (R-120); system design, ownership, incidents and speed (R-121); territory, key accounts, forecasts and coaching (R-124). */
const SENIOR_CARDS = ['UX12', 'UX14', 'UX13', 'UX15', 'DV11', 'DV15', 'DV12', 'DV13', 'SA9', 'SA10', 'SA12', 'SA11'];

/** The kit's first round: S2.4c picks (owned -> solo -> unset -> tried), then primary & secondary specialty cards, then the kit's other first cards. */
function kitFirst(exp: Pick<QueueInput, 'roleId' | 'focus' | 'alsoFocus' | 'canDo' | 'canDoDepth' | 'customTitle'>): string[] {
  const kit = kitForRole(exp.roleId);
  if (!kit) return [];
  const allowed = kitCanDoCardIds({ roleId: exp.roleId, alsoFocus: exp.alsoFocus ?? [] });
  const depthRank = (id: string) => {
    const d = exp.canDoDepth?.[id];
    return d ? DEPTH_RANK[d] : 2;
  };
  const picked = allowed
    .filter((id) => exp.canDo?.includes(id))
    .sort((a, b) => depthRank(a) - depthRank(b));
  const spec = specialtyOf(exp)?.cards ?? [];
  const also = alsoSpecialties({ roleId: exp.roleId, focus: exp.focus, alsoFocus: exp.alsoFocus ?? [] }).flatMap((x) => x.cards ?? []);
  const senior = isSenior(exp) ? SENIOR_CARDS.filter((id) => kit.more.includes(id)) : [];
  return [...new Set([...picked, ...senior, ...spec, ...also, ...kit.cards])];
}

/** Everyday tasks that don't belong in an office job on a computer: stock, and keys or cash. */
const NOT_AT_A_DESK = new Set(['U04', 'U08']);
const DESK_KITS = new Set(['ux', 'dev', 'qa', 'data', 'pm', 'sales']);

/** All cards for an experience in the order they will be shown. */
export function fullQueue(exp: QueueInput): string[] {
  const [own, others] = worldGroups(exp);
  const first = pickedWorlds(exp).flatMap((id) => (worldCards[id] ? [worldCards[id]] : []));
  // With a second place that has no list of its own ("Warehouses" and "Shops"), its deck takes turns from the start.
  const beside = first.length === 1 ? pickedWorlds(exp).filter((id) => !worldCards[id]).map((id) => deckCards(WORLD_DECKS[id])) : [];
  const main = [...new Set([...takeTurns(first.length ? [...first, ...beside] : []), ...takeTurns(own.map(deckCards)), ...takeTurns(others.map(deckCards))])];
  const universal = own.includes('universal') || others.includes('universal') ? [] : deckCards('universal');
  // After the first round, one universal card after every 4 cards of the world.
  const mixed = main.slice(0, FIRST_ROUND);
  let u = 0;
  main.slice(FIRST_ROUND).forEach((id, i) => {
    mixed.push(id);
    if (i % 4 === 3 && universal[u]) mixed.push(universal[u++]!);
  });
  mixed.push(...universal.slice(u));
  const kit = kitForRole(exp.roleId);
  const usual = roleFirst([...new Set([...mixed, ...roleOnly(exp.roleId)])], exp.roleId, first.flat());
  if (!kit) return [...new Set([...exp.stuck, ...usual])];
  const fits = (id: string) => exp.canDo?.includes(id) || !(outOfTrack({ ...exp, alsoFocus: exp.alsoFocus ?? [] }, id) || (DESK_KITS.has(kit.id) && NOT_AT_A_DESK.has(id)));
  return [...new Set([...exp.stuck, ...[...kitFirst(exp), ...kit.more, ...afterKit(usual, exp.roleId)].filter(fits)])];
}

/** After a kit: cards sharing a hands-on skill with the role, then everyday cards, then the rest of the place's cards. */
function afterKit(ids: string[], roleId: string | undefined): string[] {
  const hands = new Set(catalogRoleById(roleId)?.skills.filter((s) => s.startsWith('h.')));
  const everyday = new Set(deckCards('universal'));
  const rank = (id: string) => (everyday.has(id) ? 1 : (cardSkills.get(id) ?? []).some((s) => hands.has(s)) ? 0 : 2);
  return [...ids].sort((a, b) => rank(a) - rank(b));
}

type RoundInput = QueueInput & { cards: ReadonlyArray<{ cardId: string }> };

/** The scenes of the person's worlds, with only the cards not sorted yet. A scene with none left is not offered (R-27, R-106). At most 4. */
export function scenesLeft(exp: Pick<RoundInput, 'decks' | 'roleId' | 'cards'>): Scene[] {
  const sorted = new Set(exp.cards.map((c) => c.cardId));
  return worldsFor(exp)
    .flatMap((id) => decks.find((d) => d.id === id)?.scenes ?? [])
    .map((scene) => ({ ...scene, cards: scene.cards.filter((id) => !sorted.has(id)) }))
    .filter((scene) => scene.cards.length > 0)
    .slice(0, 4);
}

export function remaining(exp: RoundInput): string[] {
  const sorted = new Set(exp.cards.map((c) => c.cardId));
  return fullQueue(exp).filter((id) => !sorted.has(id));
}

/** The cards of a new round. */
export function nextRound(exp: RoundInput & { rounds: number }): string[] {
  return remaining(exp).slice(0, exp.rounds <= 1 ? kitFirst({ ...exp, customTitle: undefined }).length || FIRST_ROUND : LATER_ROUND);
}

/** Tasks said yes to outside the first cards: the ones ticked in the list after them (R-116). */
export function addedTasks(exp: QueueInput & Pick<Experience, 'cards'>): string[] {
  const first = nextRound({ ...exp, cards: [], stuck: [], rounds: 1 });
  return exp.cards.filter((c) => c.sort !== 'not' && !c.hidden && !first.includes(c.cardId)).map((c) => c.cardId);
}

/** Cards that will be levelled up (R-22, R-23): "a lot" first, at most 4, only cards with rows. */
export function levelUpCards(exp: Experience, hasRows: (cardId: string) => boolean): string[] {
  return orderedCards(exp)
    .filter((c) => !c.hidden && hasRows(c.cardId))
    .slice(0, 4)
    .map((c) => c.cardId);
}

export const MAX_CHIPS = 3;
