export const CARD_SCENE_IDS = [
  'guide',
  'orders',
  'fix',
  'train',
  'money',
  'stock',
  'keys',
  'care',
  'calendar',
  'comms',
  'team',
  'design',
  'code',
  'charts',
  'inspect',
  'present',
] as const;

export type CardSceneId = (typeof CARD_SCENE_IDS)[number];

/**
 * Maps every discovery card ID across all 6 decks (universal, shops, office, digital, school, caring)
 * and every role kit to its matching hand-drawn 2B graphite pencil spot illustration.
 */
const CARD_TO_SCENE: Record<string, CardSceneId> = {
  // Universal (U01–U16)
  U01: 'train',
  U02: 'train',
  U03: 'fix',
  U04: 'stock',
  U05: 'calendar',
  U06: 'train',
  U07: 'comms',
  U08: 'keys',
  U09: 'calendar',
  U10: 'calendar',
  U11: 'inspect',
  U12: 'train',
  U13: 'code',
  U14: 'team',
  U15: 'keys',
  U16: 'team',

  // Shops & cafés (R01–R12)
  R01: 'train',
  R02: 'money',
  R03: 'money',
  R04: 'orders',
  R05: 'stock',
  R06: 'present',
  R07: 'orders',
  R08: 'keys',
  R09: 'calendar',
  R10: 'stock',
  R11: 'keys',
  R12: 'keys',

  // Office & sales (O01–O12, SA1–SA8)
  O01: 'comms',
  O02: 'calendar',
  O03: 'charts',
  O04: 'stock',
  O05: 'guide',
  O06: 'comms',
  O07: 'money',
  O08: 'stock',
  O09: 'comms',
  O10: 'guide',
  O11: 'keys',
  O12: 'fix',
  SA1: 'comms',
  SA2: 'train',
  SA3: 'present',
  SA4: 'money',
  SA5: 'comms',
  SA6: 'guide',
  SA7: 'guide',
  SA8: 'charts',

  // Urban planning and environment (UP1–UP8)
  UP1: 'inspect',
  UP2: 'design',
  UP3: 'guide',
  UP4: 'comms',
  UP5: 'present',
  UP6: 'train',
  UP7: 'charts',
  UP8: 'team',

  // Digital & tech kits (D01–D12, IT1–IT4, T01–T03, UX1–UX5, DV1–DV5, QA1–QA5, DA1–DA5, PC1–PC5)
  D01: 'design',
  D02: 'design',
  D03: 'design',
  D04: 'design',
  D05: 'code',
  D06: 'code',
  D07: 'fix',
  D08: 'guide',
  D09: 'present',
  D10: 'comms',
  D11: 'inspect',
  D12: 'code',
  IT1: 'fix',
  IT2: 'fix',
  IT3: 'comms',
  IT4: 'guide',
  T01: 'guide',
  T02: 'team',
  T03: 'train',
  UX1: 'design',
  UX2: 'design',
  UX3: 'inspect',
  UX4: 'design',
  UX5: 'design',
  DV1: 'code',
  DV2: 'fix',
  DV3: 'code',
  DV4: 'code',
  DV5: 'inspect',
  QA1: 'inspect',
  QA2: 'guide',
  QA3: 'inspect',
  QA4: 'fix',
  QA5: 'inspect',
  DA1: 'charts',
  DA2: 'charts',
  DA3: 'charts',
  DA4: 'charts',
  DA5: 'charts',
  PC1: 'calendar',
  PC2: 'guide',
  PC3: 'calendar',
  PC4: 'calendar',
  PC5: 'train',

  // School & clubs (S01–S12)
  S01: 'team',
  S02: 'present',
  S03: 'calendar',
  S04: 'train',
  S05: 'team',
  S06: 'team',
  S07: 'care',
  S08: 'care',
  S09: 'money',
  S10: 'calendar',
  S11: 'orders',
  S12: 'calendar',

  // Caring & home (C01–C12)
  C01: 'care',
  C02: 'care',
  C03: 'comms',
  C04: 'comms',
  C05: 'orders',
  C06: 'money',
  C07: 'care',
  C08: 'team',
  C09: 'care',
  C10: 'care',
  C11: 'calendar',
  C12: 'train',
};

export function sceneForCard(cardId: string): CardSceneId {
  return CARD_TO_SCENE[cardId] ?? 'guide';
}

export const cardSceneUrl = (scene: CardSceneId) => `/cards/pencil/${scene}.webp`;

export function cardSceneSrc(cardId: string): string {
  return cardSceneUrl(sceneForCard(cardId));
}
