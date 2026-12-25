import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, goTo, open, seed } from './helpers';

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
