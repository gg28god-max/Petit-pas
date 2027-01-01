import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed } from './helpers';

// Quick wins (R-119).

test('the job title example follows the type of work', async ({ page }) => {
  const id = at('S2.1').experiences[0]!.id;
  await seed(page, at('S2.3', id, (s) => Object.assign(s.experiences[0]!, { worlds: ['tech'], decks: ['digital'], roleId: undefined, customTitle: undefined, cards: [] })));
  await open(page, '/en/play');
  await expect(page.getByLabel('Your role, or what you did')).toHaveAttribute('placeholder', /web developer/);
});

test('one language: says it stays off the CV, and skips the level', async ({ page }) => {
  await seed(page, at('S5.1', undefined, (s) => (s.languages = [])));
  await open(page, '/en/play');
  await page.getByRole('button', { name: 'English', exact: true }).last().click();
  await expect(page.locator('[data-note]')).toContainText('only one language');
  await expectNoAxeViolations(page);
  await page.getByRole('button', { name: 'Spanish', exact: true }).click();
  await expect(page.locator('[data-note]')).toBeEmpty();
  await page.getByRole('button', { name: 'Spanish', exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/#S5\.3$/);
});

for (const lang of ['en', 'fr']) {
  test(`the "in a row" badge covers nothing to read (${lang})`, async ({ page }) => {
    await seed(page, at('S1.2', undefined, (s) => Object.assign(s.progress, { streak: 4, lastStepAt: Date.now() })));
    await open(page, `/${lang}/play`);
    await page.getByRole('button', { name: /^(Continue|Continuer)$/ }).click();
    const badge = page.getByText(/5 in a row|5 d.affilée/);
    await expect(badge).toBeVisible();
    await page.waitForTimeout(400); // its short slide
    const b = (await badge.boundingBox())!;
    const wide = page.viewportSize()!.width >= 1024;
    for (const spot of wide ? ['[data-section] p', '[role="progressbar"]', '#step h1'] : ['#step h1', '#main button']) {
      for (const el of await page.locator(spot).filter({ visible: true }).all()) {
        const r = (await el.boundingBox())!;
        const apart = b.y + b.height <= r.y + 2 || r.y + r.height <= b.y || b.x + b.width <= r.x || r.x + r.width <= b.x;
        expect(apart, `${spot}: ${JSON.stringify([b, r])}`).toBe(true);
      }
    }
  });
}
