import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed, walkthrough } from './helpers';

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
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Which language for your resume? You can switch later.');
    await page.getByRole('button', { name: 'English' }).click();
    await page.getByRole('textbox').fill('Amina Diallo');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('textbox')).toHaveAttribute('placeholder', 'Chicago, IL');
    await page.getByRole('textbox').fill('Chicago, IL 60601-1234');
    await expect(page.getByText('Never put it on a resume.')).toHaveCount(0);
    await page.getByRole('textbox').fill('123-45-6789');
    await expect(page.getByText('This looks like a Social Security number.')).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('no screen says "CV", from the menu to the file (R-105)', async ({ page }) => {
    const s = walkthrough();
    s.settings.market = 'US';
    await seed(page, s);
    for (const path of ['/en', '/en/hello', '/en/play', '/en/path', '/en/cv', '/en/about']) {
      await open(page, path);
      // The saved country arrives a moment after the first picture, so the page gets that moment.
      await expect(async () => {
        expect(await page.locator('body').innerText(), path).not.toMatch(/\bCVs?\b/);
        const labels = await page.locator('[aria-label], [title]').evaluateAll((els) => els.map((e) => `${e.getAttribute('aria-label')} ${e.getAttribute('title')}`));
        expect(labels.filter((x) => /\bCVs?\b/.test(x)), path).toEqual([]);
      }).toPass({ timeout: 3000 });
    }
    await open(page, '/en/cv');
    const menu = page.getByRole('button', { name: 'Menu', exact: true });
    const phone = await menu.isVisible();
    if (phone) await menu.click();
    await expect(page.getByRole('navigation', { name: 'Menu' }).getByRole('link', { name: 'Your resume' })).toBeVisible();
    if (phone) await page.keyboard.press('Escape');
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF' }).click();
    expect((await download).suggestedFilename()).toBe('Amina-Diallo-Resume-EN.pdf');
    await open(page, '/fr/cv');
    await expect(page.getByRole('heading', { level: 1, name: 'Votre CV' })).toBeVisible();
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
    const cv = page.getByRole('article', { name: 'Your resume' });
    await expect(cv).toHaveAttribute('lang', 'en-US');
    for (const text of ['General laborer', 'GED (high school equivalency)', 'OSHA 10-hour card', 'Driver’s license']) await expect(cv.getByText(text, { exact: true })).toBeVisible();
  });
});
