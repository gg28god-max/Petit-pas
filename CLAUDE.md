# Petit Pas: house rules

A playful, bilingual (English and French) web app that helps people build a recruiter-ready CV one small step at a time. Built for first-time job seekers, people with ADHD or executive dysfunction, and non-native speakers.

## Where things are decided

| Question | Source of truth |
|---|---|
| What the product does (rules `R-xx`) | `docs/02-PRD.md` |
| Every word the app shows or writes | `docs/03-content-bible.md` |
| How it is built | `docs/04-SDD.md` |
| What to build next (tasks `T-xx`) | `docs/05-build-checklist.md` |
| Why (research) | `docs/01-research-and-analysis.md` |
| Ideas to test, not decided yet | `docs/07-paths-to-test.md` |

If documents disagree: PRD wins on *what*, the content bible on *words*, the SDD on *how*. Say so instead of guessing.

## Checkpoint status

- CP1 research: approved 21 Dec 2026.
- CP2 planning (PRD, content bible, SDD, checklist): approved 21 Dec 2026.
- CP3 scaffold and core shell: built and pushed 22 Dec 2026 to `github.com/gg28god-max/Petit-pas` (public, branch `main`), **approved 22 Dec 2026**.
- CP4 full journey: built 22 Dec 2026, **approved 22 Dec 2026**. Changes to the plan are in SDD section 24.
- CP5 deploy: **live 22 Dec 2026** at https://petit-pas-gg28god-7176s-projects.vercel.app (Vercel project `petit-pas`, Node 24, public, deploys on every push to `main`). All 96 browser tests pass against the live site.
- Next.js 16 differs from older versions: read the guides in `node_modules/next/dist/docs/` before using an API (see `AGENTS.md`).

## Never

- **No AI or LLM APIs**, anywhere. Lines come only from human-written patterns and chips.
- **No `html2canvas`** or any screenshot-based PDF. Use `@react-pdf/renderer` with real, selectable text.
- **No gluing French in code.** Join text only at gaps marked in a pattern. Never build « de le », « à les » and so on.
- **No red** for mistakes. "Not quite" uses the amber panel.
- **No tracking**: no analytics, cookies, error reporting or third-party requests. Fonts are self-hosted with `next/font`.
- **No timers, hearts, lives, leaderboards, guilt messages or "you'll lose progress" warnings.**
- **No sad, angry or disappointed Folio.**
- Never ask for a photo, age, birth date, marital status, religion or social insurance number.

## Always

- **English and French together.** Every content item and message key exists in both, or the build fails (`npm run content:check`).
- French: Québec wording by default, France variant where it differs (France and "somewhere else" use it; the United States uses Québec wording). English: Canadian spelling; American words for the United States are in bible 0.4. « vous », gender-neutral wording, CV lines start with a noun of action.
- **Store choices, not sentences.** Card and chip IDs in the store; lines are rebuilt from content. The one exception is `own`: words the person wrote in place of ours (R-126).
- Content lives in `src/content/` and `messages/`, copied from the content bible. Don't invent user-facing text in components. `messages/*.json` are generated: edit the bible, then run `npm run messages`.
- Sound is **off** at first visit. Respect reduced motion (`MotionConfig reducedMotion`) and calm mode.
- Accessibility: WCAG 2.2 AA, keyboard for everything, 48 px targets, colour never the only signal.
- Tone: warm, light, adult. Short sentences. "Small step" / « petit pas ».

## Working rules

- Check library facts marked "Check at T-xx" in the SDD against the official docs before relying on them.
- If a tool or connection fails, say so straight away. Don't guess around it.
- When you give the user a link to check a change, open it exactly where the change is: `<preview>/en/see?at=<step>` (add `&job=support` for the skill questions inside a job, `&page=/path` or `&page=/cv` for other pages, `&full=1` for too many skills picked, `&title=Android developer` for a typed job title, `&market=US`, `FR` or `OTHER` for another country, and `&show=lines-1` to scroll to a part of it by its id). Several changed screens: one link each. Previews only, never the live site.
- Commit or push only when asked. Commit messages end with the co-author line given in the session.
- Before finishing a task: `npm run typecheck`, `npm run lint`, `npm run test`; before a checkpoint: `npm run verify`.
