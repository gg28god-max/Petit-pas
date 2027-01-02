import { z } from 'zod';
import { CardId, DeckId, IntroFieldId, Lang, Market, RowId, SkillId } from '@/content/types';

// Saved state, version 1 (SDD section 8.1). Choices, not sentences: lines are rebuilt from content.
// The one exception is what the person wrote in place of a line or the intro (`own`, R-126).
// Every part has a default, so a save that only holds settings (CP3) still loads.
export { Lang, Market };

export const Settings = z.object({
  uiLocale: Lang,
  cvLocale: Lang,
  market: Market, // R-32: three settings that never depend on each other
  sound: z.boolean(), // false at first visit (R-50)
  volume: z.number().min(0).max(1),
  calmMode: z.boolean(),
  motion: z.enum(['system', 'reduced']),
  menuFolded: z.boolean().default(false), // R-81: the left menu shows icons only
  jobFolded: z.boolean().default(false), // R-110: the live panel of the job is folded to the same bar
  cvFolded: z.boolean().default(false), // R-86: the CV beside the question is folded to a bar with its parts
});
export type Settings = z.infer<typeof Settings>;

export const YearMonth = z.object({ year: z.number().int().min(1950).max(2100), month: z.number().int().min(1).max(12).optional() });
export type YearMonth = z.infer<typeof YearMonth>;

export const Sort = z.enum(['not', 'did', 'lots']);
export type Sort = z.infer<typeof Sort>;

/** Two sales cards had their own result row before R-124. What was chosen there is kept, under the row all results share. */
const sharedResult = (picks: unknown): unknown => {
  if (!picks || typeof picks !== 'object') return picks;
  const { 'SA4.result': a, 'SA5.result': b, ...rest } = picks as Record<string, unknown>;
  const old = a ?? b;
  return Array.isArray(old) && !('task.result' in rest) ? { ...rest, 'task.result': old.slice(0, 1) } : rest;
};

/** The person's own words in place of a built text, for each CV language (R-126). */
const Own = z.object({ en: z.string(), fr: z.string() }).partial().optional();

export const CardAnswer = z.object({
  cardId: CardId,
  sort: Sort,
  // Chosen chip IDs per row. [] means "I don't know" was chosen; a missing row was not asked yet.
  picks: z.preprocess(sharedResult, z.record(RowId, z.array(z.string())).default({})),
  order: z.number().int().default(0),
  hidden: z.boolean().default(false), // R-23
  own: Own,
});
export type CardAnswer = z.infer<typeof CardAnswer>;

export const Experience = z.object({
  id: z.string(),
  kind: z.enum(['paid', 'volunteer', 'other']).optional(), // the CV section (PRD 6.2)
  choice: z.enum(['paid', 'internship', 'odd', 'volunteer', 'family', 'school', 'team', 'project']).optional(), // the answer to S2.1 (R-94)
  decks: z.array(DeckId).max(2).default([]),
  worlds: z.array(z.string()).max(2).optional(), // S2.2 tiles picked (maps onto decks)
  roleId: z.string().optional(),
  focus: z.string().optional(), // a specialty of the role: "android" (R-115)
  alsoFocus: z.array(z.string()).max(3).optional(), // S2.3b: optional secondary track + up to 2 outside-role kits (T-shaped roles)
  // The title as typed. With a roleId too, it is the title on the CV, and the role is the closest job, for the questions (R-114).
  customTitle: z.object({ en: z.string(), fr: z.string() }).partial().optional(),
  titleForm: z.enum(['f', 'm']).default('f'), // R-40
  nameLater: z.boolean().optional(), // Pick role after sorting the task deck
  place: z.string().default(''),
  start: YearMonth.optional(),
  end: YearMonth.optional(),
  current: z.boolean().default(false),
  cards: z.array(CardAnswer).default([]),
  arranged: z.boolean().optional(), // the person put the lines in their own order (R-23)
  rounds: z.number().int().min(1).default(1), // sort rounds opened with "Show me more" (R-20)
  stuck: z.array(CardId).default([]), // cards moved to the front by "I'm stuck" (R-27)
  sortDone: z.boolean().default(false), // "That's enough for now", or the deck ran out
});
export type Experience = z.infer<typeof Experience>;

export const Education = z.object({
  id: z.string(),
  levelId: z.string().default(''),
  school: z.string().default(''),
  program: z.string().default(''),
  status: z.enum(['done', 'studying', 'partial']).optional(),
  year: z.number().int().optional(),
});
export type Education = z.infer<typeof Education>;

export const LanguageLevel = z.enum(['native', 'fluent', 'intermediate', 'basic']);
export type LanguageLevel = z.infer<typeof LanguageLevel>;

export const Cursor = z.object({ stepId: z.string(), itemId: z.string().optional() });
export type Cursor = z.infer<typeof Cursor>;

export const Progress = z.object({
  completed: z.array(z.string()).default([]), // step keys, e.g. "S2.5#<experience id>"
  cursor: Cursor.default({ stepId: 'S0.2' }),
  returnTo: Cursor.optional(), // set while a finished stage is reopened from the path (R-13)
  // Set while one answer of another job is changed from its tab (R-112): where to go back to, and whether that answer opened more questions about the same job.
  // `scope`: a whole section is asked from its first question to its last. `cv`: the change started on the full CV, at this part of it, and ends there (R-128).
  fix: z.object({ from: Cursor, more: z.boolean().default(false), scope: z.enum(['item', 'contact', 'skills', 'languages', 'profile']).optional(), cv: z.string().optional() }).optional(),
  xp: z.number().int().default(0),
  streak: z.number().int().default(0),
  lastStepAt: z.number().default(0),
  daysCount: z.number().int().default(0), // only a count and the last date (R-44)
  lastDay: z.string().default(''),
  milestones: z.array(z.number().int()).default([]),
  lessonsDone: z.array(z.string()).default([]),
  noticesSeen: z.array(z.string()).default([]),
  confettiShown: z.boolean().default(false), // R-48: once
});
export type Progress = z.infer<typeof Progress>;

export const CvState = z.object({
  schemaVersion: z.literal(1),
  settings: Settings,
  contact: z
    .object({
      name: z.string(),
      city: z.string(),
      phone: z.string(),
      email: z.string(),
      links: z.object({ site: z.string(), github: z.string(), linkedin: z.string() }).partial().optional(), // S2.3c (R-118)
    })
    .default({ name: '', city: '', phone: '', email: '' }),
  experiences: z.array(Experience).default([]),
  scenarioAnswers: z
    .array(z.object({ scenarioId: z.string(), optionId: z.string().nullable(), real: z.boolean().optional() })) // real: only in CVs from before R-125, when a second screen asked
    .default([]),
  canDo: z.array(CardId).default([]), // S2.4c: "I can…" sentences tapped, saved as the card each one leads to (R-77)
  canDoDepth: z.record(CardId, z.enum(['tried', 'solo', 'owned'])).default({}), // S2.4c optional 1-tap autonomy drill-down
  countOn: z.array(SkillId).max(3).default([]), // S2.4d: people skills tapped (R-77)
  countOnProof: z.record(SkillId, z.array(z.string())).default({}), // S2.4d optional 1-tap behavioral proof chip IDs
  toolPicks: z.array(SkillId).default([]), // S2.4b or S3.4: tools tapped, before the ladder
  ownTools: z.array(z.object({ id: SkillId, name: z.string() })).default([]), // tools typed because we don't have them (h.own-a, h.own-b…)
  tools: z.array(z.object({ skillId: SkillId, ladder: z.enum(['help', 'own', 'taught']) })).default([]), // R-30
  knowledge: z.array(SkillId).default([]), // S2.4e or S3.5b: knowledge used, from a role kit (R-76)
  best: z.array(SkillId).default([]), // S2.4f, S2.4g, S3.4b, S3.5e: the tools and topics chosen for the CV, among all the picks (R-78)
  skills: z
    .array(z.object({ skillId: SkillId, status: z.enum(['added', 'notNow', 'leftOut']), order: z.number().int() }))
    .default([]),
  education: z.array(Education).default([]),
  languages: z
    .array(z.object({ code: z.string(), customName: z.string().optional(), level: LanguageLevel.optional() }))
    .default([]),
  certificates: z.array(z.object({ certId: z.string(), year: z.number().int().optional() })).default([]),
  noCertificates: z.boolean().default(false),
  keptWords: z.array(z.string()).default([]), // R-104: words the spelling check must not ask about again
  profile: z
    .object({
      duration: z.string().optional(),
      fields: z.array(IntroFieldId).max(3).default([]),
      example: z.string().optional(), // the line of the CV used in the intro, as "<experience id>:<card id>"; without one, the strongest (R-123)
      skills: z.array(SkillId).max(3).optional(), // without a choice, the first ones of the CV
      goal: z.string().optional(),
      own: Own, // the whole intro
    })
    .default({ fields: [] }),
  progress: Progress.default(Progress.parse({})),
});
export type CvState = z.infer<typeof CvState>;
export type CvData = Omit<CvState, 'schemaVersion' | 'settings'>;

export const SCHEMA_VERSION = 1;

export function defaultSettings(uiLocale: Lang = 'en'): Settings {
  return {
    uiLocale,
    cvLocale: uiLocale,
    market: 'CA',
    sound: false,
    volume: 0.6,
    calmMode: false,
    motion: 'system',
    // A first visit starts with only the question; both sides open with a press (R-99). Saved choices win.
    menuFolded: true,
    jobFolded: false,
    cvFolded: true,
  };
}

export function defaultState(uiLocale: Lang = 'en'): CvState {
  return CvState.parse({ schemaVersion: 1, settings: defaultSettings(uiLocale) });
}
