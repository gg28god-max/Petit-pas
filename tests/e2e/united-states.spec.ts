import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed } from './helpers';

test.describe('applying in the United States (R-105)', () => {
  test('one choice changes the examples and the warning, and fits a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await seed(page, at('S0.2', undefined, (s) => {
      s.contact = { name: '', city: '', phone: '', email: '' };
    }));
    await open(page, '/en/play');
    await expect(page.getByRole('button', { name: 'Somewhere else' })).toBeVisible();
    await expectNoAxeViolations(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.getByRole('button', { name: 'United States' }).click();
    await page.getByRole('button', { name: 'English' }).click();
    await page.getByRole('textbox').fill('Amina Diallo');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('textbox')).toHaveAttribute('placeholder', 'Chicago, IL');
    await page.getByRole('textbox').fill('Chicago, IL 60601-1234');
    await expect(page.getByText('Never put it on a CV.')).toHaveCount(0);
    await page.getByRole('textbox').fill('123-45-6789');
    await expect(page.getByText('This looks like a Social Security number.')).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('the diplomas, the certificates and the spelling are American', async ({ page }) => {
    await seed(page, at('S4.1', undefined, (s) => {
      s.settings.market = 'US';
      s.experiences = s.experiences.slice(0, 1).map((e) => ({ ...e, roleId: 'labourer', customTitle: undefined }));
      s.education = [{ id: 'e', levelId: 'us.ged', school: 'Harold Washington College', program: '', status: 'done', year: 2023 }];
      s.certificates = [{ certId: 'us.osha10' }, { certId: 'us.license' }];
      s.progress.cursor = { stepId: 'S4.1', itemId: 'e' };
    }));
    await open(page, '/en/play');
    for (const name of ['High school diploma', 'GED (high school equivalency)', 'Associate degree']) await expect(page.getByRole('button', { name })).toBeVisible();
    await expect(page.getByRole('button', { name: /DEC/ })).toHaveCount(0);
    await expectNoAxeViolations(page);
    await open(page, '/en/cv');
    const cv = page.getByRole('article', { name: 'Your CV' });
    await expect(cv).toHaveAttribute('lang', 'en-US');
    for (const text of ['General laborer', 'GED (high school equivalency)', 'OSHA 10-hour card', 'Driver’s license']) await expect(cv.getByText(text)).toBeVisible();
  });
});
