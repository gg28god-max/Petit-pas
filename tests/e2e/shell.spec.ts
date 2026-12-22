import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Opens a page and waits until React is running and saved data is loaded. */
async function open(page: Page, path: string) {
  await page.goto(path);
  await page.locator('html[data-ready="true"]').waitFor();
}

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

test.describe('language routing without cookies (T-04)', () => {
  test('a French browser goes to /fr', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'fr-CA' });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page).toHaveURL(/\/fr$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    expect(await context.cookies()).toEqual([]);
    await context.close();
  });

  test('any other browser language goes to /en', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'de-DE' });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page).toHaveURL(/\/en$/);
    await context.close();
  });

  test('the saved app language wins over the browser', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'en-CA' });
    const page = await context.newPage();
    await page.addInitScript(() => {
      localStorage.setItem('petit-pas:state', JSON.stringify({ state: { settings: { uiLocale: 'fr' } }, version: 1 }));
    });
    await page.goto('/');
    await expect(page).toHaveURL(/\/fr$/);
    await context.close();
  });

  test('an unknown address gets the bilingual 404', async ({ page }) => {
    const response = await page.goto('/de');
    expect(response?.status()).toBe(404);
    await expect(page.getByText('This page doesn’t exist.')).toBeVisible();
    await expect(page.getByText('Cette page n’existe pas.')).toBeVisible();
  });

  test('switching language keeps the page and sets no cookie', async ({ page, context }) => {
    await open(page, '/en/play');
    await page.getByRole('link', { name: 'Français' }).click();
    await expect(page).toHaveURL(/\/fr\/play$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Touchez ce qui est vrai pour vous.');
    expect(await context.cookies()).toEqual([]);
  });
});

test.describe('step shell demo (T-10)', () => {
  test('sorts every card with the keyboard, undoes one, then flips', async ({ page }) => {
    await open(page, '/en/play');
    const deck = page.locator('[aria-roledescription="deck"]');
    await deck.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('u');
    await expect(page.getByText('5 quick taps left')).toBeVisible();
    for (const key of ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight']) await page.keyboard.press(key);
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S2\.7$/);
    await page.getByRole('button', { name: 'Flip the card' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Here’s what recruiters would call it.');
    await expect(page.getByText('Mentoring')).toBeVisible();
    await page.goBack();
    await expect(page).not.toHaveURL(/#S2\.7$/);
  });

  test('the three sort buttons are always there and big enough', async ({ page }) => {
    await open(page, '/en/play');
    for (const name of ['Not me', 'Did this', 'Did this a lot!']) {
      const box = await page.getByRole('button', { name, exact: true }).boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(48);
    }
  });
});

test.describe('sound (R-50)', () => {
  test('is off at first visit and starts no audio until someone turns it on', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __audioContexts: number; AudioContext: typeof AudioContext };
      w.__audioContexts = 0;
      const Original = w.AudioContext;
      w.AudioContext = class extends Original {
        constructor(options?: AudioContextOptions) {
          super(options);
          w.__audioContexts += 1;
        }
      };
    });
    await open(page, '/en');
    const headerButton = page.getByRole('button', { name: 'Sound', exact: true });
    await expect(headerButton).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByRole('switch', { name: 'Sound off' })).toBeVisible();

    // Using the app with sound off makes no audio.
    await page.getByRole('link', { name: 'Let’s start' }).click();
    await page.locator('html[data-ready="true"]').waitFor();
    await page.getByRole('button', { name: 'Did this', exact: true }).click();
    expect(await page.evaluate(() => (window as unknown as { __audioContexts: number }).__audioContexts)).toBe(0);

    // Turning it on in the header is remembered.
    await headerButton.click();
    await expect(headerButton).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await page.locator('html[data-ready="true"]').waitFor();
    await expect(page.getByRole('button', { name: 'Sound', exact: true })).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('reduced motion (R-70)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the flip becomes a split card with both faces shown', async ({ page }) => {
    await open(page, '/en/play');
    const deck = page.locator('[aria-roledescription="deck"]');
    await deck.focus();
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Flip the card' }).click();
    await expect(page.getByText('Someone was upset, and you calmed things down.')).toBeVisible();
    await expect(page.getByText('Conflict resolution')).toBeVisible();
  });
});

test.describe('accessibility scan, WCAG 2.2 AA (axe)', () => {
  for (const path of ['/en', '/fr', '/en/play', '/fr/play']) {
    test(`no violations on ${path}`, async ({ page }) => {
      await open(page, path);
      await expectNoAxeViolations(page);
    });
  }

  test('no violations with the menu open', async ({ page }) => {
    await open(page, '/en/play');
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('no violations on the 404 page', async ({ page }) => {
    await page.goto('/nope');
    await expectNoAxeViolations(page);
  });
});
