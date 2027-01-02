import { expect, test, type Page } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed } from './helpers';

// Every section of the CV can be changed, started over, added or deleted from the full CV (R-128).
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('petit-pas:state')!).state);
const all = ['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'stage-5', 'stage-6'];
const done = () => at('S7.2', undefined, (s) => { s.progress.completed = all; s.profile = { fields: ['shops'], duration: 'gt3' }; });
const cv = (page: Page) => page.getByRole('article', { name: 'Your CV' });
const row = (page: Page, id: string) => page.locator(`[data-change="${id}"]`);

test.beforeEach(async ({ page }) => {
  await seed(page, done());
  await open(page, '/en/cv');
});

test('the pencil opens a section, one answer is changed, and it comes back there', async ({ page }) => {
  await expect(page.locator('[data-change][aria-expanded="true"]')).toHaveCount(0);
  await cv(page).getByRole('button', { name: 'Change: Name and contact' }).click();
  await expect(row(page, 'part-contact')).toHaveAttribute('aria-expanded', 'true');
  await expect(row(page, 'part-contact')).toBeFocused();
  await expectNoAxeViolations(page);
  await page.getByRole('button', { name: 'City', exact: true }).click();
  await expect(page).toHaveURL(/\/play#S1\.2$/);
  await page.locator('#step input').fill('Laval, QC');
  await page.getByRole('button', { name: 'Save and go back' }).click();
  await expect(page).toHaveURL(/\/en\/cv#part-contact$/);
  await expect(cv(page)).toContainText('Laval, QC');
  await expect(row(page, 'part-contact')).toBeFocused();
  await expect(row(page, 'part-contact')).toHaveAttribute('aria-expanded', 'true');
  // The questions are where they were.
  expect((await saved(page)).progress.cursor.stepId).toBe('S7.2');
});

test('a section starts over from zero, after a question', async ({ page }) => {
  await row(page, 'part-languages').click();
  await page.getByRole('button', { name: 'Start over' }).click();
  const dialog = page.getByRole('dialog', { name: 'Start over: Languages' });
  await expectNoAxeViolations(page);
  await dialog.getByRole('button', { name: 'Keep it' }).click();
  await expect(dialog).toHaveCount(0);
  expect((await saved(page)).languages).toHaveLength(3);
  await page.getByRole('button', { name: 'Start over' }).click();
  await dialog.getByRole('button', { name: 'Start over' }).click();
  await expect(page).toHaveURL(/\/play#S5\.1$/);
  await expect(page.locator('#step [aria-pressed="true"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'English', exact: true }).click();
  await page.getByRole('button', { name: 'Korean', exact: true }).or(page.getByRole('button', { name: 'Arabic', exact: true })).first().click();
  await page.getByRole('main').getByRole('button', { name: /^(Continue|Save and go back)$/ }).click();
  await expect(page).toHaveURL(/#S5\.2$/);
  // Back stays in the section.
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(/#S5\.1$/);
  await page.getByRole('button', { name: 'Skip for now' }).click();
  await expect(page).toHaveURL(/#S5\.2$/);
  // And so does the browser's own Back.
  await page.goBack();
  await expect(page).toHaveURL(/#S5\.1$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Which languages');
  await page.getByRole('button', { name: 'Skip for now' }).click();
  await page.getByRole('button', { name: 'Skip for now' }).click();
  await expect(page).toHaveURL(/\/en\/cv#part-languages$/);
  expect((await saved(page)).languages).toHaveLength(2);
});

test('an experience is added, then deleted', async ({ page }) => {
  await page.getByRole('button', { name: 'Add an experience' }).click();
  await expect(page).toHaveURL(/\/play#S2\.1$/);
  // Left empty, it is not kept.
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/cv#lines-3$/);
  expect((await saved(page)).experiences).toHaveLength(2);
  await expect(cv(page)).toContainText('Barista');
  await row(page, 'lines-1').click();
  await page.getByRole('button', { name: 'Delete this experience' }).click();
  await page.getByRole('dialog', { name: 'Delete: Barista' }).getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(cv(page).getByText('Barista', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Change your CV' })).toBeFocused();
  expect((await saved(page)).experiences).toHaveLength(1);
});

test('the path leads to the same place', async ({ page }) => {
  await open(page, '/en/path');
  await page.getByRole('button', { name: /^Skills/ }).click();
  await page.getByRole('link', { name: 'Change or start over' }).click();
  await expect(page).toHaveURL(/\/en\/cv#part-skills$/);
  await expect(row(page, 'part-skills')).toHaveAttribute('aria-expanded', 'true');
});

test('it fits a narrow phone in French', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const id of ['part-contact', 'lines-1', 'part-skills', 'school-1']) {
    await open(page, `/fr/cv?x=${id}#${id}`);
    await expect(row(page, id)).toHaveAttribute('aria-expanded', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth), id).toBeLessThanOrEqual(320);
  }
});

test('a second click on a confirmation does nothing more', async ({ page }) => {
  await row(page, 'lines-1').click();
  const press = (names: string[]) =>
    page.evaluate(async (list) => {
      // As fast as a double click: the second one lands while the box is closing.
      const buttons = [...document.querySelectorAll<HTMLElement>('[role="dialog"] button')];
      for (const name of list) {
        buttons.find((b) => b.textContent?.trim() === name)!.click();
        await new Promise((r) => setTimeout(r, 30));
      }
    }, names);
  await page.getByRole('button', { name: 'Start over' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await press(['Keep it', 'Start over']);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect((await saved(page)).experiences).toHaveLength(2);
  await page.getByRole('button', { name: 'Start over' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await press(['Start over', 'Start over']);
  await expect(page).toHaveURL(/\/play#S2\.1$/);
  expect((await saved(page)).experiences).toHaveLength(2);
});
