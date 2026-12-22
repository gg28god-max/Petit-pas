import type { Stage } from '@/lib/journey/steps';
import type { ClayIconName } from './clay-icon';

/** One icon per stage, the same on the roadmap and anywhere else a stage is named. */
export const STAGE_ICONS: Record<Stage, ClayIconName> = {
  0: 'wave',
  1: 'badge',
  2: 'briefcase',
  3: 'star',
  4: 'cap',
  5: 'gift',
  6: 'chat',
  7: 'plane',
};
