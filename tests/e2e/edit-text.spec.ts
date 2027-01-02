import { expect, test, type Page } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed } from './helpers';

// Any sentence of the CV can be changed by hand (R-126).
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('petit-pas:state')!).state);
const field = (page: Page) => page.getByRole('textbox', { name: 'Your text' });
const withIntro = (step: string) => at(step, undefined, (s) => { s.profile = { fields: ['shops'], duration: 'gt3' }; });

test('the intro can be rewritten, and the suggested text brought back', async ({ page }) => {
  await seed(page, withIntro('S6.3'));
  await open(page, '/en/play');
  const preview = page.locator('#intro-preview');
  const ours = (await preview.innerText()).trim();
  const edit = page.getByRole('button', { name: 'Edit the text' });
  await edit.click();
  await expect(field(page)).toBeFocused();
  await expect(field(page)).toHaveValue(ours);
  await expect(page.getByRole('button', { name: 'Use the suggested text' })).toHaveCount(0);
  await field(page).fill('Barista who likes busy mornings.');
  await expectNoAxeViolations(page);
  // Saved while typing: nothing is lost without "Done".
  await page.reload();
  await expect(preview).toHaveText('Barista who likes busy mornings.');
  await expect(page.getByText('These are your own words.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Try another example' })).toHaveCount(0);
  await edit.click();
  await page.getByRole('button', { name: 'Use the suggested text' }).click();
  await field(page).press('Enter');
  await expect(preview).toHaveText(ours);
  await expect(edit).toBeFocused();
  expect((await saved(page)).profile.own).toBeUndefined();
});

test('a finished task line can be rewritten, and is shown as it is later', async ({ page }) => {
  const s = at('S2.6');
  const exp = s.experiences[0]!;
  exp.cards = [{ cardId: exp.cards.find((c) => c.sort !== 'not')!.cardId, sort: 'lots', picks: {}, order: 0, hidden: false }];
  s.progress.cursor = { stepId: 'S2.6', itemId: exp.id };
  await seed(page, s);
  await open(page, '/en/play');
  const next = page.getByRole('button', { name: 'Next', exact: true });
  const skip = page.getByRole('button', { name: 'I don’t know' });
  await expect(skip).toBeVisible();
  await expect(page.getByRole('button', { name: 'Edit the text' })).toHaveCount(0);
  for (let i = 0; i < 8 && !(await next.isVisible()); i++) {
    await skip.click();
    await page.waitForTimeout(300);
  }
  await page.getByRole('button', { name: 'Edit the text' }).click();
  await field(page).fill('Ran the counter on my own');
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  await expect(page.locator('#step').getByText('Ran the counter on my own')).toBeVisible();
  await expectNoAxeViolations(page);
  await page.reload();
  // No blanks to fill any more.
  await expect(page.locator('#step').getByText('Ran the counter on my own')).toBeVisible();
  await expect(next).toBeVisible();
});

test('the last step opens the CV, where the intro and each line can be changed', async ({ page }) => {
  await seed(page, withIntro('S7.2'));
  await open(page, '/en/play');
  await page.getByRole('link', { name: 'Read and edit my CV' }).click();
  await expect(page).toHaveURL(/\/en\/cv$/);
  const cv = page.getByRole('article', { name: 'Your CV' });
  await cv.getByRole('button', { name: 'Change: Barista' }).click();
  const line = page.locator('#lines-1 [data-line]').first();
  const pencil = line.getByRole('button', { name: /^Edit this line/ });
  await pencil.click();
  await field(page).fill('Ran the counter on my own');
  await expect(cv).toContainText('Ran the counter on my own');
  await expectNoAxeViolations(page);
  await field(page).press('Enter');
  await expect(pencil).toBeFocused();
  await cv.getByRole('button', { name: 'Change: Profile' }).click();
  await page.locator('#intro-text').getByRole('button', { name: 'Edit the text' }).click();
  await field(page).fill('Barista who likes busy mornings.');
  await expect(cv).toContainText('Barista who likes busy mornings.');
  const width = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(width).toBeLessThanOrEqual(0);
});
