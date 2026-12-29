import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed, type Seed } from './helpers';

const typos = (s: Seed) => {
  s.experiences = s.experiences.slice(0, 1).map((e) => ({ ...e, place: 'Resturant Chez Paul' }));
  s.education = s.education.slice(0, 1).map((e) => ({ ...e, school: 'Univeristy of Lakes' }));
};

test('the last checklist asks about words that look misspelled (R-104)', async ({ page, baseURL }) => {
  const away: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith(baseURL!) && !/^(data|blob):/.test(r.url())) away.push(r.url());
  });
  await seed(page, at('S7.1', undefined, typos));
  await open(page, '/en/play');
  const rows = page.locator('[data-spell]');
  await expect(rows).toHaveCount(2);
  await expectNoAxeViolations(page);
  await expect(page.getByText('Quick spelling check')).toBeVisible();
  // It never blocks.
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  await page.getByRole('button', { name: 'Change to “Restaurant”' }).press('Enter');
  await expect(rows).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Change to “University”' })).toBeFocused();
  await page.getByRole('button', { name: 'Keep it as is: Univeristy' }).click();
  await expect(rows).toHaveCount(0);
  await expect(page.locator('[data-spell-home]')).toBeFocused();
  await expect(page.getByText('No spelling mistakes spotted in the words you typed')).toBeVisible();
  // Kept words are not asked about again, and the CV has the change.
  await open(page, '/en/cv');
  const cv = page.getByRole('article', { name: 'Your CV' });
  await expect(cv.getByText(/Restaurant Chez Paul/)).toBeVisible();
  await expect(cv.getByText(/Univeristy of Lakes/)).toBeVisible();
  await page.waitForTimeout(1000);
  await expect(rows).toHaveCount(0);
  expect(away).toEqual([]);
});

test('the full CV asks too, in French', async ({ page }) => {
  await seed(page, at('S7.1', undefined, (s) => {
    typos(s);
    s.settings.cvLocale = 'fr';
    s.education[0]!.school = 'Universite Laval';
  }));
  await open(page, '/fr/cv');
  await expect(page.getByRole('heading', { name: /Petite vérification/ })).toBeVisible();
  await page.getByRole('button', { name: /Remplacer par « Université »/ }).click();
  await expect(page.getByRole('article', { name: 'Votre CV' }).getByText(/Université Laval/)).toBeVisible();
});
