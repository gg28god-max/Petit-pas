import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed } from './helpers';

// Student jobs: stores and fast food apart, and a store name is no job title (R-130).
const job = (step: string, more: object = {}) => at(step, 'fkhhbcuv', (s) => {
  Object.assign(s.experiences[0]!, { worlds: undefined, decks: [], roleId: undefined, customTitle: undefined, cards: [], sortDone: false, rounds: 1, ...more });
});

test('stores and fast food are two answers, each with its own tasks', async ({ page }) => {
  await seed(page, job('S2.2'));
  await open(page, '/en/play');
  const step = page.locator('#step');
  await expect(step.getByRole('button', { name: 'Fast food, restaurants and cafés' })).toBeVisible();
  await expect(step.getByRole('button', { name: 'Shops, cafés and restaurants' })).toHaveCount(0);
  await step.getByRole('button', { name: 'Stores and grocery stores' }).click();
  await page.getByRole('main').getByRole('button', { name: 'Continue' }).click();
  const field = page.locator('#step input');
  await field.fill('Dollarama');
  // Where they worked is not a title: a job comes first.
  const next = page.getByRole('main').getByRole('button', { name: 'Continue' });
  await expect(page.getByText('Your CV will say')).toHaveCount(0);
  await expect(next).toBeDisabled();
  await expectNoAxeViolations(page);
  await page.getByRole('button', { name: /^Stock clerk/ }).click();
  await expect(page.getByText('Your CV will say')).toBeVisible();
  await next.click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('petit-pas:state')!).state.experiences[0]);
  expect([saved.worlds, saved.roleId, saved.customTitle]).toEqual([['stores'], 'stock', undefined]);
});

test('a CV saved with the old answer keeps it', async ({ page }) => {
  await seed(page, job('S2.2', { worlds: ['shops'], decks: ['shops'] }));
  await open(page, '/en/play');
  await expect(page.locator('#step').getByRole('button', { name: 'Shops, cafés and restaurants' })).toHaveAttribute('aria-pressed', 'true');
});
