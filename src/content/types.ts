import { z } from 'zod';

// Content types (SDD section 6.1). Every item exists in English and French (R-34).
// French text is one string, or a Québec version and a France version (R-37).

export const Lang = z.enum(['en', 'fr']);
export type Lang = z.infer<typeof Lang>;
export const Market = z.enum(['CA', 'US', 'FR', 'OTHER']);
export type Market = z.infer<typeof Market>;

const text = z.string().min(1);
export const Fr = z.union([text, z.object({ CA: text, FR: text })]);
export type Fr = z.infer<typeof Fr>;
/** us: only when the American text changes more than single words (R-105). */
export const T = z.object({ en: text, fr: Fr, us: z.object({ en: text, fr: text }).optional() });
export type T = z.infer<typeof T>;

export const DeckId = z.enum(['universal', 'shops', 'office', 'digital', 'school', 'caring']);
export type DeckId = z.infer<typeof DeckId>;

/** What the intro talks about (bible 14): a world, or a role kit such as "it". */
export const IntroFieldId = z.string().regex(/^[a-z-]+$/);
export type IntroFieldId = z.infer<typeof IntroFieldId>;
export const Kind = z.enum(['paid', 'volunteer', 'other']);
export type Kind = z.infer<typeof Kind>;

export const SkillId = z.string().regex(/^(s|h|k)\.[a-z-]+$/); // soft skill, hard skill, knowledge
export const CardId = z.string().regex(/^(?:[URODSCT]\d\d|[A-Z]{2}\d{1,2})$/); // decks U01, kits T01, IT1, UX10
export const RowId = z.string().regex(/^[a-zA-Z0-9.]+$/);
export const Proof = z.enum(['repetition', 'scale', 'responsibility']);
export type Proof = z.infer<typeof Proof>;

// A chip is one answer in a level-up row. Its CV text fills a gap in a card's line (SDD section 7).
export const Chip = z.object({
  id: z.string().regex(/^[a-z0-9]+$/),
  en: text,
  enNow: text.optional(), // present form, for chips with a verb (current jobs)
  fr: Fr,
  // Named forms, used as {row@form}. English and French have their own form names (bible section 7).
  formsEn: z.record(z.string(), text).optional(),
  formsFr: z.record(z.string(), Fr).optional(),
  onlyFor: z.array(z.string()).optional(), // the kits or the cards that offer this chip (R-120, R-121)
  label: T.optional(), // button text; default = CV text with a capital letter
  proof: Proof.optional(),
  skills: z.array(SkillId).default([]),
});
export type Chip = z.input<typeof Chip>;

export const ChipRow = z.object({
  id: RowId,
  question: T,
  multi: z.boolean().optional(), // several chips can be chosen; they are joined with joinList
  chips: z.array(Chip).min(1),
});
export type ChipRow = z.input<typeof ChipRow>;
/** At most this many choices on a screen. */
export const MAX_ROW_CHIPS = 6;

export const Card = z.object({
  id: CardId,
  deck: DeckId,
  front: T,
  en: z.object({ past: text, present: text, rest: z.string() }), // "Calmed" / "Calm" + pattern
  fr: Fr, // the whole French pattern
  rows: z.array(RowId).max(4), // level up still stops at 3 chips in total (R-22)
  skills: z.array(SkillId).min(1),
  noc: z.string().optional(),
  /** The words for a paid job or volunteering, when the usual ones are about family (R-90). */
  outsideFamily: z
    .object({
      front: T,
      en: z.object({ past: text, present: text, rest: z.string() }),
      fr: Fr,
      rows: z.array(RowId).max(4),
    })
    .optional(),
});
export type Card = z.input<typeof Card>;

export const Role = z.object({ id: z.string(), en: text, fr: z.object({ f: Fr, m: Fr }) }); // R-40
export type Role = z.input<typeof Role>;
export const Scene = z.object({ title: T, cards: z.array(CardId).min(2).max(4) });
export type Scene = z.input<typeof Scene>;
export const Deck = z.object({
  id: DeckId,
  tile: T,
  kindHint: Kind.optional(),
  cards: z.array(CardId).min(12).max(16), // R-20
  roles: z.array(Role),
  scenes: z.array(Scene).length(4), // R-27
});
export type Deck = z.input<typeof Deck>;

export const SkillGroup = z.object({ id: z.string(), name: T });
export type SkillGroup = z.input<typeof SkillGroup>;
export const SkillProof = z.object({ id: z.string().regex(/^[a-z0-9-]+$/), text: T });
export type SkillProof = z.infer<typeof SkillProof>;
export const Skill = z.object({
  id: SkillId,
  group: z.string().optional(),
  name: T,
  proper: z.boolean().default(false), // ✱ in the bible: keeps its capital inside a French line
  also: z.array(z.string()).optional(), // other names people type in the search box, never shown
  says: T.optional(), // people skills: the plain sentence tapped at S2.4d
  proofs: z.array(SkillProof).optional(), // S2.4d optional 1-tap behavioral proof chips
});
export type Skill = z.input<typeof Skill>;

export const Scenario = z.object({
  id: z.string(),
  prompt: T,
  options: z.array(z.object({ id: z.string(), text: T, skill: SkillId })).length(4),
});
export type Scenario = z.input<typeof Scenario>;

/** Tools or topics shown together under one heading. */
export const PickGroup = z.object({ name: T, skills: z.array(SkillId).min(1) });
export type PickGroup = z.infer<typeof PickGroup>;

/** Practical "I can..." cards grouped under one collapsible craft pillar (S2.4c). */
export const CanDoGroup = z.object({ name: T, cards: z.array(CardId).min(1) });
export type CanDoGroup = z.infer<typeof CanDoGroup>;

/** A more specific title inside a role with a kit (R-115): the same questions, with its own tools, topics, cards, scenarios, and certs first. */
export const Specialty = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  role: z.string(),
  alsoRoles: z.array(z.string()).optional(), // extra role IDs where this specialty also appears on S2.3b
  en: z.string(),
  fr: z.object({ f: Fr, m: Fr }),
  gloss: T,
  also: z.array(z.string()).min(1), // whole titles people type, never shown
  tools: z.array(SkillId).min(1),
  topics: z.array(SkillId).min(1),
  cards: z.array(CardId).optional(), // S2.4c / S2.5 cards prioritized for this specialty
  scenarios: z.array(z.string()).length(2).optional(), // S3.5c / S3.5d specialty scenario override
  certs: z.array(z.string()).optional(), // S5.3 specialty-prioritized certificates
});
export type Specialty = z.infer<typeof Specialty>;

// A role kit (R-76): the cards, tools, knowledge and situations written for one role.
export const Kit = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  name: T,
  world: DeckId, // where its own cards belong; its intro wording replaces this place's
  roles: z.array(z.string()).min(1),
  cards: z.array(CardId).length(5), // the first round
  more: z.array(CardId), // the start of the next round
  canDoGroups: z.array(CanDoGroup).optional(), // S2.4c collapsible craft pillars
  tools: z.array(PickGroup).min(1), // S2.4b
  inAds: z.record(z.string(), z.array(SkillId).min(1).max(6)), // R-101: for each role, the tools job ads ask for most, the most common first; no entry without real numbers
  specialties: z.array(Specialty),
  topics: z.array(PickGroup).min(1), // S2.4e
  knowledge: z.array(z.object({ skill: SkillId, usedIn: z.array(CardId).min(1) })), // every topic, and the cards that use it
  scenarios: z.array(z.string()).length(2),
  strengths: z.array(SkillId).length(6), // S2.4d: the people skills shown first
});
export type Kit = z.infer<typeof Kit>;

/** S2.4c: "I can sketch a screen", the card it leads to and the skill recruiters would name. */
export const CanDo = z.object({ card: CardId, text: T, skill: SkillId });
export type CanDo = z.infer<typeof CanDo>;

export const MarketItem = z.object({ id: z.string(), market: Market, name: T });
export type MarketItem = z.input<typeof MarketItem>;
/** Section 13 (R-103): the roles it goes with. ALL: known in every country. basic: for everyone. */
export const Certificate = z.object({ id: z.string(), market: z.enum([...Market.options, 'ALL']), name: T, basic: z.boolean(), roles: z.array(z.string()) });
export type Certificate = z.input<typeof Certificate>;
export const LanguageName = z.object({ code: z.string(), name: T });
export type LanguageName = z.input<typeof LanguageName>;

// Lessons (R-15, R-16): at most 3 items, a reason after each choice, an outro line.
// reasonElsewhere: a different reason for France and "somewhere else" (L2, the photo).
const Reasoned = { reason: T, reasonElsewhere: T.optional() };
export const LessonItem = z.discriminatedUnion('type', [
  z.object({ type: z.literal('reveal'), front: T, back: T }),
  // Two buttons; answer is the index of the right one. trueFalse uses True / False.
  z.object({ type: z.literal('sort2'), text: T, buttons: z.tuple([T, T]), answer: z.number().int().min(0).max(1), ...Reasoned }),
  z.object({ type: z.literal('trueFalse'), text: T, answer: z.boolean(), ...Reasoned }),
  z.object({ type: z.literal('ab'), a: T, b: T, answer: z.enum(['a', 'b']), notQuite: T.optional(), ...Reasoned }),
  z.object({
    type: z.literal('fillGap'),
    before: T,
    after: T.optional(),
    chips: z.array(T).min(2).max(3),
    answer: z.number().int(),
    dontKnow: T, // "I don't know" is always fine (L5)
    ...Reasoned,
  }),
  z.object({
    type: z.literal('spot'),
    picture: z.enum(['columns', 'header', 'stars']),
    areas: z.array(T).length(3),
    answer: z.number().int().min(0).max(2),
    ...Reasoned,
  }),
  // Parts in the right order; the screen shows them shuffled.
  z.object({ type: z.literal('order'), parts: z.array(T).min(2).max(4), ...Reasoned }),
]);
export type LessonItem = z.input<typeof LessonItem>;
export const LessonId = z.enum(['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8']);
export type LessonId = z.infer<typeof LessonId>;
export const Lesson = z.object({
  id: LessonId,
  title: T,
  items: z.array(LessonItem).min(1).max(3),
  outro: T,
});
export type Lesson = z.input<typeof Lesson>;
