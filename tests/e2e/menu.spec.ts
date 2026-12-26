import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, goTo, open, seed } from './helpers';

test.describe('the CV beside the question folds (R-86)', () => {
  test.skip(({ isMobile }) => isMobile, 'Phones show the CV in a panel instead.');

  test('folds to a full-height bar that names every part, still catches answers, and stays folded', async ({ page }) => {
    await seed(page, at('S2.1', 'fkhhbcuv'));
    await open(page, '/en/play');
    const cv = page.getByRole('article', { name: 'Your CV' });
    const hide = page.getByRole('button', { name: 'Hide your CV' });
    const show = page.getByRole('button', { name: 'Show your CV' });
    await expect(cv).toBeVisible();
    const box = (await hide.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48);

    await hide.focus();
    await page.keyboard.press('Enter');
    // The same button brings it back, so the keyboard stays where it was.
    await expect(show).toBeFocused();
    await expect(cv).toHaveCount(0);
    // As tall as the window, on its right edge, with every part named and this question's part lit.
    const bar = page.getByRole('complementary', { name: 'Your CV' });
    const size = page.viewportSize()!;
    const edge = (await bar.boundingBox())!;
    expect(edge.height).toBe(size.height);
    expect(Math.round(edge.x + edge.width)).toBe(size.width);
    for (const name of ['Name and contact', 'Profile', 'Education', 'Skills', 'Languages', 'Certifications']) await expect(bar.getByText(name, { exact: true })).toBeVisible();
    const lit = bar.locator('[aria-current="step"]');
    await expect(lit).toContainText('Work Experience');
    // Short rows, with the icon on the left of the name, and what is on the CV so far under it.
    for (const row of await bar.getByRole('listitem').all()) {
      const [r, icon, name] = [(await row.boundingBox())!, (await row.locator('svg').first().boundingBox())!, (await row.locator('.font-bold').boundingBox())!];
      expect(r.height).toBeGreaterThanOrEqual(48);
      expect(r.height).toBeLessThanOrEqual(80);
      expect(icon.x + icon.width).toBeLessThanOrEqual(name.x);
    }
    await expect(bar.locator('[data-part="contact"] [data-on-cv]')).toHaveText('Amina Diallo');
    await expect(bar.locator('[data-part="languages"] [data-on-cv]')).toHaveText('English, French, Spanish');
    await expectNoAxeViolations(page);

    // A picked answer still shows where it goes.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => {
      const w = window as unknown as { flown: number };
      w.flown = 0;
      new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => (w.flown += n instanceof HTMLElement && 'flying' in n.dataset ? 1 : 0)))).observe(document.body, { childList: true });
    });
    await page.getByRole('button', { name: 'Volunteering' }).click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { flown: number }).flown)).toBe(1);

    // The next question and a reload keep the choice.
    await expect(page).toHaveURL(/#S2\.2$/);
    await expect(show).toBeVisible();
    await page.reload();
    await expect(show).toBeVisible();
    // A part behind the person opens its questions, as on the open CV.
    await bar.getByRole('button', { name: /^Name and contact/ }).click();
    await expect(page).toHaveURL(/#S1\.1$/);
    await expect(bar.locator('[aria-current="step"]')).toContainText('Name and contact');
    await show.click();
    await expect(hide).toBeFocused();
    await expect(cv).toBeVisible();
  });
});

test.describe('the left menu folds (R-81)', () => {
  test.skip(({ isMobile }) => isMobile, 'Phones have the top bar instead.');

  test('folds to icons, still works, and stays folded', async ({ page }) => {
    await seed(page, at('S1.1'));
    await open(page, '/en/play');
    const nav = page.getByRole('navigation', { name: 'Menu' });
    const wide = (await nav.boundingBox())!.width;

    const fold = page.getByRole('button', { name: 'Make the menu smaller' });
    await fold.focus();
    await page.keyboard.press('Enter');
    // The same button opens it again, so the keyboard stays where it was.
    const unfold = page.getByRole('button', { name: 'Make the menu bigger' });
    await expect(unfold).toBeFocused();
    expect((await nav.boundingBox())!.width).toBeLessThan(wide / 2);
    await expectNoAxeViolations(page);

    // Every place keeps its name, and the choice is kept on other pages and after a reload.
    await goTo(page, 'Your path');
    await expect(page).toHaveURL(/\/en\/path/);
    await expect(unfold).toBeVisible();
    await page.reload();
    await expect(unfold).toBeVisible();
    await page.getByRole('button', { name: 'Settings' }).click();
    await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
    await page.keyboard.press('Escape');

    await unfold.click();
    await expect(fold).toBeVisible();
    expect((await nav.boundingBox())!.width).toBe(wide);
  });
});
