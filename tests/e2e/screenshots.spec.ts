// Review screenshots for CP4 (T-49): one screen per stage, in both languages, on a phone, plus the full CV.
// Only runs when asked: SCREENSHOTS=1 npx playwright test screenshots --project=mobile
import { test } from '@playwright/test';
import { at, open, type Seed, seed, walkthrough } from './helpers';

test.skip(!process.env.SCREENSHOTS, 'Set SCREENSHOTS=1 to make the review screenshots.');

const BARISTA = 'fkhhbcuv';
const done7 = (stepId: string) => {
  const s = walkthrough();
  s.progress.cursor = { stepId };
  s.progress.lessonsDone = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  s.progress.completed = ['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'stage-5', 'stage-6'];
  return s;
};

const shots: [string, () => Seed | null][] = [
  ['0-welcome', () => null],
  ['0-hello', () => null],
  ['0-welcome-back', () => at('S3.1', undefined, (s) => (s.progress.completed = ['stage-0', 'stage-1', 'S1.4', 'stage-2']))],
  ['0-roadmap', () => at('S3.1', undefined, (s) => (s.progress.completed = ['stage-0', 'stage-1', 'stage-2']))],
  ['2-worlds', () => at('S2.2', BARISTA)],
  ['1-name', () => at('S1.1', undefined, (s) => (s.contact = { name: '', city: '', phone: '', email: '' }))],
  ['2-sort', () => at('S2.5', BARISTA, (s) => (s.experiences = [{ ...s.experiences[0]!, cards: [], sortDone: false, rounds: 1 }]))],
  ['2-level-up', () => at('S2.6', BARISTA)],
  ['3-scenario', () => at('S3.1')],
  ['4-education', () => at('S4.1', 'new', (s) => (s.education = []))],
  ['5-languages', () => at('S5.2')],
  ['6-intro', () => at('S6.3')],
  ['7-checklist', () => done7('S7.1')],
];

for (const lang of ['en', 'fr'] as const) {
  for (const [name, state] of shots) {
    test(`${lang} ${name}`, async ({ page }) => {
      const s = state();
      if (s) {
        s.settings.cvLocale = lang;
        await seed(page, s);
      }
      await open(page, `/${lang}${name === '0-hello' ? '/hello' : name === '0-roadmap' ? '/path' : name.startsWith('0-') ? '' : '/play'}`);
      await page.waitForTimeout(600);
      await page.screenshot({ path: `reports/screenshots/${lang}-${name}.png` });
    });
  }
  test(`${lang} full CV (desktop width)`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1000 });
    const s = done7('S7.2');
    s.settings.cvLocale = lang;
    await seed(page, s);
    await open(page, `/${lang}/cv`);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `reports/screenshots/${lang}-8-full-cv.png`, fullPage: true });
  });
}
