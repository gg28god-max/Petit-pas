# Checkpoint 2c: Software Design (SDD)

**Status:** for your approval. **Date:** 21 December 2026.
**Read with:** [02 PRD](02-PRD.md) (rules `R-xx`, the *what*) · [03 Content bible](03-content-bible.md) (every word) · [05 Build checklist](05-build-checklist.md) (tasks `T-xx`, the *order*).

**How to read this file.** Each section says *how* the PRD rules are met. Code blocks are design sketches, not final code. "**Check at T-xx**" marks a library fact we confirm against the official docs when building that task, instead of trusting memory. Section 23 maps every rule to a section here and a task in the checklist.

---

## 1. Overview

The app is a **static website that runs fully in the browser**. There is no server code, no database, no account and no AI. Vercel only serves files.

```
 content (src/content, messages/*.json)          engine (src/lib)
 cards, chips, lessons, skills, UI words   ──▶   patterns · skill inference · journey · CV model
                                                        │
 store (Zustand + localStorage)  ◀────────────▶  UI (src/app, src/components)
 the user's choices, never sentences                    │
                                                        ▼
                                  outputs from ONE CV model (R-60):
                                  HTML preview · PDF (@react-pdf/renderer, loaded on demand) · plain text
```

**Six design rules**

1. **Store choices, not sentences.** The store keeps card IDs and chip IDs. Lines are rebuilt from content each time, so switching the CV language rebuilds every line (R-33).
2. **Never glue French by code.** Joining happens only at gaps a writer marked in a pattern, and tests check every combination (R-35).
3. **The journey is data.** Steps are a list of objects. A small engine decides what comes next.
4. **One CV model.** `toCvView()` feeds the preview, the PDF and the plain text.
5. **Plan for data loss.** Versioned saving, safe loading, "Save a copy", and friendly notices (R-61 to R-67).
6. **Three separate settings.** App language, CV language and market (Canada, United States, France, somewhere else) never depend on each other (R-32).

---

## 2. Stack

Versions are the latest on npm on 21 December 2026. At T-02 we check them again and pin exact versions in `package.json`.

| Package | Version | Why |
|---|---|---|
| next | 16.5.3 | App Router, static pages, Vercel hosting |
| react, react-dom | 19.3.1 | UI |
| typescript | 5.x (latest at T-02) | Types everywhere, `strict: true` |
| tailwindcss | 4.3.5 | Styling. Tokens live in CSS with `@theme` (section 17) |
| shadcn (CLI) | 4.24.1 | Copies accessible base parts (dialog, sheet, switch, slider, menu) into our code |
| motion | 15.0.3 | Animation (the new name of Framer Motion) |
| next-intl | 4.17.4 | UI words, plurals, `/en` and `/fr` pages |
| zustand | 5.1.0 | Store, with its `persist` helper for localStorage |
| zod | 4.6.7 | Checks content at build time and saved data at load time |
| @react-pdf/renderer | 4.9.2 | Real-text PDF (R-53). Never `html2canvas` |
| canvas-confetti | 1.9.4 | The one confetti moment (R-48) |
| vitest | 5.1.2 | Unit and content tests |
| @playwright/test | 1.66.1 | Browser tests (journey, keyboard, mobile, storage, PDF download) |
| @axe-core/playwright | latest at T-03 | Automatic accessibility checks |
| pdfjs-dist | 6.5.438 | Tests only: reads the PDF text back to prove it is selectable |

- **Node:** at least 20.9 (Next 16 needs it). Local machine has Node 24.16. `package.json` sets `"engines": { "node": ">=20.9" }`.
- **Next 16 notes. Check at T-02:** Turbopack is the default bundler, and the `next lint` command is gone, so we call ESLint directly.

**Scripts**

| Script | Runs |
|---|---|
| `dev` | `next dev` |
| `build` | `npm run content:check && next build` (the build fails if content is broken, R-34) |
| `typecheck` | `tsc --noEmit` |
| `lint` | `eslint .` |
| `test` | `vitest run` (unit and content tests) |
| `test:e2e` | `playwright test` |
| `content:check` | Checks every content file against its schema, plus EN/FR parity |
| `content:report` | Writes `reports/content-review.md`: every French and English CV line, for the human reviewer |
| `verify` | typecheck, lint, test, build, test:e2e, in that order |

---

## 3. Folders

```
petit-pas/
├─ CLAUDE.md                     house rules for anyone (or any AI assistant) working on the code
├─ docs/                         01 research · 02 PRD · 03 content bible · 04 SDD · 05 checklist
├─ messages/en.json, fr.json     UI words, Folio lines, notices (ICU format, with plurals)
├─ public/fonts/                 Inter-Regular.ttf, Inter-SemiBold.ttf, OFL.txt (for the PDF)
├─ public/illustrations/         deck tiles and scene drawings (SVG)
├─ scripts/content-report.ts
├─ scripts/bible-to-messages.mjs  copies bible sections 2 and 3 into messages/*.json (npm run messages)
├─ src/
│  ├─ app/
│  │  ├─ (picker)/layout.tsx     root layout for "/" only (its own <html>)
│  │  ├─ (picker)/page.tsx       picks a language, then goes to /en or /fr
│  │  ├─ global-not-found.tsx    one bilingual 404 for any unknown address
│  │  └─ [locale]/
│  │     ├─ layout.tsx           root layout: <html lang>, fonts, providers
│  │     ├─ page.tsx             welcome, or "welcome back"
│  │     ├─ play/page.tsx        the journey (one client page)
│  │     ├─ cv/page.tsx          full CV view, line controls, download
│  │     ├─ about/page.tsx       credits and privacy (R-75, R-62)
│  │     └─ error.tsx
│  ├─ i18n/                      routing.ts · request.ts · navigation.ts · use-market-t.ts
│  ├─ content/                   all structured words (section 6)
│  │  ├─ types.ts · pick.ts · lessons.ts · rows.ts · skills.ts · scenarios.ts
│  │  ├─ decks/universal.ts, shops.ts, office.ts, digital.ts, school.ts, caring.ts, index.ts
│  │  └─ education.ts · languages.ts · certificates.ts · profile.ts · checklist.ts · cv-words.ts
│  ├─ lib/
│  │  ├─ pattern/parse.ts, fill.ts, join-list.ts
│  │  ├─ typography.ts · dates.ts · inference.ts · economy.ts · text-checks.ts
│  │  ├─ journey/steps.ts, engine.ts
│  │  ├─ cv/to-cv-view.ts, to-plain-text.ts, file-name.ts
│  │  ├─ storage/safe-storage.ts, migrations.ts, copy-file.ts
│  │  └─ sound/engine.ts, cues.ts
│  ├─ store/schema.ts · store.ts · selectors.ts · ui-store.ts
│  ├─ pdf/CvDocument.tsx · fonts.ts · download.ts
│  ├─ components/
│  │  ├─ ui/                     shadcn parts
│  │  ├─ folio/ · shell/ · steps/ · lessons/ · deck/ · levelup/ · flip/ · cv/ · game/
│  └─ styles/globals.css         design tokens (section 17)
└─ tests/unit/ · tests/content/ · tests/e2e/ · tests/pdf/
```

---

## 4. Pages and language routing

| Path | What it shows |
|---|---|
| `/` | A tiny page that picks the language, then moves to `/en` or `/fr` |
| `/en`, `/fr` | Start screen: "Let's start", or "Good to see you" with the return recap (R-12) |
| `/en/hello`, `/fr/hello` | Folio says hello, then the first question |
| `/en/path`, `/fr/path` | The roadmap |
| `/en/play`, `/fr/play` | The whole journey. The current step is in the store, and in the address as `#S2.5` |
| `/en/cv`, `/fr/cv` | The full CV, line controls, download, copy as text |
| `/en/about`, `/fr/about` | Credits (R-75), privacy promise (R-62), how saving works |

**Language without a proxy or cookie.**

- All `/[locale]` pages are built ahead of time for `en` and `fr` with `generateStaticParams` in `[locale]/layout.tsx`. **Checked at T-04 (22 Dec 2026):** next-intl 4.17 reads the language from the root segment with `next/root-params` in `src/i18n/request.ts`; `setRequestLocale` is no longer needed. This only works because `[locale]/layout.tsx` is the root layout, so `/` has its own root layout in the `(picker)` route group.
- **Unknown addresses.** With Cache Components, `dynamicParams = false` is not available, so `/de` would reach `[locale]`. An `afterFiles` rewrite in `next.config.ts` sends any first segment other than `en` or `fr` to an address with no page, so every unknown address gets the bilingual `global-not-found.tsx` with status 404.
- The root `/` page picks the language in the browser: the saved app language first, then the browser language ("fr…" gives French), then English. A `<noscript>` block shows two plain links.
- We do **not** use Next's `proxy.ts` (the new name for middleware) or next-intl's locale cookie (`localeCookie: false` in `routing.ts`). A cookie would break R-62, and the site stays fully static. Checked at T-04: no response sets a cookie.
- **Switching the app language** replaces `/en/…` with `/fr/…` on the same page and updates the store. The saved CV is shared, because localStorage belongs to the whole site.
- **Browser Back** inside `/play`: each step change adds `#<stepId>` to the address. Pressing Back goes to the previous step, the same as the in-app Back button.

---

## 5. Component tree

```
[locale]/layout
└─ Providers: NextIntlClientProvider · MotionConfig · SoundProvider · StoreGate (waits for loading)
   ├─ SkipLink ("Skip to the step" / « Aller à l'étape »)
   ├─ AppShell. From 1024 px, a left menu: logo · Questions · Your path · Your CV · language · sound (R-50) · Settings. It folds to icons (R-81, `settings.menuFolded`; folded on a first visit, R-99)
   │          Below that, a top bar: logo · language · sound · Menu (the same places, then the settings)
   │          Settings, in groups (R-117, `settings-sheet.tsx`): Your CV (language, market) · Keep a copy (save, open) ·
   │          This app (language, sound, volume when sound is on, calm mode, reduce motion) · About · Erase
   ├─ Notices (role="status"): storage problems, "updated from your other tab"
   └─ page
      ├─ play → Journey
      │   ├─ StageBar: back arrow, one slim bar in eight parts, then CvPlace: a tiny picture of the CV and the part this question fills, which opens the CV map below 1024 px (R-79); from 1024 px, SectionTitle beside the arrow (the section's name, the steps left) and SectionBar under it (one piece for each small step, what is next) instead (R-80, R-88). Stages are reopened from /path (R-13)
      │   ├─ StepFrame: Folio beside a speech bubble holding the question heading (gets focus) · step body
      │   │   · WaysOut: Skip for now · None of these / I'm not sure (R-03)
      │   │   └─ step body, by kind:
      │   │      Choice · TextField · MonthYearPicker · LessonPlayer · WorldPicker · RolePicker
      │   │      SortDeck · LevelUp · FlipCard · ScenarioPick · ToolGrid · LadderDeck · SkillList
      │   │      EducationForm · LanguagePick · CertificatePick · IntroBuilder · Checklist · DownloadPanel
      │   ├─ CV map: beside the question from 1024 px wide (narrower below 1280 px); below that, CvPlace opens it in a sheet
      │   │   └─ CvMap (every part, the empty ones too, the current one lit: R-07, R-79)
      │   └─ GameLayer: XpToast · StreakBadge · Confetti (hidden in calm mode)
      ├─ cv → CvPreview (full size) · LineControls (hide, move up, move down) · DownloadPanel
      └─ about → Credits · Privacy
```

---

## 6. Content model

All words come from the content bible. Structured content lives in typed files in `src/content/`. Simple UI words live in `messages/*.json`.

### 6.1 Types (checked with zod)

```ts
type Lang = 'en' | 'fr'
type Market = 'CA' | 'US' | 'FR' | 'OTHER'
// French text: one string, or a Québec version and a France version (R-37)
const Fr = z.union([z.string().min(1), z.object({ CA: z.string().min(1), FR: z.string().min(1) })])
const T  = z.object({ en: z.string().min(1), fr: Fr })

// pick(t, lang, market): 'en' → t.en; 'fr' → the string, or CA for Canada and US, and FR for France and OTHER. US English: pickEn (R-105)
const Chip = z.object({
  id: z.string(),
  en: z.string(), enNow: z.string().optional(),     // present form for chips with a verb
  fr: Fr,
  forms: z.record(z.string(), T).optional(),        // named forms, e.g. perDay@customers, perDay@dePersonnes
  label: T.optional(),                              // button text; default = CV text with a capital letter
  proof: z.enum(['repetition', 'scale', 'responsibility']).optional(),
  skills: z.array(SkillId).default([]),
})
const ChipRow = z.object({ id: RowId, question: T, multi: z.boolean().default(false),
                           chips: z.array(Chip).min(2).max(5) })
const Card = z.object({
  id: z.string().regex(/^[URODSC]\d\d$/), deck: DeckId, front: T,
  en: z.object({ past: z.string(), present: z.string(), rest: z.string() }),  // "Calmed" / "Calm" + pattern
  fr: Fr,                                                                     // whole pattern
  rows: z.array(RowId).max(3), skills: z.array(SkillId).min(1), noc: z.string().optional(),
})
const Role  = z.object({ id: z.string(), en: z.string(), fr: z.object({ f: Fr, m: Fr }) })   // R-40
const Scene = z.object({ title: T, cards: z.array(CardId).min(2).max(4) })
const Deck  = z.object({ id: DeckId, tile: T, kindHint: Kind.optional(), cards: z.array(CardId).min(12).max(16),
                         roles: z.array(Role), scenes: z.array(Scene).length(4) })              // R-20, R-27
const Skill = z.object({ id: z.string().regex(/^(s|h)\.[a-z-]+$/), group: GroupId.optional(),
                         name: T, proper: z.boolean().default(false) })                       // ✱ in the bible
const Scenario = z.object({ id: z.string(), prompt: T,
                            options: z.array(z.object({ id: z.string(), text: T, skill: SkillId })).length(4) })
const Lesson = z.object({ id: LessonId, title: T, items: z.array(LessonItem).min(1).max(3), outro: T })  // R-15
// LessonItem is a union on `type`: reveal | sort2 | trueFalse | ab | fillGap | spot | order
```

### 6.2 Where each kind of word lives

| Words | File | Why |
|---|---|---|
| Buttons, notices, Folio lines, stage questions | `messages/en.json`, `messages/fr.json` | ICU plurals ("1 quick tap left") come free with next-intl |
| Lessons, cards, chip rows, roles, scenes, skills, scenarios, lists, intro templates, checklist, CV headings | `src/content/*.ts` | They have structure and IDs, and tests walk through them |

- **Messages come from the bible.** `npm run messages` reads the tables in bible sections 2 and 3 and writes `messages/en.json` and `messages/fr.json`, with curly apostrophes and French screen spacing. It stops if a row misses a language or the `{placeholders}` differ. Edit the bible, then run it; never edit the JSON by hand.
- **France variants in messages** use a sibling key ending in `__FR`, for example `folio.deckIntro.shops__FR`. The helper `useMarketT()` uses that key when the app language is French and the market is not Canada, and falls back to the normal key otherwise (next-intl's `t.has()`; **check at T-08**).
- **Parity (R-34).** `content:check` fails the build if any content item misses English or French, if the two message files have different keys, or if a message uses different `{placeholders}` in each language.

---

## 7. Patterns and CV lines

This is the core of "no AI": people write whole sentence patterns, and code only fills marked gaps.

### 7.1 Pattern grammar

```
pattern   := ( text | slot | optional )*
optional  := '[' ( text | slot )* ']'            no nesting
slot      := '{' rowId ( '@' form )? ( '|' fallback )? '}'
```

- **English line** = verb (past or present form) + space + filled `rest` pattern.
- **French line** = the whole filled pattern. It starts with a noun of action, so it has no tense (R-36).

### 7.2 Filling a pattern

1. Each slot becomes the text of the chosen chips in that row, using the named form if there is one (`{perDay@customers}`).
2. Several chips in a multi row are joined with `joinList()` (7.3).
3. No chip chosen: the slot uses its fallback. No fallback: the slot is empty.
4. An optional `[ … ]` part is **removed whole** if any slot inside it is empty.
5. Clean-up: collapse double spaces, remove a space before a comma, trim. CV lines have no final full stop.
6. French CV text then goes through the typography pass (section 11.3).

**Example.** U01, French, chips `who = customers`, `often = several`:
`Désamorçage de situations tendues[ {who@avec}][, {often}][, {U01.result}]`
→ « Désamorçage de situations tendues avec la clientèle, plusieurs fois par semaine »

### 7.3 Joining lists

`joinList(items, lang)` gives "A, B and C" or « A, B et C », with no comma before "and" or « et ». We write this small function ourselves instead of using the browser's `Intl.ListFormat`, because that one adds a comma before "and" in some English settings and can differ between browsers.

### 7.4 Tense

- English uses the **present** form when the experience is current ("I still do this" at S2.4). Otherwise it uses the past form.
- Chips with a verb have an `enNow` present form ("train others on them").
- French needs nothing: nouns of action have no tense.

### 7.5 Text the user typed

Typed text stays exactly as typed (R-39), with one exception. In the French intro, « à {city} » becomes « au … » for cities starting with « Le » and « aux … » for « Les » (« à Le Havre » → « au Havre »). The intro uses only the part of the city before the first comma ("Montréal, QC" → "Montréal").

### 7.6 What tests check on every card

For every card, both languages, both French markets, and **every combination of up to 3 chips** (R-22):

| Check | Why |
|---|---|
| No `{`, `}`, `[` or `]` left | A gap was not filled |
| No double spaces, no space before a comma | Clean text |
| At most 160 characters | Fits on one or two PDF lines |
| Every slot outside `[ ]` has a fallback | "I don't know" always works (R-22) |
| No « de », « à », « d' », « du », « des », « au », « aux » right before a gap | French contractions are never made by code (R-35, bible 0.2) |
| Every row and skill named by a card exists | No broken links in content |
| Every card has at least one skill. Every deck has 12 to 16 cards and 4 scenes | PRD R-20, R-27 |

### 7.7 Report for the French reviewer

`npm run content:report` writes `reports/content-review.md`. For each card, it lists the line with no chip, the line with each single chip, and up to 20 sample combinations, in English, Québec French and France French. A native French reader reviews this file before launch (PRD section 14).

---

## 8. Saving

### 8.1 Saved state, version 1

```ts
const CvState = z.object({
  schemaVersion: z.literal(1),
  settings: z.object({
    uiLocale: Lang, cvLocale: Lang, market: Market,                      // R-32
    sound: z.boolean(),           // false at first visit (R-50)
    volume: z.number().min(0).max(1),
    calmMode: z.boolean(), motion: z.enum(['system', 'reduced']),
  }),
  contact: z.object({ name: z.string(), city: z.string(), phone: z.string(), email: z.string() }),
  experiences: z.array(z.object({
    id: z.string(), kind: z.enum(['paid', 'volunteer', 'other']),
    choice: z.enum([…]).optional(),                                       // the answer to S2.1 (R-94)
    decks: z.array(DeckId).min(1).max(2),
    roleId: z.string().optional(), customTitle: z.object({ en: z.string(), fr: z.string() }).partial().optional(),
    titleForm: z.enum(['f', 'm']),                                       // R-40
    place: z.string(), start: YearMonth.optional(), end: YearMonth.optional(), current: z.boolean(),
    cards: z.array(z.object({
      cardId: CardId, sort: z.enum(['not', 'did', 'lots']),
      picks: z.record(RowId, z.array(ChipId)),                           // choices, never sentences
      order: z.number().int(), hidden: z.boolean(),                      // R-23
    })),
  })),
  scenarioAnswers: z.array(z.object({ scenarioId: z.string(), optionId: z.string().nullable(),
                                      real: z.boolean().optional() })),
  tools: z.array(z.object({ skillId: SkillId, ladder: z.enum(['help', 'own', 'taught']) })),   // R-30
  skills: z.array(z.object({ skillId: SkillId, status: z.enum(['added', 'notNow', 'leftOut']),
                             order: z.number().int() })),
  education: z.array(z.object({ id: z.string(), levelId: z.string(), school: z.string(), program: z.string(),
                                status: z.enum(['done', 'studying', 'partial']), year: z.number().optional() })),
  languages: z.array(z.object({ code: z.string(), customName: z.string().optional(),
                                level: z.enum(['native', 'fluent', 'intermediate', 'basic']) })),
  certificates: z.array(z.object({ certId: z.string(), year: z.number().optional() })),
  profile: z.object({ duration: z.string().optional(), fields: z.array(IntroFieldId).max(3),   // a deck, or a role kit
                      example: z.string().optional(), skills: z.array(SkillId).max(3).optional(), goal: z.string().optional() }),   // R-123
  progress: z.object({
    completed: z.array(z.string()),             // step keys, e.g. "S2.5#<experience id>"
    cursor: z.object({ stepId: z.string(), expId: z.string().optional() }),
    xp: z.number(), streak: z.number(), lastStepAt: z.number(),
    daysCount: z.number(), lastDay: z.string(),  // only a count and the last date (R-44)
    milestones: z.array(z.number()), lessonsDone: z.array(z.string()),
    noticesSeen: z.array(z.string()),
  }),
})
```

- **No free-text CV lines.** Users never edit a line by typing (R-06). They choose chips, hide lines or move them. This keeps both languages in step.
- **Nothing sensitive is asked** (R-59): no photo, birth date, age, marital status, religion or social insurance number.

### 8.2 Storage keys

| Key | Holds |
|---|---|
| `petit-pas:state` | The saved state, as written by Zustand's `persist` helper (`{ state, version }`) |
| `petit-pas:pre-migration:v<N>` | A copy made before upgrading data from version N. The newest one only |
| `petit-pas:broken:<date>` | Data that could not be read, kept aside. At most two; the oldest is removed |

### 8.3 Loading safely (R-67)

1. `safeStorage` wraps `localStorage` in `try/catch`. If storage is blocked (some private modes), it reports "unavailable" and the app runs from memory with a notice (8.7).
2. Zustand's `persist` reads the data and runs `migrate(old, version)` when the version is older. Before migrating, it keeps a copy under `pre-migration`.
3. The result is checked with `CvState.safeParse()` inside persist's `merge` step.
4. If anything fails, the raw data moves to `petit-pas:broken:<date>`, the app starts fresh, and the user sees `notice_broken`. **The app never crashes on bad data.**
5. `StoreGate` shows a calm loading state until loading has finished, so the first screen never flashes the wrong content.

### 8.4 Saving (R-61, R-11)

- Every change to the store is written at once. The data is small (under 50 KB).
- There is no "unsaved changes" warning anywhere. Leaving is always safe (R-11).

### 8.5 Two tabs (R-66)

Each tab listens for the browser's `storage` event on `petit-pas:state`. When another tab saves, this tab reloads the store from storage (`readOtherTab`), and shows `notice_other_tab` when the CV changed, not for a setting. The newest save wins. **Reading never saves the data again:** a tab still running an older version leaves out settings it doesn't know, so two tabs that saved back what they read would answer each other forever (found on 25 Dec 2026). For those settings, this tab keeps its own value.

### 8.6 Save a copy, Open a copy, Erase (R-63, R-64)

- **Save a copy** downloads `petit-pas-copy-2026-12-21.json`:
  `{ "app": "petit-pas", "schemaVersion": 1, "savedAt": "<ISO date>", "state": { … } }`
- **Open a copy** accepts one `.json` file up to 1 MB. It checks `app`, runs the same migrate and validate path as loading, asks `open_replace`, then replaces the state.
- **Erase** shows `erase_confirm` with "Save a copy first?" and "Erase everything". It removes all `petit-pas:*` keys and returns to the welcome screen.
- After the first finished stage, Folio offers "Save a copy" once. It is always in the menu.

### 8.7 Storage problems (R-65)

| Problem | How we detect it | What the user sees |
|---|---|---|
| Storage blocked | Writing a test key throws at start | `notice_private`, with "Save a copy" |
| Storage full | A write throws `QuotaExceededError` | `notice_full`, with "Save a copy" |
| Some browsers clear data after 7 days without a visit (Safari) | We can't detect it in advance | `notice_safari` once, after stage 1 |

We do not call `navigator.storage.persist()`. Firefox shows a permission prompt for it, and a surprise prompt is exactly what this audience doesn't need.


### 8.8 Checks on typed text (`text-checks.ts`)

All these checks are gentle hints. They never block the user.

| Check | How | Shows |
|---|---|---|
| Looks like an insurance number (R-59) | Canada: 9 digits, in groups of 3 or not, passing the Luhn check digit test. France: 15 digits starting with 1 or 2. United States: grouped 3-2-4, or 9 digits in a row when applying there | `sin_warning` |
| Playful email | The part before "@" is split into words. A short list of words (kept in content, reviewed by people) is matched as whole words only, so "hotmail" or "photo" never match | The tip at S1.4, once |
| Typed in the other language (R-39) | Only for typed job titles. A small list of common words and accents for each language. Marked only when the signal is clear: at least 2 hits for the other language and none for the CV language. When unsure, it does not mark | `typed_other_lang` in the CV view |
| Spelling (R-104) | `spelling.ts`, with lists made by `npm run spelling` (run it again when roles, skills or `spell_en` / `spell_fr` change). `known`: words of the app. `fine`: real words that look like a known one, worked out from the dictionaries, which are development tools only. A word of 5 letters or more, in neither list, and 1 slip away from a known word (2 from 9 letters) gets a suggestion. In a French CV a missing accent counts too. Loaded only where it is shown | One row for each word, at S7.1 and on the full CV |

---

## 9. The journey engine

### 9.1 Steps as data

```ts
type StepDef = {
  id: StepId                    // 'S0.1' … 'S7.2', or a lesson 'L1' … 'L8'
  stage: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7
  kind: StepKind                // which body component to show (section 5)
  perExperience?: true          // S2.1 … S2.8 repeat for each experience
  when?: (s: CvState, exp?: Experience) => boolean    // e.g. L4 only for the first experience
  isDone: (s: CvState, exp?: Experience) => boolean
}
```

**Lessons are off for now (the user's decision, 22 Dec 2026):** people come to build a CV, so the journey goes straight to it. `LESSONS_ON` in `steps.ts` is `false`, which leaves them out of `STEPS`; `ALL_STEPS` keeps them. A CV saved on a lesson opens on the step after it. Set it to `true` to bring them back.

The order follows PRD section 5.2 exactly. When lessons are on:

| Lesson | Where |
|---|---|
| L1 | End of stage 0 |
| L2 | Start of stage 1 |
| L3 | Start of stage 2 |
| L4 | After S2.4, first experience only |
| L5 | Before the first level-up (S2.6), first experience only |
| L6 | Start of stage 3 |
| L8 | Start of stage 6 |
| L7 | Start of stage 7 |

### 9.2 Engine functions

| Function | Does |
|---|---|
| `next(state)` | Finds the first step after the cursor whose `when` is true |
| `back(state)` | Goes to the previous shown step. Never loses answers |
| `openStage(n)` | Opens a finished stage from the path (R-13). After its last step, returns to the cursor |
| `remaining(state)` | Counts the steps left in the current stage. Never a total |
| `sectionProgress(state, inside)` | In `section.ts`: steps left before the next section or chunk, how full the bar is, its pieces (R-88), and what comes next (R-80). Steps that only join after an answer are counted from the start |
| `recap(state)` | Gives `{ lastDone, next }` for the return line (R-12) |
| `canDownload(state)` | True when the CV has a name and one visible experience line (R-14) |

- **"Skip for now"** moves on without marking the step done. The step shows again on the final checklist only if it matters there (bible section 15).
- **Rounds of cards (R-20).** The first round shows 6 cards, later rounds 8 to 10, most common first. A round never repeats a card the user already sorted. From round 2, cards from the universal deck are mixed in. When the experience has a `roleId`, cards that share skills with that role move to the front, best fit first (a hands-on skill counts 3, a people skill 1, and a total under 2 is ignored); this can bring a universal card into round 1. The role also chooses the worlds (`worldGroups`): its own worlds come first (the ones the person also chose, or all of them if there is no match), then the other places chosen. So a designer in an office gets design cards before office cards. The hint and the "I'm stuck" scenes follow the same order. After the first round, `MoreTasks` lists the next cards, five at a time, to tick (R-116). The bigger later round is only for a CV saved before that.
- **"I'm stuck" (R-27)** plays the deck's 4 scenes. The cards named in the scenes move to the front of the remaining deck.
- **Level up (R-22, R-23).** It runs on up to 4 cards per experience, "Did this a lot!" cards first. It shows one row at a time, and stops at 3 chips in total or when the rows run out.

### 9.3 Points and progress (R-42 to R-49)

`economy.ts` holds pure functions, called by the store when a step finishes:

| Event | Effect |
|---|---|
| Step finished | +10 XP. Streak +1 if the last step was less than 10 minutes ago, otherwise streak = 1 (R-43) |
| Lesson finished, or skipped with "I know this" | +5 XP |
| Stage finished | +25 XP. Folio gets a fold (R-45). A short party (R-97) |
| Name typed at S1.1 | Folio moves (R-97) |
| First finished step on a new calendar day | `daysCount` +1. It never goes down (R-44) |
| "Skip for now" | Nothing: no XP, no penalty |
| Sort choice | The same +10 for the sort step whatever the choice. "Not me" counts as much as "Did this a lot!" (R-28) |

- The streak badge shows only at 3, 5 and 10. A streak that resets is never mentioned (R-43).
- XP is never taken away. There are no hearts, lives, leaderboards or boosts (R-49).
- **Calm mode** hides XP, streaks, banners and confetti, and mutes celebration sounds. The path and the growing CV stay (R-47).

### 9.5 Role kits (R-76)

A kit is written in bible section 8.7 and generated into `src/content/generated/kits.ts`. `src/lib/kits.ts` finds it from the role: `kitForRole(roleId)` for one experience, `kitOf(state)` for stage 3 (the first experience whose role has a kit).

| Where | With a kit |
|---|---|
| `rounds.ts` | Queue: "I'm stuck" cards, the kit's 5 cards, its extra cards, cards that share a hands-on skill with the role, everyday cards, then the rest of the place's cards. Round 1 has 5 cards |
| S2.5c | Same sort deck with the kit's cards, only when the role was named after sorting (S2.5b) |
| S2.4b, S2.4e, S2.4c, S2.4d | "Your skills" (R-77), `src/components/steps/your-skills.tsx`, in that order. `asksKitSkills` and `asksStrengths` in `kits.ts` decide when. Saved as `toolPicks`, `knowledge`, `canDo` (the card ID each sentence leads to) and `countOn` (at most 3), all for the person, not the job |
| Cards after S2.4c | `kitFirst` in `rounds.ts`: cards for the picked sentences, then the kit's other first cards. A pick from the kit's extra cards joins round 1 |
| S3.1 to S3.3 | Left out |
| S3.4, S3.5b | Left out when S2.4b (`toolsAnswered`) and S2.4e (`topicsAnswered`) were answered. Skipped is not answered |
| S2.4b, S2.4e, S3.4, S3.5b | One shared screen, `skill-picker.tsx`: groups of chips, all closed at first, one open at a time; an opened group scrolls clear of the Continue bar. Each group has a clay icon (`group-icons.ts`, by English name; a test checks none is missing or repeated on a screen), its name in the heading font, and two examples or the picks in small regular text. Taking a pick back also takes it off the CV |
| Search box | `src/lib/skills/search.ts`: names in the app's language, then the other language, other names from bible 10.6, one typing slip. A typed tool is saved in `ownTools` with an ID like `h.own-a`; `skillOf(state, id)` finds the name of any skill, typed ones included |
| S3.4 | `toolGroups` in `kits.ts`: the tool groups of every kit the person's jobs have, and for jobs without a kit the groups of the place (`worldGroups`, bible 10.2). Never the full list |
| S3.5b | `KnowledgeStep`. Shows only knowledge linked to a card they said yes to, and is left out when there is none |
| S3.5c, S3.5d | `ScenarioStep` with the kit's two situations |
| S2.4f, S2.4g, S3.4b, S3.5e | "Pick your best" (R-78), `pick-best.tsx` and `src/lib/skills/best.ts`. Saved as `best`. `bestOf` gives the picks the tool ladder, the signals and S3.6 work with: all of them when they fit, or else the best ones |
| S3.6 | Suggestions grouped: what you can do, what you know, how you work |
| S6.1 | `src/lib/cv/intro-fields.ts`: the kit's own intro wording (bible 14) in place of "digital", and of the kit's `world`, for that job. A saved choice follows the role, so older CVs and changed roles never keep the wrong field. For everyone, `introDuration` counts only the jobs in the chosen field, and months worked in two jobs at once count once |

Saved as `knowledge: SkillId[]` (default `[]`, so CVs saved before kits still open). To add a kit: write it in the bible and run `npm run messages`. The screens need no change.

---

## 10. Skill inference (R-24 to R-26)

The app suggests a skill only when two things the user said point to it.

### 10.1 Signals

| Source | Signal it gives |
|---|---|
| Card sorted "Did this" | **action** for each of the card's skills |
| Card sorted "Did this a lot!" | **action** + **proof** (repetition) |
| Chip with a `proof` mark | **proof** for each of the card's skills |
| Chip with `skills` | **action** for those skills |
| Superpower option picked | **tile** for its skill |
| "Yes, for real" after a superpower (CVs from before R-125) | **action** for its skill |
| Tool ladder "I can do it on my own" | **action** |
| Tool ladder "I've shown someone else how" | **action** + **proof** (responsibility) |
| Tool ladder "I've tried it with help" | **basics** (never counted) |
| Knowledge tapped at S3.5b | **tile** |
| The same knowledge, with a yes to a linked task card | **action** |
| "I can…" sentence (S2.4c) or people skill (S2.4d) picked | **tile** |

### 10.2 The rule

```ts
suggest(skill) = signals(skill) >= 2 && actions(skill) >= 1      // basics never count
```

- A superpower tile alone is never enough. Two tiles still have no action (R-24).
- Signals are **worked out each time** from the saved answers. They are never stored, so they can't get out of step.
- **Direct claims skip the rule.** A tool the user rated "on my own" or "shown someone" goes on the list as their own choice. The rule only controls what the app *suggests*.

### 10.3 Where suggestions appear

- **Skills found (S2.7).** `foundSkills`: skills from this experience's cards and chips that pass the rule, using all signals so far. At most 6, most signals first. One already added stays, ticked, unless an earlier experience showed it. If none pass: `no_skill_yet`.
- **Each skill** is one row with a tick (`skill-ticks.tsx`, R-102). Under the name stands a reason from `skillReasons`: the CV line of a card that shows the skill, in the app language, or else the person's answer to a situation, a tool level or a sentence they picked. Two skills get different reasons when they can. No tick saves nothing, so the skill comes back at S3.6.
- **Skill list (S3.6).** Added skills, passing skills not yet decided, and directly claimed tools. The CV holds as many as `skillsMax` says (R-78), and the user orders them by grabbing a card or with "Move up" and "Move down" (`swap-list.tsx`), each among its own type.
- **Intro skills (stage 6)** start with the first 3 tools and topics on the CV, without the ones marked "basics" (R-123). The user can swap them.

---

## 11. The CV model

### 11.1 `toCvView(state, lang, market)`

It returns plain data that the preview, the PDF and the plain text all read (R-60):

```ts
type CvView = {
  lang: 'en' | 'fr'; langTag: 'en-CA' | 'en-US' | 'fr-CA' | 'fr-FR'; paper: 'LETTER' | 'A4'   // R-54
  name: string; contactLine: string                                              // "Montréal, QC | 514-… | …"
  sections: Array<{ id: SectionId; heading: string; entries: Entry[] }>          // only those with content
  outline: Array<{ id: SectionId; heading: string }>                              // all of them, in order, for the CV map
}
type Entry = { title: string; subtitle: string; bullets: string[] }   // subtitle = "Place | dates"
```

- **Section order** follows PRD section 10.1. Education moves to the top when there is no paid job or fewer than 2 experiences.
- **Inside a section:** most recent first. Current experiences come first.
- **Experience lines:** cards sorted "Did this" or "a lot", not hidden, "a lot" first, then the user's order. At most 4 per experience (R-23).
- **Title:** the role in the CV language, in the chosen French form (R-40), or the typed title. A typed title with no version in the CV language shows a soft marker in the preview and the offer `typed_other_lang` (R-39). It is never marked in the PDF.
- **Skills:** up to three lines, "Tools and practical skills:", "Knowledge:" (role kits only) and "Personal skills:" (bible 10.4, R-89). In French, skill names start in lowercase inside the line unless they are proper names.
- **Languages:** shown when there is more than one. **Certifications:** shown when there is any.
- **Empty CV:** the preview shows soft grey example lines where content will go (R-07). They never reach the PDF or the plain text.

**The CV map (R-79, added 25 Dec 2026):** `src/lib/cv/parts.ts` says which part each question fills (`partOf`) and how every part stands (`cvParts`: here, filled, done, note). `cv-map.tsx` draws it from the same `CvView`, so its order is always the order of the PDF. Beside a question it is brief: the lit part in full, the others in a line or two. The panel scrolls to the lit part; the page never moves. The light and the "You are here" marker sit at the measured place of the lit part and slide there (no sliding or pop with reduced motion or calm mode). Between questions the marker stands still: a constant nudge was too distracting (the user, 25 Dec 2026). `progress` fills the circle: the share of that part's questions already passed. A hidden live line reads "On your CV: Skills" only when the part changes. `visitPart` opens an earlier part and comes back (R-13).

### 11.2 Dates (R-55)

`formatRange(start, end, current, lang, market)` uses the month names and patterns in bible section 17:

| Case | English | Québec French | France French |
|---|---|---|---|
| Finished | January 2024 – December 2025 | Janvier 2024 à décembre 2025 | Janvier 2024 – Décembre 2025 |
| Current | January 2024 – Present | Depuis janvier 2024 | Depuis janvier 2024 |
| No month | 2023 – 2024 | 2023 à 2024 | 2023 – 2024 |

### 11.3 French typography (R-38)

The CV follows the market exactly. The app's own screens use one style for both markets (the Canada column), because the app language is not tied to a market.

| Before | Canada (Québec) | France |
|---|---|---|
| `:` | no-break space (U+00A0) | no-break space (U+00A0) |
| `;` `!` `?` | no space | narrow no-break space (U+202F) |
| inside `«  »` | no-break space | narrow no-break space |
| thousands, as in "1 000" | no-break space | narrow no-break space |

Content is written with ordinary spaces. `frTypography(text, market)` swaps them in one pass. Tests run it on every line.

### 11.4 Two languages on screen (R-31)

When the CV language differs from the app language, each line in the preview shows its meaning in the app language underneath, in small muted text. It is built from the same choices with the app language. Each block has the right `lang` attribute (`lang="fr-CA"` and so on), so screen readers pronounce it properly.

---

## 12. PDF and plain text

### 12.1 Making the PDF (R-52 to R-57)

- **Loaded on demand.** `await import('@react-pdf/renderer')` runs when the user first presses Download, or quietly once they reach stage 7. The first page load never pays for it.
- **Fonts.** Inter Regular and SemiBold, static TTF files served from `/fonts` and embedded in the PDF (`Font.register`). Inter is under the SIL Open Font License. If the glyph test (12.3) fails, we switch to the built-in Helvetica and replace narrow no-break spaces with ordinary no-break spaces.
- **No word splitting:** `Font.registerHyphenationCallback(word => [word])` (R-53).
- **Layout:** one column; text only; no tables, icons, photos, bars or stars; contact details in the page body, never in `fixed` headers or footers (R-52).

| Part | Style |
|---|---|
| Page | Letter (612 × 792 pt) for Canada and the United States; A4 (595 × 842 pt) for France and elsewhere. Margins 54 pt (0.75 in) |
| Name | 22 pt, SemiBold |
| Contact line | 10 pt, muted ink |
| Section heading | 13 pt, SemiBold, 0.75 pt rule under it, 14 pt space above |
| Entry title | 11 pt, SemiBold |
| Subtitle (place, dates) | 10 pt, muted ink |
| Bullet line | 10.5 pt, line height 1.35, "•" with a 12 pt hanging indent |
| Colours | Ink #2B2140 for text, #6B6080 for muted text, #8C81A3 for rules |

- **Document details:** title "Amina Diallo – CV", author = name, subject "CV" (both say "Resume" in English for the United States: `view.doc`), creator and producer "Petit Pas", language = `langTag` (R-53). **Check at T-39** that react-pdf's `Document` writes the language, and confirm it with the PDF test.
- **Page count (R-57):** a hidden render-callback text (`render={({ totalPages }) => …}`) reports the page count after each build. The preview shows it, with the kind tip `page_count_over` above one page. Download is never blocked.
- **File name (R-56):** `Amina-Diallo-CV-FR.pdf`. Accents are removed (NFD normalization), spaces become hyphens, and other characters are dropped. If the name is empty, the file is `CV-EN.pdf`.
- **Download:** `pdf(doc).toBlob()`, then a temporary link with `download`. The link is freed after a minute. If the browser ignores `download` (old iOS), the PDF opens in a new tab.

### 12.2 Plain text (R-58)

`toPlainText(view)` reads the same model:

```
AMINA DIALLO
Montréal, QC | 514-555-0123 | amina.diallo@example.com

PROFILE
1 to 2 years of customer service experience in shops, cafés and restaurants. …

WORK EXPERIENCE
Barista
Café du Coin, Montréal | June 2024 – Present
- Serve 50 to 100 customers a day on weekends
```

Headings use `toLocaleUpperCase(lang)`. Bullets are "- ", which pastes safely into job forms. Copying uses `navigator.clipboard.writeText()`. If that fails, a dialog shows the text already selected.

### 12.3 What the PDF tests prove

Run on PDFs downloaded by Playwright, read back with `pdfjs-dist` (T-47):

- Every word of the CV model comes back **as text, in reading order**, for EN, Québec FR and France FR.
- Accents, « », ’ and the dash come back exactly. No word is split at a line end.
- Words with "fi", "fl" and "ff" ("office", « fiabilité », "Profile") come back whole. This catches font ligatures that break job-site software.
- The fonts are embedded. The title, author and language are set.
- The page size matches the market, and the page count matches the preview.
- Every character used in content exists in the font (glyph test, in Vitest with the font file).

---

## 13. Languages in the code

- **next-intl setup:** `routing.ts` (`locales: ['en', 'fr']`, `defaultLocale: 'en'`, `localePrefix: 'always'`), `request.ts` (loads `messages/<locale>.json`), `navigation.ts` (locale-aware `Link` and `useRouter`).
- **Message groups:** `common`, `folio`, `notices`, `steps`, `lessons.ui`, `game`, `cv`, `about`. Plurals use ICU: `{n, plural, one {…} other {…}}`.
- **Market words:** `useMarketT()` (section 6.2). Content files use `pick(t, lang, market)`.
- **Two languages at once:** the app's UI follows `uiLocale`. The CV preview, PDF and plain text follow `cvLocale`. Any block in the other language gets its own `lang` attribute.
- **French screen typography:** the build step that loads messages runs the Canada column of `frTypography` over French UI text (section 11.3).
- **"vous" (R-41) and tone (R-08):** reviewed by people in the content report. Not testable by code.

---

## 14. Motion

`MotionConfig reducedMotion` follows the in-app setting: "system" maps to `"user"` (follow the device), and "reduced" maps to `"always"`. Motion's own default is `"never"`, so we always set it (R-70). With reduced motion, Motion turns off movement and keeps fades.

**Tokens:** fast 120 ms · base 200 ms · slow 320 ms · easing `cubic-bezier(0.2, 0.8, 0.2, 1)` · spring `{ stiffness: 380, damping: 30 }`.

| Moment | Full motion | Reduced motion | Sound cue |
|---|---|---|---|
| Step change | New step slides 24 px and fades in, 200 ms | Fade, 150 ms | — |
| Button press | Moves down 2 px as its 4 px edge shrinks, 80 ms | Same (tiny, not a movement effect) | tap |
| Sort: dragging a card | Card follows the finger and tilts with it (x ÷ 20, at most ±12°). Pile labels with words and icons appear after 60 px | No drag. The three buttons only | — |
| Sort: deciding | Decided past 120 px or faster than 600 px/s sideways. Up past 100 px, or faster than 600 px/s upward, means "a lot". The card flies to its pile in 300 ms and the next card grows from 96% | Fade out, fade in | notMe · did · lots |
| Answer written on the CV (R-85, R-109, R-110) | A copy flies to the lit part of the CV, 650 ms, then that part lights up, 700 ms (`src/components/cv/fly-to-cv.ts`, Web Animations, transform and opacity only). `flyToCv(from, place)`: in the live panel a card lands on the tab, the tasks it leads to, the skills, or the lit line (`data-land`). In the sort deck this replaces the pile for "did" and "lots" | The light only. Calm mode: nothing | — |
| Undo | The card springs back from its pile | Fade in | undo |
| Chip picked | Chip pops (scale 1 → 1.06 → 1, 160 ms). Its words travel into the line (shared `layoutId`), 280 ms spring | Colour change. Words fade into the line | chip1 · chip2 · chip3 |
| Line lands in the CV | Amber highlight fades over 1.2 s. The preview scrolls to the line | Highlight only, no scroll animation | lineLands |
| Flip | `rotateY` 0 → 180°, 450 ms, perspective 1000 px, `backfaceVisibility: hidden` | **Split card:** both faces shown, front above back, with a fade | flip |
| Not quite | Amber panel rises 12 px and fades in, 180 ms. Never a shake | Fade | notQuite |
| XP | "+10" floats up 16 px and fades, 700 ms | Fade | — |
| Streak at 3, 5, 10 | Badge pops in with a spring | Fade | streak |
| Stage done | Folio gains a fold: a coloured layer unfolds from a corner, 400 ms spring | Fade | sectionDone |
| Section finished | `section-party.tsx`, about 2.7 s, in place of the question (R-97). Transforms and opacity only | A still Folio, 1.5 s, fade | Yes |
| CV ready | Confetti once, under 2 s (`canvas-confetti`, about 80 pieces, `disableForReducedMotion: true`). Folio folds into a bird, 600 ms | No confetti. The bird fades in | cvReady |

- **Calm mode** removes XP floats, streaks, banners and confetti (R-47, R-48).
- **Keyboard shortcuts for the deck** work only while the deck has focus: ← Not me, → Did this, ↑ Did this a lot!, U Undo (R-19, R-21). The three big buttons are always on screen. Undo is over the card but not part of it, so it stays still while the card is dragged.

---

## 15. Sound (R-50, R-51)

All sounds are made in the browser with the Web Audio API. There are no audio files.

- **Engine:** one `AudioContext`, created on the first sound after the user switches sound on (a click, so browsers allow it). Chain: each cue → master gain (volume × 0.5) → compressor → speakers.
- **Off at first visit.** When sound is off, no `AudioContext` is created at all.
- **Throttle:** the same cue never plays twice within 40 ms.
- **Calm mode** mutes the celebration cues: streak, sectionDone, cvReady.
- **Never a buzzer:** only sine and triangle waves, and filtered noise. No square or sawtooth waves, no low harsh tones.
- **Envelope:** 5 ms attack, then exponential fade, unless the table says otherwise.

| Cue | Recipe | Length | Gain |
|---|---|---|---|
| tap | White noise through a band-pass filter at 1800 Hz | 18 ms | 0.18 |
| select | Triangle wave gliding 660 → 740 Hz | 70 ms | 0.20 |
| chip1, chip2, chip3 | Sine E5 (659 Hz), G5 (784 Hz), B5 (988 Hz): rising as more chips are picked | 90 ms | 0.20 |
| notMe | Soft sine "tock" at 440 Hz. Neutral, not sad | 60 ms | 0.12 |
| did | Triangle C5 (523 Hz) then E5 (659 Hz) | 2 × 70 ms | 0.18 |
| lots | Two quick pops (sine 880 Hz with a fast pitch drop), 50 ms apart | 120 ms | 0.18 |
| flip | Noise through a band-pass filter sweeping 600 → 2400 Hz | 220 ms | 0.15 |
| lineLands | Chime: sine C6 (1047 Hz), then E6 (1319 Hz) 90 ms later | 270 ms | 0.18 |
| notQuite | Warm sine pair, 220 + 330 Hz, 20 ms attack | 220 ms | 0.12 |
| sectionDone | Triangle C5, D5, E5, G5, 90 ms apart | 450 ms | 0.18 |
| cvReady | C5, E5, G5, then C6 held 600 ms with gentle vibrato (5.5 Hz) | 1 s | 0.20 |
| undo | The select glide in reverse, 740 → 660 Hz | 70 ms | 0.20 |
| streak | Soft sparkle: sine G6 (1568 Hz), three quick taps | 180 ms | 0.10 |

The developer page `/en/lab` (development builds only, or with `PETIT_PAS_LAB=1`) plays every cue, for tuning at CP3. It also shows the fonts, colours, parts and Folio.

---

## 16. Accessibility (R-68 to R-74)

Target: WCAG 2.2 level AA (R-68).

**Keyboard (R-69)**

| Where | Keys |
|---|---|
| Everywhere | Tab and Shift+Tab move. Enter or Space presses. Esc closes dialogs and sheets. A skip link comes first |
| Sort deck (with focus) | ← Not me · → Did this · ↑ Did this a lot! · U Undo |
| Chip rows | Tab to a chip, Space to press it. Pressing another chip in a one-choice row moves the choice |
| Path | Tab to a finished stage, Enter opens it |
| Lists you can reorder | "Move up" and "Move down" buttons, never drag-only |

**Screen readers (R-72)**

| Part | How it is built |
|---|---|
| Step change | Focus moves to the step's question heading (`tabIndex={-1}`), after the transition |
| Sort deck | Each card is an `article` named "Card 3 of 6". After a choice, a polite live message: "Did this. 4 cards to go." |
| Chip rows | `role="group"` named by the question. Chips are buttons with `aria-pressed` |
| Live CV line | A polite live region reads the updated line, 400 ms after the last tap |
| New CV line | "Added to your CV: …" in a polite live region |
| Flip card | The hidden face gets `inert` and `aria-hidden="true"`. Focus moves to the face now shown |
| Path | `nav` named "Your path", stages in a list, the current one with `aria-current="step"` |
| Dialogs and sheets | shadcn (Radix) dialogs: focus stays inside, Esc closes, focus returns where it was |
| Notices and lesson feedback | `role="status"` |
| Folio | Decorative (`aria-hidden`). The speech bubble is real text |

**More rules**

- **Never colour alone (R-74):** piles, pressed chips and lesson feedback always have words and an icon (✓, a pile icon). Pressed chips also get a thicker border, so they still show in Windows high-contrast mode (`forced-colors`).
- **Targets (R-71):** every control is at least 48 × 48 px. Main buttons are 56 px tall.
- **Small screens and zoom (R-73):** works from 320 px wide and at 200% text zoom. We use `rem` units and no fixed heights. The card width is `min(92vw, 420px)`.
- **Focus ring:** 3 px violet (#6C3BEA), 2 px offset. Contrast with paper is 5.81:1.
- **Automatic checks:** axe runs on every stage in Playwright, with no violations allowed for WCAG A and AA (T-44).

---

## 17. Design tokens

*Changed 22 Dec 2026 at the user's request: the light "paper" look became a dark "night sky" look modelled on Discord's website (UXKIN design system and Mobbin screens). Second pass the same day: Discord-like fonts, no outlines (colour and shadow instead), and a gradient panel per stage. The old values are in git history.*

Tokens live in `src/styles/globals.css` with Tailwind v4's `@theme`. The page is dark; light things (the CV paper, "Not quite" and "Nice" panels, stage dots, pile stamps) sit inside an `on-light` scope (`@utility on-light`), which switches the scoped colours below to their light values. Scoped colours are plain values, not `var()`, so a scope can override them.

```css
@theme {
  /* fixed */
  --color-ink: #2b2140;  --color-paper: #fff9f0;  --color-night: #0e0f2d;
  --color-blurple: #5865f2;  --color-blurple-dark: #3442d9;  --color-blurple-soft: #8891f2;
  --color-cerulean: #00b0f4;  --color-fog: #babcd9;
  --color-sunny: #ffc93c;  --color-mint: #3ddc97;  --color-sky: #62c6ff;  --color-coral: #ff8a73;
  --color-amber: #ffe9b0;  --color-lilac: #c9b8ff;  --color-peach: #ffc6a8;  (+ tints)
  /* scoped: dark value here, light value in on-light */
  --color-background: #0e0f2d / #fff9f0;   --color-foreground: #ffffff / #2b2140;
  --color-card: #1f2257 / #ffffff;         --color-muted-foreground: #babcd9 / #6b6080;
  --color-primary: #5865f2 / #6c3bea;      --color-secondary: #ffffff (text #23272a);
  --color-accent: #2b2f72 / #fff0c2;
  --color-line: #7378b8 / #8c81a3;         --color-ring: #00b0f4 / #6c3bea;
  --radius-control: 12px;  --radius-card: 16px;  --radius-panel: 24px;  --radius-pill: 999px;
}
```

**Roles, after Discord:** Blurple only for the main action and selected choices (with a soft Blurple glow). Secondary actions are white with dark text. Body text is Fog, headings white. **No outlines.** A tappable surface is a lighter night-blue fill with a faint top light and a soft dark shadow (`--shadow-raise`); it rises on hover (`--shadow-lift`) and sinks on press. Floating panels use `--shadow-float`. Text fields are a sunken dark well with an inner shadow (`.field`), with their visible label right above; no underline (the user's request, 22 Dec 2026). **Years are picked from a grid** (`YearPicker`): a raised button opens 12 years at a time, with buttons for earlier and later years, instead of a long native list. Buttons with text need no boundary under 1.4.11; the focus ring stays. Tailwind's default palette is removed (`--color-*: initial`), so no red class exists at all. **"Destructive" is white on the dark page and ink in a light scope, never red** (R-09).

**Contrast, computed from the tokens** (WCAG AA needs 4.5:1 for text, 3:1 for borders and icons):

| Pair (night page) | Ratio | Pair (light patch) | Ratio |
|---|---|---|---|
| White on night | 18.67 | Ink on paper | 14.39 |
| White on card | 16.01 | Ink on sunny / mint / sky / coral | 9.81 / 8.52 / 7.92 / 6.55 |
| Fog on night / card | 10.03 / 8.60 | Ink on amber ("Not quite" panel) | 12.58 |
| White on Blurple (main button) | 4.61 | Muted on amber | 4.86 |
| Dark text on white (secondary) | 15.05 | Violet on white | 6.08 |
| Fog on night | 10.03 | Line on white | 3.63 |
| Cerulean focus ring on night | 7.57 | | |

A unit test recomputes these from the CSS file, for both scopes, so a token change can't silently break contrast (T-05).

**Stage panels:** each step's question sits on its stage's own gradient (`.stage-0` to `.stage-7`, `.bubble-stage`, which also draws the bubble's pointer from the same gradient), like Discord's feature cards.

**The path (changed 22 Dec 2026 at the user's request):** three looks only, so progress reads at a glance. Done: Blurple with a tick. Here: white with its number, a Blurple glow and a slow pulse (none with reduced motion or calm mode). Ahead: dim with its number. The line between two dots fills with Blurple once the first is done. Under the path, "Step 3 of 8" (`path_count`) sits above the stage name; on wide screens each dot shows its stage name on hover or keyboard focus. All dots are the same size, so the gaps stay equal. Folio peeks over the top edge of the panel, as Discord's characters overlap their cards. White text on every gradient stop is at least 4.5:1 (tested).

**One job per screen (22 Dec 2026, the user's request, after Duolingo's onboarding):** the busy home screen became three calm ones. Start: a picture, one sentence, one main button, the two languages at the foot. Hello: Folio and one speech bubble, with the privacy line and Continue in a bar. Roadmap: only the road and its bar. Main actions are the only Blurple surface on the start and hello screens. The full CV link moved to the menu; the welcome sound switch went, as the header button does the same.

**The roadmap (added 22 Dec 2026, redrawn the same day after the user's Brilliant reference):** its own screen (`/path`) shows the eight stages as round 3D platforms in two tidy columns, names on the right, no line between them (`roadmap.tsx`). Every stop uses the same fixed box, so platforms and icons line up; sizes follow the width of the road (`cqw`). Done: Blurple with a tick. Here: a white platform, its icon floating in a beam of light. Ahead: dim. Every stop can be tapped: it gets a ring, its icon hops, and a panel opens right under it (`StopPanel`, R-91): what the stage is (`about_0` to `about_7`), then two to four small steps, each an icon and a name (messages `road`, `ROAD_ICONS`). A small step is a button that shows one example on a piece of paper (`SmallStep`, R-92, messages `road_more`). `tests/unit/road.test.ts` checks that the example is what the app writes. A finished stage adds "Look again" (R-13), one already reached "Open this step". One stop is open at a time, and tapping it again closes it. The stop stays under the finger when another panel closes above it. The bar at the foot (`NextStepBar`) always leads to the next step. The page opens with the next step open and in view. No movement with reduced motion or calm mode. During questions the small path stays, with a "Your path" button back to the roadmap. No leaderboard, hearts or timers.

**Icons and flags (added 22 Dec 2026):** `components/icons/clay-icon.tsx` holds small clay icons drawn in code like Folio: one per stage (`stage-icons.ts`), plus experience kinds and work worlds. `flag.tsx` holds five flags. All are decoration (`aria-hidden`), always beside a word, and never on the CV (R-52). A flag stands for a place, not a language, so: English = United Kingdom; French = Québec, or France when the person applies in France or somewhere else (the same rule as the wording). The "languages you speak" step has no flags: many languages belong to several countries, and some to none.

**Background:** a fixed Blurple glow at the top of the page, drawn with a CSS gradient. Nothing moves. Calm mode (R-47) removes it. The few dots for stars were removed on 29 Dec 2026 at the user's request (R-96).

**Stage colours** (PRD 5.2), on the path dots inside `on-light`: 0 white · 1 sky · 2 coral · 3 mint · 4 sunny · 5 lilac · 6 peach · 7 mint tint.

**Type and shapes**

| Item | Value |
|---|---|
| Body text | 18 px, line height 1.5 |
| Step question | 36 px where there is room, 32 px in a narrower column, 30 px on windows under 860 px high (`mid`), 24 px under 760 px (`short`) and on phones, 20 px under 640 px high (`tiny`) or on the narrowest phones. Over 60 characters: 30 px at most. The section name above it is always smaller |
| Small text | 15 px, never smaller |
| Buttons | No outline, radius 12 px, 48 px tall at least (56 px for main buttons). Main: Blurple with a glow, white text. Secondary: white, dark text. "Outline" variant: a raised night-blue surface |
| Cards | Night-blue surface (card), radius 16 px, soft shadow, no outline. Feature panels 24 px |
| Display titles | Class `display`: Archivo at its widest (wdth 125), weight 900, italic, all capitals, -0.01em tracking, line height 0.92, like Discord's ABC Ginto Nord. Only for short titles (the welcome "Petit Pas", page titles, the header name) |
| Headings and step questions | Archivo, wdth 112, weight 800, upright, sentence case: the same family as the titles, but long questions stay readable for our audience |
| Spacing | Tailwind's 4 px scale |
| Breakpoints | Tailwind defaults. The left menu and the CV beside the question appear at `lg` (1024 px); the CV is wider from `xl` (1280 px) |
| App font | **Changed 22 Dec 2026 to match Discord:** Figtree for text (stand-in for gg sans) and Archivo for headings (stand-in for ABC Ginto Nord; Discord's fonts are not free to use). Both loaded with `next/font`, which copies the files into the site, so there is no request to Google at runtime (R-62). The CP3 choice (Fredoka and Nunito) stays only on `/lab` |

---

## 18. Folio, the mascot

- **One React SVG component:** `<Folio mood folds bird size />`. Sizes 64, 96 or 128 px.
- **Body:** a chunky, rounded paper page with a soft folded top corner, little feet and arms. Two glossy oval eyes, a mouth, and blurred coral cheeks.
- **Look (changed 22 Dec 2026 at the user's request):** a smooth 3D "clay toy" style with no outline, to match the shadow-and-contrast look of section 17. The depth comes only from SVG gradients and filters inside the same component (a light top left, a darker rim bottom right, a glossy highlight, a soft ground shadow), so it stays one small vector file, every mood and fold still works, and nothing is loaded from outside.
- **Moods:** `hello` (waving), `thinking` (eyes up, small round mouth), `happy` (smiling closed eyes), `proud` (big smile), `cosy` (half-closed eyes, soft smile). **There is no sad, angry or disappointed mood in the code at all**, so it can never appear (R-10).
- **Folds (R-45):** one coloured triangle per finished stage, in stage colours (sky, coral, mint, sunny, lilac, peach), added in a fixed order.
- **Bird:** at stage 7, a separate origami-bird drawing with the same face, each paper piece shaded on its own so the folds show without outlines.
- **Still (changed 29 Dec 2026, R-96):** Folio rests on one frame of the pose. `celebrate` plays the pose for about 2.4 seconds, once, then Folio stands still. `StepFrame` passes it on as `achieved`. Never with reduced motion.
- **Speech bubble:** real text next to Folio, from `messages/*.json`.

---

## 19. Testing

| Layer | Tool | What it checks | Task |
|---|---|---|---|
| Content | Vitest + zod | Schemas, EN/FR parity, links between IDs, deck sizes, scenes, every chip combination (section 7.6) | T-24 |
| Logic | Vitest | Pattern filling, `joinList`, French typography, dates, inference rule, journey engine, economy, CV order, migrations, file names, contrast | T-25 to T-27, T-38 |
| Glyphs | Vitest + font file | Every character in content exists in the PDF font | T-39 |
| Journey | Playwright | Full run in EN and FR; Canada and France; desktop and phone sizes (down to 320 px) | T-46 |
| Keyboard only | Playwright | The full journey with no mouse | T-46 |
| Reduced motion | Playwright (`reducedMotion: 'reduce'`) | Split card, no confetti, everything still works | T-46 |
| Storage | Playwright | Blocked storage, full storage, broken data, two tabs, Save and Open a copy, Erase | T-46 |
| Language | Playwright | Switching app language keeps data. Switching CV language rebuilds every line | T-46 |
| PDF | Playwright + pdfjs-dist | Section 12.3 | T-47 |
| Accessibility | @axe-core/playwright | No WCAG A or AA violations on any stage | T-44 |
| Network | Playwright | No request leaves the site during a full run (R-62) | T-46 |
| Speed | Lighthouse (manual at CP4) | Section 20 | T-48 |

GitHub Actions runs `typecheck`, `lint`, `test` and `build` on every push. Playwright runs on pull requests and before each checkpoint.

---

## 20. Performance

| Measure | Budget |
|---|---|
| JavaScript on first load, compressed | At most 180 KB, not counting the PDF code |
| PDF code | Its own chunk, loaded on demand (section 12.1) |
| Lighthouse on a phone profile | Performance 90 or more, Accessibility 95 or more |
| Response to a tap | Visible feedback within 100 ms |
| Images | SVG only. No photos |

---

## 21. Errors

- **Each step** sits inside a React error boundary. If a step breaks: "Something went wrong on this step. Your CV is safe." with "Try again" and "Skip for now".
- **Whole page:** `error.tsx` with the same message and a link back to the journey.
- **Saved data** problems follow section 8.3. **PDF** problems: "We couldn't make the PDF this time. Try again, or copy your CV as plain text."
- **No error reporting service.** Nothing leaves the device (R-62).

---

## 22. Deployment and security

- **GitHub:** a new repository. Default branch `main`. Pull requests for each larger task.
- **Vercel:** connected to the GitHub repository. Each pull request gets a preview link; `main` goes to production. Node version set to match local (22 or 24). **No Vercel Analytics or Speed Insights** (R-62).
- **Security headers** (set in `next.config.ts`, production only):

| Header | Value |
|---|---|
| Content-Security-Policy | `default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` |
| Referrer-Policy | `no-referrer` |
| X-Content-Type-Options | `nosniff` |
| Permissions-Policy | `camera=(), microphone=(), geolocation=()` |

- **Why `'unsafe-inline'` for scripts:** static Next pages carry small inline start-up scripts. Per-request nonces need a server, which a static site doesn't have. The real protection here is `connect-src 'self'`: the page cannot send anything to another site, which enforces R-62. The app also never shows HTML from users.
- **Why `'wasm-unsafe-eval'`:** react-pdf's layout engine may use WebAssembly. **Check at T-39:** run the PDF test with this policy, and remove the keyword if the PDF works without it.

---

## 23. Traceability: rule → design → task

| Rules | What | SDD section | Tasks |
|---|---|---|---|
| R-01 to R-05 | Screen rules: one decision, under 60 s, ways out, no timers, small numbers | 5, 9.2 | T-10, T-27 |
| R-06 | Typing only where needed | 8.1 | T-28, T-30 |
| R-07 | Preview never blank | 11.1 | T-37 |
| R-08, R-41 | Tone, « vous » | Bible 1; 13 | T-21, T-24 |
| R-09 | No red | 17 | T-05, T-29 |
| R-10 | Folio never sad | 18 | T-07 |
| R-11 | Leaving is safe | 8.4 | T-26 |
| R-12, R-13 | Return recap; stage order and reopening | 9.2 | T-27 |
| R-14 | Download early | 9.2, 12 | T-39, T-40 |
| R-15, R-16 | Lessons | 6.1, 9.1 | T-29 |
| R-17 | Intro last | 9.1 | T-36 |
| R-18 | Loop order | 9.1 | T-30 to T-33 |
| R-19, R-21 | Three sort buttons, shortcuts, undo | 14, 16 | T-31 |
| R-20, R-27 | Rounds; "I'm stuck" | 9.2 | T-31 |
| R-22, R-23 | Level up (3 chips); 4 lines, hide and move | 7, 9.2, 11.1 | T-32, T-37 |
| R-24 to R-26 | Two-signal rule; user's yes; "Not sure it counts" | 10 | T-33 |
| R-28 | Points don't reward bigger claims | 9.3 | T-38 |
| R-29 | Ranges, "I don't know" | 7.6 | T-24 |
| R-30 | Behaviour ladders | 8.1, 10.1 | T-34, T-35 |
| R-31 | Meaning lines in the app language | 11.4 | T-37 |
| R-32, R-33 | Separate settings; CV language rebuild | 1, 8.1 | T-08, T-37, T-46 |
| R-34 | EN/FR parity breaks the build | 6.2, 19 | T-24 |
| R-35, R-36 | No French gluing; nouns of action | 7 | T-24, T-25 |
| R-37 | Market wording | 6.1, 6.2 | T-20 |
| R-38 | French punctuation | 11.3 | T-25 |
| R-39 | Typed text | 7.5, 8.8, 11.1 | T-37 |
| R-40 | Feminine or masculine job titles | 6.1, 11.1 | T-30 |
| R-42 to R-46, R-49 | XP, streak, days, folds, milestones, no dark patterns | 9.3 | T-38 |
| R-47, R-48 | Calm mode; confetti | 9.3, 14, 15 | T-38 |
| R-50, R-51 | Sound | 15 | T-09 |
| R-52 to R-54 | ATS-safe PDF, real text, paper size | 12.1 | T-39, T-47 |
| R-55 | Dates | 11.2 | T-25 |
| R-56, R-57 | File name; page count | 12.1 | T-39 |
| R-58 | Plain text | 12.2 | T-40 |
| R-59 | No sensitive data, insurance number warning | 8.1, 8.8 | T-28 |
| R-60 | One CV model | 1, 11.1 | T-37, T-47 |
| R-61, R-67 | Save every tap; versions and safe loading | 8.3, 8.4 | T-26 |
| R-62 | No tracking or third-party requests | 4, 17, 21, 22 | T-43, T-46, T-62 |
| R-63, R-64 | Save a copy, Open a copy, Erase | 8.6 | T-41 |
| R-65, R-66 | Storage problems; two tabs | 8.5, 8.7 | T-26, T-46 |
| R-68, R-69, R-72, R-74 | WCAG AA, keyboard, screen readers, not colour alone | 16 | T-44, T-46 |
| R-70 | Reduced motion | 14 | T-10, T-46 |
| R-71, R-73 | Target size; 320 px and zoom | 16, 17 | T-06, T-45 |
| R-75 | Credits | Bible 16 | T-43 |
| R-76 | Role kits | 9.5, 10.1 | After CP5 |
| R-79 | The CV map | 5, 11.1 | After CP5 |

---

## 24. Changes made while building CP4 (for review)

Where the build differs from the sections above, and why. Each one is listed in the CP4 review.

| Area | The plan said | What was built | Why |
|---|---|---|---|
| 12.1 Fonts | Inter as static TTF | Inter Regular and SemiBold as WOFF in `public/fonts`, copied from `@fontsource/inter` 5.3.2 (OFL 1.1, new devDependency) | No official static TTF in a package; react-pdf's fontkit reads WOFF. The glyph test (12.3) passes |
| 12.1 Line height | `lineHeight: 1.35` | `lineHeight: '14pt'` (= 10.5 × 1.35) | react-pdf reads a bare 1.35 as a much larger gap: lines were 24 pt apart and a normal CV ran to 2 pages |
| 12.1 Page breaks | `minPresenceAhead` on headings | Each heading is grouped with its first item (`wrap={false}`); no extra gap after a section's last entry | `minPresenceAhead` still left "Certifications" alone at the foot of page 1 |
| 12.1 Language | Check at T-39 | Checked: the PDF's `Language` is `en-CA`, `fr-CA` or `fr-FR` (PDF test) | — |
| 22 CSP | `connect-src 'self'` | `connect-src 'self' data:` | react-pdf loads its built-in WebAssembly from a `data:` address with `fetch`. A `data:` address never leaves the device, so R-62 still holds (the browser test checks no request goes to another site) |
| 22 CSP | Remove `'wasm-unsafe-eval'` if the PDF works without it | Kept | Without it the PDF download fails (checked at T-39) |
| 7, 10 Content model | One chip per row; 3 rows | `formsEn` / `formsFr` on chips; multi-choice rows; up to 4 rows a card and 6 chips a row; level-up still stops at 3 chips in total (R-22) | Needed to copy the bible's cards faithfully |
| 9 Path map | 8 stops in one row | On narrow phones the row scrolls sideways, centred on the current stage | Eight 48 px stops don't fit in 320–375 px; the page must never scroll sideways (WCAG 1.4.10) |
| 16 Focus | — | `scroll-padding` on the page, so focused items are never hidden under the sticky header or bottom bar | WCAG 2.2, 2.4.11 |
| 8.6 Erase | Go back to the start | A full reload to the welcome page | A client-side move could be cancelled by the journey's address update |
| 11 Intro | — | "Try another wording" keeps the field chosen at S6.1 and swaps the two strengths | Cycling to a field the user did not pick was surprising |
| 13 Certificates | — | A year shows as "Name (2024)" | The bible gives no format |
| 17 Look | Light "paper" theme | Dark "night sky" theme after Discord's website: night page, Blurple main action, white secondary, Fog body text, flat surfaces, capital display titles | The user's request on 22 Dec 2026, with the Discord DESIGN.md from UXKIN. Second pass at the user's request: Archivo (widest, heaviest, italic capitals) and Figtree in place of Fredoka and Nunito, no outlines (fill and shadow instead), a gradient panel per stage. Discord's own fonts are not free to use. Folio redrawn as a soft 3D clay toy to match (section 18). The PDF does not change |
| 5, 17 Question screens | Top bar, eight numbered circles, question banner with Folio on its corner | Left menu, one slim progress bar with the back arrow, Folio beside the question in a speech bubble | The user's request on 22 Dec 2026: menu on the left, less empty space, clearer hierarchy |
| 17 Home screen | One welcome screen | Three simple screens (start, hello, roadmap), clay icons on choices, flags beside the app language, CV language and country | The user's request on 22 Dec 2026, inspired by Duolingo and Brilliant, with our own drawings |
| 9.1 Lessons | 8 quick lessons between steps | Switched off (`LESSONS_ON`), content kept | The user's request on 22 Dec 2026: go straight to building the CV |
| 9.2 Card order | Most common first | Cards that fit the chosen role come first, then most common first | The user's request on 22 Dec 2026: two people in the same place but with different roles saw the same cards |
| 9.5 Role kits | Same tools and situations for every role | Seven tech roles have their own cards, tools, knowledge and situations (six kits), and the CV can show a "Knowledge" line | The user's request on 23 Dec 2026. The five other tech kits added on 24 Dec 2026. Where they come from: `docs/06-tech-skill-kits.md` |
| 9.5 Role kits | Tech roles only | A seventh kit, sales, for the sales representative. Each kit now names its `world` (the tech kits: digital; sales: office) | The user's request on 24 Dec 2026. Duties checked against NOC 64101 (Job Bank, Québec.ca) |
| 9.5 Role kits | Seven kits | An eighth kit, `city`, shared by eight urban planning and environment roles (`src/content/roles.ts`). "Urbaniste", "town planner" and "city planner" are reserved titles in Québec, so they are search words only | The user's request on 26 Dec 2026, for someone with a major in human environment and a minor in urbanization |
| 9.2 Worlds and roles | The place decided which cards a person saw | The role's own worlds come first, then the place | Reported by the user on 24 Dec 2026: a UX / UI designer in an office saw "You answered phones" |
| 9.5 Your skills | Skills were worked out only after the cards | With a kit, three picking screens come before the cards (R-77). The seven tech roles first | The user's request on 24 Dec 2026: help people see which skills they have before they sort cards |
| 9.5 Tools and topics | One screen with 6 tools and 5 topics, then "Show me more" for every skill in the app | Two screens, 39 to 92 tools and 19 to 27 topics for each kit in named groups, a search box, and nothing from another line of work | Reported by the user on 24 Dec 2026: a software developer saw "Money and tills" |
| 14 Sort deck | One card height | A shorter card on screens under 820 px high | The three answer buttons were hidden under the bottom bar on short laptops |
| 5 Progress line | Stage name, step number, stages done and taps left | Stage icon and name only | The user's request on 24 Dec 2026: too many words. The bar already shows it |
| 5 Progress line | Stage name and a tiny CV at every size | From 1280 px, "3 small steps left · Next: Skills" and a bar for the section only | The user's decision on 25 Dec 2026: the CV map beside it already says where you are |
| 5, 11 CV map | Beside the question from 1280 px | From 1024 px, so every computer-sized window shows it. Folio's bubble sizes itself to the room there is | The user's request on 25 Dec 2026: always see the CV being built |
| 14 Short windows | One height for every window | Under 760 px high, the `short` variant (globals.css) trims the air, Folio, the question and the sort card, so the card and its answers are in view. Long lists still scroll | The user's request on 25 Dec 2026: on a 549 px high window the answers were cut off |
| 9.5 Tools and topics | The first group starts open | Every group starts closed | Reported by the user on 24 Dec 2026: with a group open, a person did not see that more groups were below |
| 9.5 Tools and topics | At most 12 tools and 8 topics | No limit, then "Pick your best" (R-78): 6 tools and 3 topics for the CV | A user test on 24 Dec 2026: people want to pick everything they know, then choose |
| 5, 11 CV map | Friendly stage names ("What you've done"), a checklist of stages under the progress bar, and a CV that showed only filled sections | The CV's own headings everywhere, and one CV map in place of the checklist and the "Your CV" button (R-79) | The user's request on 25 Dec 2026: people did not know which part of the CV they were working on |
| 5 Section name | From 1024 px, the CV map alone said which section a question fills | The name is back above every question, bigger, and two sections start with a short intro (R-83, R-84) | User tests on 26 Dec 2026: people look at the question, not at the CV beside it, and forgot what it was about |
| 9.1 Section intros | A drawing that did nothing | `ConceptSheetStep` (`concept-sheet.tsx`): S2.0 and S3.0. Both are off (`INTROS_ON` in `steps.ts`). A `dl` on paper, with the names, icons and examples of the path (`road`, `road_more`, `ROAD_ICONS`). Notes beside the paper when there is room, on it on phones. No buttons | The user's request on 29 Dec 2026 (R-93) |
| 8 Kind of experience | `kind`: paid, volunteer or other | `kind` still decides the CV section. `choice` (optional) keeps the answer itself, one of eight. `src/lib/journey/kinds.ts` links each choice to its kind, its deck when the place is known, and its suggested roles. Older CVs have no `choice` and work as before | The user's request on 29 Dec 2026: "Something else" hid four different things (R-94) |
| 9.2 Places | Ten tiles inside the component; the deck wrote the intro | `src/lib/journey/worlds.ts`: 18 places, the deck of each, and which ones to show for each kind of experience. `intro-fields.ts` reads the place first, then the deck. Places removed from the list stay in older CVs and use their deck's words | The user's request on 29 Dec 2026 (R-95). Found on the way: a warehouse job wrote "customer service in shops, cafés and restaurants" |
| 10 Milestones, focus | A banner over the question, with Close. After Continue the focus was lost, because each step is a new frame | Each finished section has a short party in place of the question (R-97). `ui-store` holds it and ends it. `Journey` moves the focus on each new step, to `data-type-here` on computers or else to the question | The user's request on 29 Dec 2026: the pop-up covered the next question |
| Review links | None | `/[locale]/see?at=<step>&job=support&page=/cv&show=lines-1` loads a sample CV and opens that step (`lib/lab/sample.ts`). Vercel previews and development only: it answers 404 on the live site, because it replaces what is saved | The user's request on 29 Dec 2026: a link must open exactly where the change is |
| 14 Picking | Answers only changed colour | A copy flies into the CV (R-85) | The user's request on 26 Dec 2026: show clearly that an answer belongs to Work Experience |
| 5, 11 CV map | Always open beside the question from 1024 px | It can be folded to a full-height bar with a small paper CV, a row for every part (R-86, `settings.cvFolded`, `cv-rail.tsx`). `CvMap` is not rendered while folded. Since 29 Dec 2026 a first visit starts folded (`defaultSettings`, R-99); a save from before the setting existed still opens it | The user's requests on 26 Dec 2026. A first version, a tiny CV in the corner, did not show the parts, and a second, icons above names, was too tall |
| 17 Step question | 26 px, and the section name could be larger | The largest text on the page, in a taller bubble (R-87). The sort card's height follows the window instead of two fixed sizes | The user's request on 26 Dec 2026 |
| 5 Top of the page | The bar beside the arrow, then the section's name and the steps left under it | The name beside the arrow, then the bar in one piece for each small step (R-88, `SectionTitle` and `SectionBar` in `stage-bar.tsx`). `topAt` gives the frame both `top` and `place` | The user's request on 26 Dec 2026: more air, one left edge, and a clearer count |
| 9.5 Skill types | "What you can do / know / How you work" as headings on the skill list, only with a role kit | "Practical skills", "Knowledge" and "Personal skills" for everyone: a small line between the question and its answers (`about` in `step-frame.tsx`; above the question until the user's request of 29 Dec 2026), and headings on the skill list, where a skill now moves among its own type (R-89, `src/lib/skills/types.ts`) | The user's decision on 29 Dec 2026: people need one short name to remember for each type |
| 7, 10 Cards | One front and one line for each card | Eight caring cards have a second front, line and rows, `outsideFamily`, chosen by `cardFor` in `src/lib/cards.ts` from the kind of experience and the role (R-90). Saved answers don't change: the line is rebuilt with the new words | Found on 29 Dec 2026: a personal support worker's CV said "Supported an older relative" |
| 7 Role kits, 9.5 | A kit's tools in groups only. "Suggest for me" takes one pick from each group in turn | A kit can also have `inAds`: up to 6 of its tools for each role, since a web developer's ads differ from a software developer's. They come first in their group with a star (`star` on `Chip`, explained by `StarNote`, which each starred chip points to with `aria-describedby`), and `suggestBest` takes them first (R-101). `toolGroups` doesn't change. UX designer, software developer and web developer for now | The user's request on 29 Dec 2026: show what recruiters ask for, with real numbers |
| 17 Bottom bars | The bar's own colour stops at `bottom: 0` | `.under-bar` in `globals.css` carries the colour on below the bar, with shadows, so the page never gets longer | Seen on the user's iPhone on 29 Dec 2026: Safari draws the page behind its floating bar, and answers showed under the buttons |
| 10.3, 14 Flip | The experience card flips to skill names, then each skill has three buttons | One screen of rows with the reason and one tap (R-102). The flip card stays for the lessons only. `leftOut` is no longer saved, but older CVs that have it still open | The user's request on 29 Dec 2026: the two screens confused people |
| 17 Phones | The top and bottom bars are always stuck. Questions are 24 px. Folio is always a strip of 4 to 8 drawings | Under 27rem high (`flat` in `globals.css`), the bars scroll with the page and "More below" is off. A question over 60 characters is 22 px on phones, still the largest text (R-87). Folio standing still is one small picture (`public/folio/pencil/still/`, frame `stillFrame` of each strip); the strip is fetched only for a win. Only the `latin` fonts load up front, and Archivo has no italic | Phone check on 29 Dec 2026: held sideways, the bars covered the question; long French questions pushed the answers off the screen; the start screen fetched 230 KB for a Folio that does not move |
| 9.5 Pick your best | 6 tools and 3 topics for everyone, asked during the first job (S2.4f, S2.4g). 12 skills on the CV | `bestMax` and `skillsMax` in `best.ts` follow the number of experiences: 8 + 8, 6 + 6 or 6 + 4, and 3 people skills. Asked at S3.4b and S3.5e. S2.4f and S2.4g are left for a job added or opened again after stage 3 | The user's request on 29 Dec 2026: a person with one job needs more room for skills than a person with four, and the app only knows once all the jobs are in |
| 14, 16 CV lines and skill list | Up and down buttons only. "A lot" lines stay first, so some arrows were off in the middle of the list | `swap-list.tsx` with Motion's `Reorder`, used by `line-list.tsx` and S3.6: drag, or the same buttons, with a slide of the cards. `arranged` on the experience says the person's own order is used (`orderedCards` in `src/lib/cards.ts`). Older CVs have no `arranged` and look the same | The user's request on 29 Dec 2026 |
| 13 Certificates | The same 7 for everyone in a country | `certificateChoices` in `src/lib/certificates.ts` picks by role. The bible table has a "For" column, and an "Every country" group (`market: 'ALL'`). IDs already saved have not changed | R-103, the user's request on 29 Dec 2026 |
| 8.8 Checks on typed text | Insurance number, email, language | Also spelling, on the last checklist and the full CV. The lists are committed (58 KB zipped, loaded on demand), so the app ships no dictionary | R-104, the user's request on 29 Dec 2026 |
| 6.1, 6.2 Content and messages | English is one text for every country | `pickEn` in `src/content/pick.ts` swaps the words of bible 0.4 (`generated/us-words.ts`) in our own English. `inNorthAmerica` decides paper, French wording, dates and spacing. Messages can have a `__US` version in either language, and a content text a `us` one. The build step writes the English `__US` versions from bible 0.4, so "CV" is "resume" with nothing to write twice (`src/lib/us-english.mjs`, shared with `pickEn`). A screen that shows such a message must use `useMarketT`. The browser tab keeps "CV": the server does not know the country. `tests/unit/united-states.test.ts` checks every English word against an American dictionary | R-105, the user's request on 29 Dec 2026 |
| 9.2 Cards and details | "I'm stuck" shows 4 scenes during a round. The end of a round has two buttons. Coming back to S2.5 deals a new round | `scenesLeft` in `rounds.ts` keeps only scenes with cards not sorted yet. `SortStep` offers them at the end of a round too, and opens there when `sortDone` is true. `oneTimeRow` in `cards.ts` finds the question that gets "Think of one time you did this." | R-106 to R-108, the user's request on 29 Dec 2026 |
| 9.2 Cards and details | The end of a round asked "More cards, or that's enough?", with moments under it | `MoreTasks` in `discover.tsx`: a list to tick. `addedTasks` in `rounds.ts` finds the ones ticked there. `sortDone` is set with the last card, so a reload opens on the list. `rounds` stays 1 for new CVs | R-116, the user's request on 30 Dec 2026 |
| 5, 14 CV beside the question | Any picked answer flew. The folded CV had drawn grey lines | Only written answers fly (`role`, sort deck when one of the 4 lines is free, skill ticks). `cvWords` in `src/lib/cv/words.ts` lists the words on the CV, `landed` compares two lists, and `useLanded` keeps the news until the next question is answered. Shown in `cv-rail.tsx` and `CvPlace`. `note` on `StepFrame` is the line above the main button | R-109, the user's request on 29 Dec 2026 |
| 5, 14 The live panel | The CV map or the folded bar beside every question | `jobPanel()` in `src/lib/cv/job-panel.ts` works out the tab, the lit spot, the lines and the tasks ahead; `src/components/cv/job-panel.tsx` draws it for the steps in `JOB_STEPS`. The skills are the CV's own lines (R-113). Picks not saved yet reach it through `draft` in the UI store (`use-draft.ts`), so nothing is saved earlier than before. `settings.jobFolded` is separate from `cvFolded`. `StepFrame` has `noteBeside` (the line above the button is only for narrow screens) and `stick` (the phone strip stays in sight) | R-110, the user's request on 29 Dec 2026 |
| 5, 8, 9 Tabs for each experience | One job at a time in the panel | `jobTabs`, `jobCard` and `jobEdits` in `src/lib/cv/job-panel.ts`. `progress.fix` (`from`, `more`) holds the way back while one answer of another job is changed: `changeAnswer` sets it, `next`, `back` and `finish` end it. It is separate from `returnTo`, so a reopened stage still returns too. `nav.go` saves the screen first: steps say how with `useKeep` (`use-draft.ts`) | R-112, the user's request on 30 Dec 2026 |
| 9.5, 11 Picks as CV lines | One list of chips per kind of pick | `skillNames` in `view.ts` gives the CV's skill lines name by name; the CV and the panel both use it, so they can't differ (unit test). `skillsPart` in `job-panel.ts` adds the picks not saved yet, the places (`bestMax`) and whether they fit; `mayPart` turns "I can…" picks into the lines their cards write. "Choose your 8" uses `changeAnswer` to open S2.4f or S2.4g, which `choosingNow` lets in; `choseEarly` keeps S3.4b and S3.5e away after it | R-113, the user's request on 30 Dec 2026 |
| 7, 9.5 Specific titles and specialties | `roleId` or `customTitle`, never both. A title outside the list had no kit | An experience can hold both: `customTitle` is the title on the CV (`roleTitle` in `view.ts`), `roleId` the closest job for everything else. `focus` is a specialty of the role. In `src/lib/roles/match.ts`, `closestJob` picks one only when there is no doubt, `keepsTyped` says which title the CV shows, and `searchJobs` lists roles and specialties together. `kitGroups` in `src/lib/kits.ts` puts a specialty's tools and topics first; every screen reads the groups from it. The unsaved title reaches the panel through `draft.role`. Specialties come from bible 8.7 | R-114, R-115. Old saves hold one of the two, so they open as before, with no migration. `searchRoles` also stopped matching words that differ by their first letter ("welder" found "Family caregiver", from "elder") |
| 9.2 First cards | The deck of the place | `worldCards` (bible 8.8, generated) comes before the deck in `rounds.ts`. Cards whose hands-on skill no deck covers join by role (`roleOnly`). With a list of its own, a place lets in another place's card only for a shared hands-on skill | R-111. A painter's first round had "You counted the cash", from people skills alone |
| 9, 11 Design and software roles | No links, no results, Android tasks for every developer, education first with one job | `src/lib/links.ts` has the links, their order for each kit and the clean-up; `contact.links` is optional, so older CVs open. `task.result` (bible 7) is the last row of the UX and software cards. A number is kept with the choice, `errors:30`, read by `splitPick` in `src/lib/pattern/amount.ts`, and written with the chip's form `n`; still no sentence in the store. `outOfTrack` in `kits.ts` and `NOT_AT_A_DESK` in `rounds.ts` leave tasks out. `experienced` in `view.ts` decides the order of the CV. "Fix this" for dates and links uses `changeAnswer`, like the tabs | R-118, the user's request on 1 Jan 2027 |
| 7, 9 UX tasks and results | One list of results for both kits. Seniority only changed the order of the CV | `onlyFor` on a chip, filtered by `chipsFor` in `kits.ts`; a saved pick always shows. `isSenior` in `src/lib/roles/senior.ts` is shared by `view.ts` and `rounds.ts` (`SENIOR_CARDS`) | R-120, the user's request on 1 Jan 2027 |
| 7, 9 Software tasks and results | A result fitted one kit. Only Android tasks were kept for their track | `onlyFor` is a list of kits or cards. `TRACK_CARDS` in `kits.ts` holds the tasks of one track. `uptime:99.9`: the one amount with decimals (`takesDecimals`) | R-121, the user's request on 1 Jan 2027 |
| 11 Intro | Two sentences: field and years, then two strengths and a goal | `src/lib/cv/intro.ts` writes it: `introWho`, `introExamples` (sorted by strength, one chip for each row), `introSkills`, `asksGoal`. The store keeps the line as `profile.example` ("experience:card") and `profile.skills`; `strengths` and `variant` are gone and ignored in older CVs. `makePdf` builds again with smaller margins when the CV is over a page, and keeps that only if it saves one | R-123, the user's request on 2 Jan 2027 |
| 7, 8, 9 Sales | Eight tasks, no tracks, two result rows of their own | `task.result` is on every sales card. `SA4.result` and `SA5.result` are gone from content; `sharedResult` in `schema.ts` moves a saved choice to `task.result` when a CV is read, so nothing is lost and the version stays 1. `linksJob` prefers a design or software job, and `onlyLinkedin` in `links.ts` changes the question and the checklist line for sales. `TRACK_CARDS` also holds SA16 and SA17 | R-124, the user's request on 2 Jan 2027 |
| 10 Situations | A second screen asked if it was real | `ScenarioStep` saves on the first tap. `pickedWithoutExample` in `infer.ts` includes the situations' skills. `real` stays in the schema for older CVs | R-125, the user's decision on 2 Jan 2027 |
| 8.1, 11 Own words | Only choices are saved, every sentence is rebuilt | One exception: `own` on a card answer and on `profile`, one text for each CV language. `answerLine` and `introText` use it first; `cardLine` and `introSuggestion` are always ours. Optional, so the version stays 1. `CvLine.built` marks a line in their own words | R-126, the user's request on 2 Jan 2027 |
| 15 Checklist | One text for done and not done | `checklist` items have `text`, `todo` and `action` | R-127, the user's request on 2 Jan 2027 |
| 9.2 Changes from the full CV | `fix` opens one question of another job | `journey/change.ts`. `fix.scope` asks a whole section, job or school in a row (`inScope` in `engine.ts`), and `fix.cv` is the part of the full CV to come back to, as `/cv#<anchor>` (`anchorOf` in `cv/parts.ts`). `removeItem` moves any saved place that pointed at what was deleted | R-128, the user's request on 2 Jan 2027 |
