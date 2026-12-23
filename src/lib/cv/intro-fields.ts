import { kits } from '@/content/generated/kits';
import { introFields } from '@/content/generated/lists';
import type { IntroFieldId } from '@/content/types';
import { kitForRole, kitOf } from '@/lib/kits';
import type { CvState } from '@/store/schema';

type Input = Pick<CvState, 'experiences' | 'profile'>;

/** What the intro can talk about (bible 14): the worlds worked in. A role kit speaks for its own job instead of "digital". */
function allFields(state: Input): IntroFieldId[] {
  const ids = state.experiences.flatMap((e): IntroFieldId[] => {
    const kit = kitForRole(e.roleId);
    return kit ? [kit.id, ...e.decks.filter((d) => d !== 'digital')] : e.decks;
  });
  return [...new Set(ids)].filter((id) => introFields[id]);
}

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
  if (saved === 'digital') return kitOf(state)?.id ?? saved;
  return kits.some((k) => k.id === saved) ? ids[0] : saved;
}
