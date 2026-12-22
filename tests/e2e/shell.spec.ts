import { expect, test } from '@playwright/test';
import { expectNoAxeViolations, open, goTo } from './helpers';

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
    await expect(page).toHaveURL(/\/fr\/play(#S0\.2)?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Où allez-vous postuler?');
    expect(await context.cookies()).toEqual([]);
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

    // Using the app with sound off makes no audio.
    await page.getByRole('link', { name: 'Let’s start' }).click();
    await page.getByRole('link', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/\/en\/play/);
    await page.locator('html[data-ready="true"]').waitFor();
    await page.getByRole('button', { name: 'Canada' }).click();
    expect(await page.evaluate(() => (window as unknown as { __audioContexts: number }).__audioContexts)).toBe(0);

    // Turning it on in the header is remembered.
    await headerButton.click();
    await expect(headerButton).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await page.locator('html[data-ready="true"]').waitFor();
    await expect(page.getByRole('button', { name: 'Sound', exact: true })).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('accessibility scan, WCAG 2.2 AA (axe)', () => {
  for (const path of ['/en', '/fr', '/en/hello', '/fr/hello', '/en/path', '/en/play', '/fr/play']) {
    test(`no violations on ${path}`, async ({ page }) => {
      await open(page, path);
      await expectNoAxeViolations(page);
    });
  }

  test('no violations with the menu open', async ({ page }) => {
    await open(page, '/en/play');
    await page.getByRole('button', { name: /^(Menu|Settings)$/ }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await goTo(page, 'Your CV');
    await expect(page).toHaveURL(/\/en\/cv$/);
  });

  test('no violations on the 404 page', async ({ page }) => {
    await page.goto('/nope');
    await expectNoAxeViolations(page);
  });
});
