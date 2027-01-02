import type { DeckId } from '@/content/types';
import type { Experience } from '@/store/schema';

// The answers to S2.2 (PRD R-95). Each place takes its task cards from a deck, and has its own words in the intro
// (bible 14): a warehouse borrows no "customer service in shops". A place whose deck is `universal` starts with
// everyday cards, then the role brings its own.

export const WORLD_DECKS = {
  stores: 'shops',
  food: 'shops',
  shops: 'shops', // split in two (R-130): only on CVs saved before
  hotels: 'shops',
  office: 'office',
  tech: 'digital',
  digital: 'digital',
  teaching: 'school',
  childcare: 'caring',
  health: 'caring',
  warehouse: 'universal',
  driving: 'universal',
  trades: 'universal',
  cleaning: 'universal',
  nature: 'universal',
  animals: 'caring',
  beauty: 'shops',
  security: 'universal',
  events: 'school',
  other: 'universal',
} as const satisfies Record<string, DeckId>;

export type WorldId = keyof typeof WORLD_DECKS;

const ALL = (Object.keys(WORLD_DECKS) as WorldId[]).filter((id) => id !== 'shops');
export const isWorld = (id: string): id is WorldId => id in WORLD_DECKS;

const VOLUNTEER: WorldId[] = ['events', 'teaching', 'childcare', 'health', 'animals', 'nature', 'stores', 'food', 'office', 'tech', 'digital', 'trades', 'other'];
const PROJECT: WorldId[] = ['tech', 'digital', 'trades', 'nature', 'events', 'other'];

/** The message with a place's name. Volunteers look for "community", not for movies. */
export const worldName = (id: WorldId, volunteer = false) => (volunteer && id === 'events' ? 'journey.world_events_volunteer' : (`journey.world_${id}` as const));

/** The places to show for the answer to S2.1: the likely ones only, plus any already picked. */
export function worldsToShow(exp?: Pick<Experience, 'choice' | 'kind' | 'worlds'>): WorldId[] {
  const likely = exp?.choice === 'project' ? PROJECT : exp?.kind === 'volunteer' ? VOLUNTEER : ALL;
  return [...likely, ...pickedWorlds(exp).filter((id) => !likely.includes(id))];
}

/** Older CVs can hold places that are no longer offered ("School, clubs and first jobs"). */
export const pickedWorlds = (exp?: Partial<Pick<Experience, 'worlds'>>): WorldId[] => (exp?.worlds ?? []).filter(isWorld);

export const decksOf = (ids: readonly WorldId[]): DeckId[] => {
  const decks: DeckId[] = [...new Set(ids.map((id) => WORLD_DECKS[id]))];
  return decks.length ? decks : ['universal'];
};
