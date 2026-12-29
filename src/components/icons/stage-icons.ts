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

/** One icon for each of the three small steps a stop opens on the roadmap (R-91). */
export const ROAD_ICONS: Record<Stage, [ClayIconName, ClayIconName, ClayIconName]> = {
  0: ['map', 'globe', 'shield'],
  1: ['badge', 'home', 'phone'],
  2: ['briefcase', 'calendar', 'clipboard'],
  3: ['wrench', 'bulb', 'heart'],
  4: ['cap', 'backpack', 'calendar'],
  5: ['globe', 'chart', 'medical'],
  6: ['briefcase', 'heart', 'magnifier'],
  7: ['clipboard', 'plane', 'layers'],
};
