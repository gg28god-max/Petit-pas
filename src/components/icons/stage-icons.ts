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

/** One icon for each of the small steps a stop opens on the roadmap (R-91). */
export const ROAD_ICONS: Record<Stage, ClayIconName[]> = {
  0: ['map', 'globe', 'shield'],
  1: ['badge', 'home', 'phone'],
  2: ['briefcase', 'calendar', 'clipboard', 'star'],
  3: ['wrench', 'bulb', 'heart', 'clipboard'],
  4: ['cap', 'backpack', 'calendar'],
  5: ['globe', 'chart', 'medical'],
  6: ['briefcase', 'heart', 'magnifier'],
  7: ['clipboard', 'plane', 'layers'],
};
