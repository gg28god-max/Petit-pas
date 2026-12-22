// CP3 shell demo only: six universal cards and their skills, copied from the content bible
// (sections 8.1, 10.1 and 10.2). T-21 replaces this with the full typed decks in src/content/decks/.

export type Bilingual = { en: string; fr: string; frFR?: string };

export type DemoCard = { id: string; prompt: Bilingual; skills: string[] };

export const DEMO_CARDS: DemoCard[] = [
  {
    id: 'U01',
    prompt: { en: 'Someone was upset, and you calmed things down.', fr: 'Une personne était contrariée, et vous avez apaisé la situation.' },
    skills: ['s.conflict-resolution', 's.calm-under-pressure', 's.active-listening'],
  },
  {
    id: 'U02',
    prompt: { en: 'You showed someone new how things work.', fr: 'Vous avez montré à une nouvelle personne comment les choses fonctionnent.' },
    skills: ['s.mentoring', 's.communication', 's.patience'],
  },
  {
    id: 'U03',
    prompt: { en: 'You fixed something that kept going wrong.', fr: 'Vous avez réglé un problème qui revenait sans cesse.' },
    skills: ['s.problem-solving', 's.initiative'],
  },
  {
    id: 'U04',
    prompt: { en: 'You kept track of stock or supplies.', fr: 'Vous suiviez les stocks ou les fournitures.' },
    skills: ['h.inventory', 's.organization', 's.attention-to-detail'],
  },
  {
    id: 'U05',
    prompt: { en: 'You covered for someone at short notice.', fr: 'Vous avez remplacé quelqu’un à la dernière minute.' },
    skills: ['s.reliability', 's.adaptability'],
  },
  {
    id: 'U06',
    prompt: {
      en: 'You explained something complicated in simple words.',
      fr: 'Vous avez expliqué quelque chose de compliqué avec des mots simples.',
    },
    skills: ['s.communication', 's.patience'],
  },
];

export const DEMO_SKILLS: Record<string, Bilingual> = {
  's.conflict-resolution': { en: 'Conflict resolution', fr: 'Résolution de conflits' },
  's.calm-under-pressure': { en: 'Calm under pressure', fr: 'Sang-froid' },
  's.active-listening': { en: 'Active listening', fr: 'Écoute active' },
  's.mentoring': { en: 'Mentoring', fr: 'Mentorat' },
  's.communication': { en: 'Communication', fr: 'Communication' },
  's.patience': { en: 'Patience', fr: 'Patience' },
  's.problem-solving': { en: 'Problem solving', fr: 'Résolution de problèmes' },
  's.initiative': { en: 'Initiative', fr: 'Sens de l’initiative' },
  'h.inventory': { en: 'Inventory management', fr: 'Gestion des stocks' },
  's.organization': { en: 'Organization', fr: 'Sens de l’organisation' },
  's.attention-to-detail': { en: 'Attention to detail', fr: 'Souci du détail' },
  's.reliability': { en: 'Reliability', fr: 'Fiabilité' },
  's.adaptability': { en: 'Adaptability', fr: 'Capacité d’adaptation' },
};

export function say(text: Bilingual, lang: string): string {
  return lang === 'fr' ? text.fr : text.en;
}
