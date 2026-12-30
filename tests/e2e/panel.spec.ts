import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed } from './helpers';

// The live panel (R-110): the job being built, beside its questions.

const blank = (step: string) =>
  at(step, 'fkhhbcuv', (s) => {
    s.settings.cvFolded = true; // the CV itself is folded, as on a first visit
    Object.assign(s.experiences[0]!, { choice: 'paid', kind: 'paid', roleId: undefined, customTitle: undefined, worlds: undefined, decks: [], place: '', start: undefined, end: undefined, current: false, cards: [], sortDone: false, rounds: 1 });
  });

test('the pick becomes the tab, and every answer builds the job under it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones show it on a tap: see the next test.');
  await seed(page, blank('S2.2'));
  await open(page, '/en/play');
  const panel = page.locator('aside [data-job-panel]');
  const tab = panel.locator('[data-tab]');
  const spot = panel.locator('[data-spot]');

  // It is open by itself, although the CV is folded.
  await expect(panel).toBeVisible();
  await expect(tab).toHaveText('A paid job');
  await expect(spot).toHaveText('Your job title goes here');
  await page.getByRole('button', { name: 'Computers and technology' }).click();
  await expect(tab).toHaveText('Computers and technology');
  await expect(panel.locator('[data-leads] li').first()).toHaveText('You figured out why a computer, an app or an account wasn’t working.');
  await page.getByRole('button', { name: 'Warehouses and factories' }).click();
  await expect(tab).toHaveText(['Computers and technology', 'Warehouses and factories']);
  await page.getByRole('button', { name: 'Computers and technology' }).click();
  await expect(tab).toHaveText('Warehouses and factories');
  await expect(panel.locator('[data-leads] li')).toHaveText(['You received deliveries or checked stock.', 'You packed orders or put labels on them.', 'You loaded, unloaded or moved goods.']);
  await expectNoAxeViolations(page);
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page).toHaveURL(/#S2\.3$/);
  await expect(tab).toHaveText('Warehouses and factories');
  await page.getByRole('textbox').first().fill('Night shift helper');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(panel.locator('[data-panel-title]')).toHaveText('Night shift helper');
  await expect(spot).toHaveText('Where and when');
  await page.getByRole('textbox').first().fill('Entrepôt Nord');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(panel.locator('[data-panel-about]')).toHaveText('Entrepôt Nord');

  // One spot is lit: the next task. Each task that is kept takes its place there.
  await expect(page).toHaveURL(/#S2\.5$/);
  await expect(spot).toHaveText('Your first task goes here');
  for (let i = 1; i <= 4; i++) {
    await page.getByRole('button', { name: 'Did this', exact: true }).click();
    await expect(panel.locator('[data-panel-lines] li')).toHaveCount(i < 4 ? i + 1 : 4);
    await expect(spot).toHaveCount(i < 4 ? 1 : 0);
  }
  await expect(panel).toContainText('Receive');
  await expectNoAxeViolations(page);

  // One press shows the whole CV, one more comes back.
  const full = page.getByRole('button', { name: 'Full CV' });
  await full.click();
  await expect(full).toHaveAttribute('aria-pressed', 'true');
  await expect(panel).toHaveCount(0);
  await expect(page.getByRole('article', { name: 'Your CV' })).toContainText('Amina Diallo');
  await expectNoAxeViolations(page);
  await page.getByRole('button', { name: 'This job' }).click();
  await expect(panel).toBeVisible();
});

test('folded, or on a phone, one line under the answers still says what the pick does', async ({ page, isMobile }) => {
  await seed(page, { ...blank('S2.2') });
  await open(page, '/en/play');
  if (!isMobile) await page.getByRole('button', { name: 'Hide your CV' }).click();
  await page.locator('#step').getByRole('button', { name: 'Security' }).click();
  await expect(page.getByText('You choose which ones go on your CV.')).toBeInViewport({ ratio: 1 });
  if (!isMobile) return;

  // The pick lands at the top, and stays in sight while the page scrolls.
  const strip = page.getByRole('button', { name: /^On your CV Security/ });
  await expect(strip).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(strip).toBeInViewport({ ratio: 1 });
  // A tap opens the same panel, with the same two views.
  await strip.click();
  const panel = page.getByRole('dialog').locator('[data-job-panel]');
  await expect(panel.locator('[data-tab]')).toHaveText('Security and public safety');
  await expect(panel).toContainText('You watched over a place or an entrance.');
  await expectNoAxeViolations(page);
  await page.getByRole('button', { name: 'Full CV' }).click();
  await expect(page.getByRole('dialog').getByRole('article', { name: 'Your CV' })).toBeVisible();
});

test('skills picked on this screen show in the panel, with a word on what happens to them', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The panel is beside the question on computers.');
  await seed(page, at('S2.4b', 'fkhhbcuv', (s) => {
    s.experiences = [{ ...s.experiences[0]!, roleId: 'ux-designer', worlds: ['digital'], decks: ['digital'], cards: [], sortDone: false, rounds: 1 }];
    Object.assign(s, { toolPicks: [], tools: [], knowledge: [], skills: [], scenarioAnswers: [], canDo: [], countOn: [] });
  }));
  await open(page, '/en/play');
  const panel = page.locator('aside [data-job-panel]');
  await expect(panel.locator('[data-spot]')).toHaveText('Your picks go here');
  await page.getByRole('button', { name: 'Figma', exact: true }).click();
  await expect(panel.locator('[data-picks="tools"] h3')).toHaveText('Tools you’ve used');
  await expect(panel.locator('[data-picks="tools"] li')).toHaveText(['Figma']);
  await expect(panel).toContainText('Later, you choose what goes on your CV.');
  await page.getByRole('button', { name: 'Continue' }).click();

  // Each kind of pick has its own list, and the ones before stay.
  await expect(page).toHaveURL(/#S2\.4e$/);
  await expect(panel.locator('[data-picks] h3')).toHaveText(['Tools you’ve used', 'Topics you know']);
  await expect(panel.locator('[data-picks="tools"] li')).toHaveText(['Figma']);
  await expect(panel.locator('[data-spot]')).toHaveText('Your picks go here');
  await page.getByRole('button', { name: /^Design principles/ }).click();
  await page.getByRole('button', { name: 'Usability principles', exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/#S2\.4c$/);
  await expect(panel.locator('[data-picks] h3')).toHaveText(['Tools you’ve used', 'Topics you know', 'Things you can do']);
  await page.locator('#step [role=group] button').first().click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/#S2\.4d$/);
  await page.locator('#step [role=group] button').first().click();
  await expect(panel.locator('[data-picks] h3')).toHaveText(['Tools you’ve used', 'Topics you know', 'Things you can do', 'What people count on you for']);
  await expectNoAxeViolations(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  // Still there under the tasks.
  await expect(page).toHaveURL(/#S2\.5$/);
  await expect(panel.locator('[data-picks] li').first()).toHaveText('Figma');
  await expect(panel.locator('[data-picks]')).toHaveCount(4);
});
