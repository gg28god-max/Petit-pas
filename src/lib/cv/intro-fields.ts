import { kits } from '@/content/generated/kits';
import { introFields } from '@/content/generated/lists';
import type { IntroFieldId } from '@/content/types';
import { kitForRole, kitOf, specialtyOf } from '@/lib/kits';
import { isWorld, WORLD_DECKS } from '@/lib/journey/worlds';
import type { CvState, Experience } from '@/store/schema';

type Input = Pick<CvState, 'experiences' | 'profile'>;

/** The places picked at S2.2 in their own words (R-95). A place with no words of its own, or none picked: the deck. */
function placesOf(e: Experience): Array<{ id: IntroFieldId; deck: string }> {
  const own = (e.worlds ?? []).filter((id) => isWorld(id) && introFields[id]).map((id) => ({ id, deck: WORLD_DECKS[id as keyof typeof WORLD_DECKS] }));
  return own.length ? own : e.decks.map((id) => ({ id, deck: id }));
}

/** What the intro can talk about (bible 14): specialty first when chosen, then its role kit, then other worlds worked in. */
function fieldsOf(e: Experience): IntroFieldId[] {
  const kit = kitForRole(e.roleId);
  const spec = specialtyOf(e);
  const places = placesOf(e).filter((p) => !kit || (p.deck !== 'digital' && p.deck !== kit.world));
  const ids: IntroFieldId[] = [
    ...(spec && introFields[spec.id] ? [spec.id] : []),
    ...(kit ? [kit.id] : []),
    ...places.map((p) => p.id),
  ];
  return ids.filter((id) => introFields[id]);
}

/** The jobs a field is about. Someone never asked the place has "universal". */
export const experiencesIn = (state: Pick<CvState, 'experiences'>, field: IntroFieldId): Experience[] =>
  state.experiences.filter((e) => (fieldsOf(e).length ? fieldsOf(e) : ['universal']).includes(field));

const allFields = (state: Input): IntroFieldId[] => [...new Set(state.experiences.flatMap(fieldsOf))];

/** The choices at S6.1, up to 3. With no experience, the universal one. */
export function introFieldOptions(state: Input): IntroFieldId[] {
  const ids = allFields(state);
  return (ids.length ? ids : ['universal']).slice(0, 3);
}

/**
 * The saved choice, kept in step with the roles. A CV saved before kits, or a role changed after stage 6,
 * must not leave "digital content" on an IT support CV, or "IT support" on another one.
 */
export function introField(state: Input): IntroFieldId | undefined {
  const saved = state.profile.fields[0];
  const ids = allFields(state);
  if (!saved || !ids.length || ids.includes(saved)) return saved;
  const kit = state.experiences.map((e) => kitForRole(e.roleId)).find((k) => k?.world === saved);
  if (kit) return kit.id;
  if (saved === 'digital') return kitOf(state)?.id ?? saved;
  // Chosen before the places had words of their own: "customer service in shops" for a warehouse.
  const moved = state.experiences.find((e) => (e.decks as string[]).includes(saved));
  if (moved) return fieldsOf(moved)[0] ?? saved;
  return kits.some((k) => k.id === saved || k.specialties.some((x) => x.id === saved)) || isWorld(saved) ? ids[0] : saved;
}

/**
 * The duration to preselect at S6.1 (bible 14), from the dates of the jobs the sentence is about.
 * Months worked in two jobs at once count once. Undefined when there are no dates to count.
 */
export function introDuration(state: Pick<CvState, 'experiences'>, field: IntroFieldId, now = new Date()): string | undefined {
  const spans = experiencesIn(state, field)
    .flatMap((e) => {
      const end = e.current ? { year: now.getFullYear(), month: now.getMonth() + 1 } : e.end;
      // Without a month, the middle of the year.
      return e.start && end ? [[e.start.year * 12 + (e.start.month ?? 6), end.year * 12 + (end.month ?? 6)] as const] : [];
    })
    .sort((a, b) => a[0] - b[0]);
  let months = 0;
  let counted = 0; // everything before this month is already counted
  for (const [start, end] of spans) {
    months += Math.max(0, end - Math.max(start, counted));
    counted = Math.max(counted, end);
  }
  if (!months) return undefined;
  const years = months / 12;
  return years < 1 ? 'lt1' : years < 3 ? 'y1to2' : years < 5 ? 'gt3' : years < 8 ? 'gt5' : years < 10 ? 'gt8' : 'gt10';
}
