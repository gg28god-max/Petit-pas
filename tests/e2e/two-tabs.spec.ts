import { expect, type Page, test } from '@playwright/test';
import { open, seed, walkthrough } from './helpers';

const KEY = 'petit-pas:state';
const NOTICE = 'Updated from your other tab.';

/** Counts how often a page saves. */
async function countSaves(page: Page) {
  await page.addInitScript((key) => {
    const w = window as unknown as { saves: number };
    w.saves = 0;
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) w.saves++;
      return setItem.call(this, name, value);
    };
  }, KEY);
}
const saves = (page: Page) => page.evaluate(() => (window as unknown as { saves: number }).saves);

test.describe('two tabs open (SDD section 8.5)', () => {
  test.skip(({ isMobile }) => isMobile, 'Uses the left menu.');

  test('a setting is shared quietly, and a change to the CV is announced', async ({ page, context }) => {
    await seed(page, walkthrough());
    await countSaves(page);
    await open(page, '/en/cv');
    const other = await context.newPage();
    await open(other, '/en/cv');

    const before = await saves(page);
    await other.getByRole('button', { name: 'Make the menu smaller' }).click();
    await expect(page.getByRole('button', { name: 'Make the menu bigger' })).toBeVisible();
    await expect(page.getByText(NOTICE)).toHaveCount(0);

    await other.evaluate((key) => {
      const saved = JSON.parse(localStorage.getItem(key)!);
      saved.state.contact.name = 'Noor Haddad';
      localStorage.setItem(key, JSON.stringify(saved));
    }, KEY);
    await expect(page.getByText('Noor Haddad').first()).toBeVisible();
    await expect(page.getByText(NOTICE)).toBeVisible();
    // Reading another tab's data never saves it again.
    expect(await saves(page)).toBe(before);
  });

  test('a tab left open from before an update does not start a loop', async ({ page, context }) => {
    await seed(page, walkthrough());
    await countSaves(page);
    await open(page, '/en/cv');
    // Stands in for the old version: it saves back all it reads, without the settings it doesn't know.
    const old = await context.newPage();
    await old.goto('/folio/pencil/brand-mark.webp');
    await old.evaluate((key) => {
      window.addEventListener('storage', (event) => {
        if (event.key !== key || !event.newValue) return;
        const saved = JSON.parse(event.newValue);
        delete saved.state.settings.menuFolded;
        localStorage.setItem(key, JSON.stringify(saved));
      });
    }, KEY);

    const before = await saves(page);
    await page.getByRole('button', { name: 'Make the menu smaller' }).click();
    await page.waitForTimeout(1000);
    expect(await saves(page)).toBe(before + 1);
    await expect(page.getByRole('button', { name: 'Make the menu bigger' })).toBeVisible();
    await expect(page.getByText(NOTICE)).toHaveCount(0);
  });
});
