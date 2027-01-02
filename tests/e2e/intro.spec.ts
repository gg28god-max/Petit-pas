import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed } from './helpers';

// An intro that shows the work (R-123).

const savedProfile = () => JSON.parse(localStorage.getItem('petit-pas:state')!).state.profile;

test('the intro is filled in, and the example and skills can be changed', async ({ page }) => {
  await seed(page, at('S6.2', undefined, (s) => { s.profile = { fields: ['shops'], duration: 'gt3' }; }));
  await open(page, '/en/play');
  const preview = page.locator('#intro-preview');
  await expect(preview).toHaveText(/^Barista with more than 3 years of experience in shops, cafés and restaurants\. Served 50 to 100 customers a day.*\. Skilled in cash handling/);
  // Four years of paid work: no question about the kind of job.
  await expect(page.getByText('What you’re looking for (optional)')).toHaveCount(0);

  const examples = page.getByRole('group', { name: 'Your best example' }).getByRole('button');
  await expect(examples.first()).toHaveAttribute('aria-pressed', 'true');
  const second = (await examples.nth(1).textContent())!.trim();
  await examples.nth(1).click();
  await expect(preview).toContainText(second);
  await page.getByRole('group', { name: 'Up to 3 skills to show first' }).getByRole('button', { name: 'Cash handling' }).click();
  await expect(preview).not.toContainText('cash handling');
  await expectNoAxeViolations(page);

  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/#S6\.3$/);
  await expect(preview).toContainText(second);
  const before = (await page.evaluate(savedProfile)).example;
  await page.getByRole('button', { name: 'Try another example' }).click();
  await expect(preview).not.toContainText(second);
  expect((await page.evaluate(savedProfile)).example).not.toBe(before);
});

test('someone still studying is asked what they look for', async ({ page }) => {
  await seed(page, at('S6.2', undefined, (s) => {
    s.experiences = [s.experiences[1]!];
    s.education[0]!.status = 'studying';
    s.profile = { fields: ['caring'] };
  }));
  await open(page, '/fr/play');
  await page.getByRole('button', { name: 'Emploi d’été' }).click();
  const preview = page.locator('#intro-preview');
  await expect(preview).toContainText(/College student with caregiving experience|Études collégiales en cours/);
  await expect(preview).toContainText(/Looking for a summer job in Montréal\.|À la recherche d’un emploi d’été à Montréal\./);
  await expectNoAxeViolations(page);
});
