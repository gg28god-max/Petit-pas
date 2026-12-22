# Checkpoint 2d: Build Checklist

**Status:** approved 21 December 2026. CP3 built and pushed 22 December 2026 (T-01 to T-12 done), waiting for your review. **Date:** 21 December 2026.
**Read with:** [02 PRD](02-PRD.md) (rules `R-xx`) · [03 Content bible](03-content-bible.md) · [04 SDD](04-SDD.md) (design sections `§`).

Each task has a clear "done when" that can be checked. Tasks run in order unless the notes say otherwise. **Nothing in this file starts until you approve Checkpoint 2.**

---

## Before Checkpoint 3: what I need from you

| # | Item | Why |
|---|---|---|
| 1 | **Repository name and visibility.** Suggested: `petit-pas`, public | Public makes the Vercel free plan and sharing easy. Private works too |
| 2 | **How to create the repository.** Either you install the GitHub command-line tool (`gh`) and sign in once, or you create an empty repository on github.com and give me its address | `gh` is not installed on this machine, and I never sign in for you |
| 3 | **App font.** I'll show three side by side at T-05 | PRD open question |

---

## Checkpoint 3: scaffold and core shell

Ends with a **stop for your visual and structural review**.

**Progress (22 Dec 2026):** T-02 to T-11 done and checked with `npm run verify` (content check, typecheck, lint, 198 unit tests, build, 30 browser tests including axe). T-05: Fredoka headings with Nunito text is applied as the proposal; the three options are side by side at `/en/lab` for your choice. T-01 and T-12: repository `github.com/gg28god-max/Petit-pas` (public), first commit `cef5fc4` pushed to `main`.

| Task | What | Done when | Rules · § |
|---|---|---|---|
| T-01 | Repository | The empty GitHub repository exists, and this folder is linked to it as `origin` | — |
| T-02 | Scaffold | Next 16 app with TypeScript (`strict`), Tailwind v4, ESLint, App Router and `src/`. Versions re-checked on npm and pinned. `npm run dev` shows a page. Next 16 notes in §2 confirmed against the docs | §2, §3 |
| T-03 | Packages | motion, next-intl, zustand, zod, canvas-confetti, @react-pdf/renderer installed. Dev: vitest, @playwright/test, @axe-core/playwright, pdfjs-dist. shadcn set up. `npm ls` shows no conflicts | §2 |
| T-04 | Language routing | `/` picks a language and moves to `/en` or `/fr`. Both are built ahead of time. `<html lang>` is right. No cookie is set (checked in the browser's storage panel). next-intl static rendering confirmed against its docs | R-32, R-62 · §4 |
| T-05 | Design tokens and font | Tokens in `@theme`, shadcn mapped to them, no red anywhere. Contrast unit test passes. Three fonts shown side by side; your choice applied with `next/font` | R-09, R-71 · §17 |
| T-06 | Base parts | Button (4 px edge, 48 and 56 px), Chip (with `aria-pressed`, ✓ icon), Card, Dialog, Sheet, Switch, Slider, Menu. Every target at least 48 × 48 px | R-71, R-74 · §17 |
| T-07 | Folio | SVG with 5 moods, folds 0 to 6, bird, blink (off with reduced motion), speech bubble. No sad mood exists in the code | R-10, R-45 · §18 |
| T-08 | Settings and language switch | Store with the settings part, saved safely. App language switch keeps the page and data. CV language and market are separate settings. `useMarketT()` picks France wording | R-32, R-37 · §6.2, §8 |
| T-09 | Sound engine | All 13 cues from §15. Off at first visit, switch in the header, volume, 40 ms throttle, calm-mode muting. Development test page plays every cue | R-50, R-51 · §15 |
| T-10 | Step shell and demos | StepFrame (heading focus, Folio, ways out, "2 quick taps left"). Demo sort deck: 3 buttons, swipe, keys, undo. Demo flip card, including the reduced-motion split card | R-01 to R-05, R-19, R-21, R-70, R-72 · §5, §14, §16 |
| T-11 | Checks | `typecheck`, `lint`, `test`, `build` scripts pass. GitHub Actions runs them on every push | §19 |
| T-12 | First commit | Initial commit pushed to GitHub (the commit message ends with the agreed co-author line). **STOP for your CP3 review** | — |

---

## Checkpoint 4: the full journey

Ends with a **stop for your final review before deployment**.

### Content

| Task | What | Done when | Rules · § |
|---|---|---|---|
| T-20 | Content types | zod schemas and `pick()` from §6.1. A broken sample fails `content:check` | R-34, R-37 · §6 |
| T-21 | Words, lessons, questions | `messages/en.json` and `fr.json` (UI words, Folio, notices, questions) and `lessons.ts`, copied from the bible | R-08, R-15, R-16, R-41 · bible §2–6 |
| T-22 | Decks | 6 decks, 76 cards, shared and card-only chip rows, 34 roles, 24 scenes, copied from the bible | R-20, R-27, R-40 · bible §7–8 |
| T-23 | Other lists | Skills (24 soft, 59 hard), scenarios, education, languages, certificates, intro templates, checklist, credits, CV headings | bible §9–17 |
| T-24 | Content tests and report | All checks in SDD §7.6 pass for every combination of up to 3 chips. `content:report` writes the review file | R-22, R-29, R-34, R-35, R-36 · §7.6, §7.7 |

### Engine and saving

| Task | What | Done when | Rules · § |
|---|---|---|---|
| T-25 | Lines | Pattern parser, filling, `joinList`, French typography by market, dates. Unit tests cover the examples in the bible and SDD | R-35, R-38, R-55 · §7, §11.2, §11.3 |
| T-26 | Saving | Saved state v1, migrations, safe loading with broken data kept aside, two-tab sync, storage notices | R-11, R-61, R-65, R-66, R-67 · §8 |
| T-27 | Journey engine | Steps as data in PRD order with lessons placed as in §9.1. Next, back, reopen a stage, remaining count, return recap, download gate. Address shows `#<step>` and browser Back works | R-01 to R-05, R-12, R-13 · §9 |

### Screens

| Task | What | Done when | Rules · § |
|---|---|---|---|
| T-28 | Stages 0 and 1 | Welcome, market, CV language, name, city, phone, email. Insurance-number warning and email tip work | R-06, R-59 · §8.8 |
| T-29 | Lesson player | 7 item types, "I know this, skip", amber "Not quite" with "Try again" and "See answer". L1 to L8 | R-09, R-15, R-16 · §6.1 |
| T-30 | Stage 2 setup | Experience kind, world tiles (1 or 2), role chips with the feminine or masculine choice for French CVs, place and month-year pickers, "I still do this" | R-06, R-18, R-40 · §9 |
| T-31 | Sort deck | Rounds (6, then 8 to 10), "Show me more" and "That's enough for now", universal cards mixed in, undo, "I'm stuck" scenes | R-19, R-20, R-21, R-27 · §9.2, §14 |
| T-32 | Level up | One row at a time, 3 chips at most, "I don't know" in every row, live line after every tap, chip words travel into the line | R-22, R-23, R-29 · §7, §14 |
| T-33 | Flip and inference | Two-signal rule, up to 6 skills, three same-size choices, "Not sure it counts" question, empty message | R-24, R-25, R-26 · §10 |
| T-34 | Stage 3 | 3 scenarios chosen by deck, "Yes, for real" follow-up, tools grid, ladder deck, skill list (up to 12, move up and down) | R-24, R-30 · §10 |
| T-35 | Stages 4 and 5 | Education by market, languages with the ladder, certificates by market | R-30 · bible §11–13 |
| T-36 | Stage 6 | Intro builder from earlier answers, "Try another wording" | R-17 · bible §14 |
| T-37 | CV model and preview | `toCvView`, section order, side panel and phone sheet, example lines when empty, meaning lines in the app language, hide and move lines, typed-language marker | R-07, R-23, R-31, R-33, R-39, R-60 · §11 |
| T-38 | Game layer | XP, step streak, days you showed up, milestones, Folio folds and bird, calm mode, confetti once | R-28, R-42 to R-49 · §9.3, §14 |
| T-39 | PDF | Document per §12.1, fonts, metadata, paper size, page count, file name, lazy loading, download. CSP keyword check done | R-14, R-52 to R-57 · §12.1, §22 |
| T-40 | Plain text | "Copy as plain text" with the fallback dialog | R-14, R-58 · §12.2 |
| T-41 | Copies and erase | Save a copy, Open a copy (with checks), Erase with confirmation | R-63, R-64 · §8.6 |
| T-42 | Stage 7 | Ready-to-fly checklist, each "Fix this" opens the right place. Download screen | bible §15 |
| T-43 | About and privacy | Credits page with both licences, privacy line on the first screen, security headers in place | R-62, R-75 · §22 |

### Verification

| Task | What | Done when | Rules · § |
|---|---|---|---|
| T-44 | Accessibility | Keyboard map, live regions, focus moves, forced-colours check. axe: no A or AA violations on any stage | R-68, R-69, R-72, R-74 · §16 |
| T-45 | Small screens | Works at 320 px wide and at 200% text zoom. Checked on phone sizes in Chrome and Safari (WebKit) | R-73 · §16 |
| T-46 | Browser tests | Full journeys EN and FR (Canada and France), keyboard-only run, reduced motion, storage cases, two tabs, language switches, no outside requests | R-32, R-33, R-62, R-65, R-66, R-69, R-70 · §19 |
| T-47 | PDF tests | All checks in §12.3 pass for EN, Québec FR and France FR | R-52, R-53, R-54, R-60 · §12.3 |
| T-48 | Speed | First-load budget met. Lighthouse phone: Performance 90+, Accessibility 95+ | §20 |
| T-49 | Final check | `npm run verify` passes. EN/FR parity report clean. Screenshots of each stage in both languages, sample PDFs and the content report ready for you. **STOP for your CP4 review** | All |

---

## Checkpoint 5: deploy

Only after you approve CP4.

| Task | What | Done when |
|---|---|---|
| T-60 | Final commit | All work committed and pushed to `main` |
| T-61 | Vercel | Project created from the GitHub repository (you may need to allow the repository in Vercel's GitHub app). Production deploy succeeds |
| T-62 | Production check | Full journey and PDF download work on the live site. Security headers present. No request leaves the site |
| T-63 | Hand-over | GitHub and Vercel links shared. README lists how to run, test and credit the data sources |

---

## Before launch (outside the checkpoints)

- A native French reader reviews `reports/content-review.md`, Québec and France columns (PRD section 14).
- A small user test with 5 or 6 people from the audience: first-time job seekers, people with ADHD, non-native speakers.
- At least one real job site upload with the PDF, to see what its software reads.
