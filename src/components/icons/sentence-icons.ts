import type { ClayIconName } from './clay-icon';

/**
 * One clay icon per "I can..." card (S2.4c) and people-skill strength (S2.4d).
 * Every kit's visible 6 cards use distinct icons so the grid scans cleanly at a glance.
 */
export const SENTENCE_ICONS: Record<string, ClayIconName> = {
  // IT support
  IT1: 'magnifier',
  IT2: 'monitor',
  IT3: 'wrench',
  IT4: 'clipboard',
  // UX and UI design
  UX1: 'palette',
  UX2: 'layers',
  UX3: 'magnifier',
  UX4: 'picture',
  UX5: 'bulb',
  // Web and software development
  DV1: 'code',
  DV2: 'bug',
  DV3: 'puzzle',
  DV4: 'cloud',
  DV5: 'phone',
  // Software testing
  QA1: 'magnifier',
  QA2: 'clipboard',
  QA3: 'bug',
  QA4: 'shield',
  QA5: 'bulb',
  // Data analysis
  DA1: 'database',
  DA2: 'calculator',
  DA3: 'chart',
  DA4: 'magnifier',
  DA5: 'chat',
  // Project coordination
  PC1: 'calendar',
  PC2: 'clipboard',
  PC3: 'mail',
  PC4: 'shield',
  PC5: 'people',
  // Sales
  SA1: 'phone',
  SA2: 'chat',
  SA3: 'monitor',
  SA4: 'coin',
  SA5: 'heart',
  SA6: 'clipboard',
  SA7: 'mail',
  SA8: 'chart',
  // Urban planning and environment
  UP1: 'magnifier',
  UP2: 'map',
  UP3: 'clipboard',
  UP4: 'chat',
  UP5: 'chart',
  UP6: 'leaf',
  UP7: 'calculator',
  UP8: 'heart',
  // Cards several kits share
  T01: 'map',
  T02: 'people',
  T03: 'chat',

  // People skills (S2.4d — PickStrongStep)
  's.active-listening': 'chat',
  's.adaptability': 'puzzle',
  's.attention-to-detail': 'magnifier',
  's.calm-under-pressure': 'leaf',
  's.communication': 'mail',
  's.conflict-resolution': 'heart',
  's.creativity': 'bulb',
  's.customer-service': 'cup',
  's.discretion': 'shield',
  's.empathy': 'heart',
  's.initiative': 'plane',
  's.intercultural': 'globe',
  's.leadership': 'star',
  's.learning-agility': 'cap',
  's.mentoring': 'people',
  's.multitasking': 'layers',
  's.organization': 'clipboard',
  's.patience': 'home',
  's.planning': 'calendar',
  's.problem-solving': 'wrench',
  's.reliability': 'badge',
  's.responsibility': 'briefcase',
  's.teamwork': 'people',
  's.time-management': 'gear',
};
