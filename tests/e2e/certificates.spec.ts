import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed } from './helpers';

test('the certificates go with the job, and the others are one press away (R-103)', async ({ page }) => {
  await seed(page, at('S5.3', undefined, (s) => {
    s.experiences = s.experiences.slice(0, 1).map((e) => ({ ...e, roleId: 'ux-designer' }));
    s.certificates = [];
  }));
  await open(page, '/en/play');
  const group = page.getByRole('group', { name: 'Any certificates?' });
  await expect(group.getByRole('button', { name: 'Google UX Design Certificate' })).toBeVisible();
  await expect(group.getByRole('button', { name: /MAPAQ/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Show me more' }).click();
  await group.getByRole('button', { name: 'First aid and CPR' }).click();
  await group.getByRole('button', { name: 'Google UX Design Certificate' }).click();
  await expectNoAxeViolations(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await open(page, '/en/cv');
  const cv = page.getByRole('article', { name: 'Your CV' });
  for (const name of ['Google UX Design Certificate', 'First aid and CPR']) await expect(cv.getByText(name)).toBeVisible();
});
