import { kits } from '@/content/generated/kits';
import { introFields } from '@/content/generated/lists';
import type { IntroFieldId } from '@/content/types';
import { kitForRole, kitOf } from '@/lib/kits';
import type { CvState, Experience } from '@/store/schema';

type Input = Pick<CvState, 'experiences' | 'profile'>;

/** What the intro can talk about (bible 14): the worlds worked in. A role kit speaks for its own job instead of its world ("digital" for the tech kits, "office" for sales). */
function fieldsOf(e: Experience): IntroFieldId[] {
  const kit = kitForRole(e.roleId);
  const ids: IntroFieldId[] = kit ? [kit.id, ...e.decks.filter((d) => d !== 'digital' && d !== kit.world)] : e.decks;
  return ids.filter((id) => introFields[id]);
}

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
  return kits.some((k) => k.id === saved) ? ids[0] : saved;
}

/**
 * The duration to preselect at S6.1 (bible 14), from the dates of the jobs the sentence is about.
 * Months worked in two jobs at once count once. Undefined when there are no dates to count.
 */
export function introDuration(state: Pick<CvState, 'experiences'>, field: IntroFieldId, now = new Date()): string | undefined {
  const spans = state.experiences
    .filter((e) => (fieldsOf(e).length ? fieldsOf(e) : ['universal']).includes(field))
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
  return months < 12 ? 'lt1' : months < 36 ? 'y1to2' : 'gt3';
}
