# Petit Pas

Build a recruiter-ready CV one small step at a time. *Votre CV, un petit pas à la fois.*

A playful, bilingual (English and French) web app for first-time job seekers, people with ADHD or executive dysfunction, and non-native speakers. Short learn-then-do steps, a friendly mascot (Folio), and a real-text PDF at the end.

- **No AI.** Every line comes from human-written patterns and phrase chips.
- **No account, no tracking.** Your CV stays in your browser (localStorage). No cookies, analytics or third-party requests.
- **Accessible.** Keyboard for everything, WCAG 2.2 AA, reduced motion and calm mode. Sound is off until you turn it on.

## Status

Checkpoint 3 (scaffold and core shell). The full CV journey and PDF come in Checkpoint 4.

## Documents

| Question | Where |
|---|---|
| Why (research) | [docs/01-research-and-analysis.md](docs/01-research-and-analysis.md) |
| What it does (rules `R-xx`) | [docs/02-PRD.md](docs/02-PRD.md) |
| Every word, in both languages | [docs/03-content-bible.md](docs/03-content-bible.md) |
| How it is built | [docs/04-SDD.md](docs/04-SDD.md) |
| Build order (tasks `T-xx`) | [docs/05-build-checklist.md](docs/05-build-checklist.md) |

## Run it

Needs Node 24.

```sh
npm install
npm run dev        # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run messages` | Rebuilds `messages/*.json` from the content bible |
| `npm run content:check` | Rebuilds messages and checks English and French match |
| `npm run typecheck` · `lint` · `test` | Types, lint, unit tests |
| `npm run test:e2e` | Browser and accessibility tests (run `npm run build` first) |
| `npm run verify` | All of the above plus the build |

`/en/lab` is a review page for fonts, colours, parts, Folio and sounds. It only exists in development.

## Stack

Next.js 16 (App Router, TypeScript), Tailwind CSS 4, shadcn/ui on Radix, Motion, next-intl, Zustand, Zod, `@react-pdf/renderer`. Tests: Vitest, Playwright, axe.
