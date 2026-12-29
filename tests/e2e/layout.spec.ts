import { expect, test } from '@playwright/test';
import { at, open, type Seed, seed, walkthrough } from './helpers';

// Nothing may make a phone screen scroll sideways (WCAG 1.4.10 Reflow), down to 320 px wide.
const screens: [string, string, () => Seed | null][] = [
  ['welcome', '/fr', () => null],
  ['hello', '/fr/hello', () => null],
  ['welcome back', '/fr', () => at('S3.1')],
  ['roadmap', '/fr/path', () => at('S3.1')],
  ['work worlds', '/fr/play', () => at('S2.2', 'fkhhbcuv')],
  ['first step', '/fr/play', () => null],
  ['sorting', '/fr/play', () => at('S2.5', 'fkhhbcuv', (s) => (s.experiences = [{ ...s.experiences[0]!, cards: [], sortDone: false, rounds: 1 }]))],
  ['level up', '/fr/play', () => at('S2.6', 'fkhhbcuv')],
  ['skill list', '/fr/play', () => at('S3.6')],
  ['full CV', '/fr/cv', () => walkthrough()],
  ['about', '/fr/about', () => null],
];

for (const width of [320, 353, 360, 375, 390, 401]) {
  for (const lang of ['en', 'fr']) {
    test(`the top bar fits at ${width} px: ${lang}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await open(page, `/${lang}/play`);
      const menu = await page.getByRole('button', { name: 'Menu', exact: true }).boundingBox();
      expect(menu!.x + menu!.width).toBeLessThanOrEqual(width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await expect(page.getByRole('link', { name: lang === 'en' ? 'Français' : 'English' })).toBeVisible();
    });
  }
}

for (const width of [320, 375]) {
  for (const [name, path, state] of screens) {
    test(`no sideways scrolling at ${width} px: ${name}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      const s = state();
      if (s) await seed(page, s);
      await open(page, path);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(sw).toBeLessThanOrEqual(width);
    });
  }
}

// A phone held sideways has room for about five lines, so nothing may stay stuck over the question.
test('held sideways, the bars scroll with the page and never cover the question', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 340 });
  await seed(page, at('S2.2', 'fkhhbcuv'));
  await open(page, '/en/play');
  await expect(page.getByRole('button', { name: 'More below' })).toBeHidden();
  const question = page.locator('#step h1');
  await question.scrollIntoViewIfNeeded();
  const onTop = await question.evaluate((h) => {
    const r = h.getBoundingClientRect();
    return h.contains(document.elementFromPoint(r.left + 20, r.top + r.height / 2));
  });
  expect(onTop).toBe(true);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.getByRole('button', { name: 'Skip for now' })).toBeInViewport({ ratio: 1 });
});

// Folio stands still nearly all the time: one small picture. The big strips are only for a win.
test('a first visit fetches the still Folio, not the whole animation', async ({ page }) => {
  const pictures: string[] = [];
  page.on('request', (r) => r.url().includes('/folio/pencil/') && pictures.push(new URL(r.url()).pathname));
  await open(page, '/en');
  await expect.poll(() => pictures).toContain('/folio/pencil/still/cheerful-wave.webp');
  expect(pictures.filter((p) => !p.includes('/still/') && !p.includes('brand-mark'))).toEqual([]);
});

test('the last check fits a narrow phone in French', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await seed(page, at('S7.1', 'fkhhbcuv', (s) => void (s.contact.phone = '')));
  await open(page, '/fr/play');
  await expect(page.getByRole('button', { name: 'C’est bon pour l’instant' }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
