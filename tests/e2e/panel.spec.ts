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
  await page.locator('#step').getByRole('button', { name: 'Computers and technology' }).click();
  await expect(tab).toHaveText('Computers and technology');
  await expect(panel.locator('[data-leads] li').first()).toHaveText('You figured out why a computer, an app or an account wasn’t working.');
  await page.locator('#step').getByRole('button', { name: 'Warehouses and factories' }).click();
  await expect(tab).toHaveText(['Computers and technology', 'Warehouses and factories']);
  await page.locator('#step').getByRole('button', { name: 'Computers and technology' }).click();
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
  const line = (id: string) => panel.locator(`[data-skill-line="${id}"] > p`).first();
  await expect(panel.locator('[data-spot]')).toHaveText('Your picks go here');
  await page.getByRole('button', { name: /^Design and prototypes/ }).click();
  await page.getByRole('button', { name: 'Figma', exact: true }).click();
  // The pick is written in the CV's own line, with the places left (R-113).
  await expect(panel.locator('[data-cv-skills] h3')).toHaveText('Skills');
  await expect(line('tools')).toHaveText('Tools and practical skills: Figma');
  await expect(panel.locator('[data-places]')).toHaveText('1 of 8 places');
  await expect(panel).toContainText('Later, you choose what goes on your CV.');
  await page.getByRole('button', { name: 'Continue' }).click();

  // Each kind of skill has its own line, and the ones before stay.
  await expect(page).toHaveURL(/#S2\.4e$/);
  await expect(panel.locator('[data-skill-line]')).toHaveCount(2);
  await expect(line('tools')).toHaveText('Tools and practical skills: Figma');
  await expect(panel.locator('[data-spot]')).toHaveText('Your picks go here');
  await page.getByRole('button', { name: /^Design principles/ }).click();
  await page.getByRole('button', { name: 'Usability principles', exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/#S2\.4c$/);
  await expect(line('topics')).toHaveText('Knowledge: Usability principles');
  // "I can…" is never printed: it shows the task it can become.
  // The groups start closed, so the hint says to open one.
  await expect(page.getByText('Open a group, then tap what you can do.')).toBeVisible();
  await page.getByRole('button', { name: /^Structure and sketch/ }).click();
  await page.getByRole('button', { name: 'I can sketch a screen' }).click();
  await expect(panel.locator('[data-may] li')).toHaveText(['Sketch screen layouts before development']);
  await expect(panel.locator('[data-may]')).toContainText('Next, you say which ones you really did.');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/#S2\.4d$/);
  await page.locator('#step [role=group] button').first().click();
  await expect(panel.locator('[data-skill-line]')).toHaveCount(3);
  await expect(panel.locator('[data-may] li')).toHaveCount(1);
  await expect(panel.locator('[data-places]')).toHaveText('1 of 3 places');
  await expectNoAxeViolations(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  // Still there under the tasks.
  await expect(page).toHaveURL(/#S2\.5$/);
  await expect(line('tools')).toHaveText('Tools and practical skills: Figma');
  await expect(panel.locator('[data-skill-line]')).toHaveCount(3);
});

test('more picks than the CV has room for: said at once, and the best 8 can be chosen there and then (R-113)', async ({ page, isMobile }) => {
  await seed(page, at('S2.4b', 'fkhhbcuv', (s) => {
    s.experiences = [{ ...s.experiences[0]!, roleId: 'ux-designer', worlds: ['digital'], decks: ['digital'], cards: [], sortDone: false, rounds: 1 }];
    Object.assign(s, { toolPicks: ['h.figma', 'h.sketch', 'h.framer', 'h.indesign', 'h.blender', 'h.hotjar', 'h.miro', 'h.maze'], ownTools: [], tools: [], knowledge: [], skills: [], scenarioAnswers: [], canDo: [], countOn: [], best: [] });
  }));
  await open(page, '/en/play');
  const openPanel = async () => {
    if (isMobile) await page.locator('button:has([data-panel-mini])').click();
  };
  const panel = page.locator(isMobile ? '[role=dialog] [data-job-panel]' : 'aside [data-job-panel]');
  const names = panel.locator('[data-skill-line="tools"] [data-skill-name]');
  const choose = panel.getByRole('button', { name: 'Choose your 8' });

  await openPanel();
  await expect(panel.locator('[data-places]')).toHaveText('Full: 8 of 8 places');
  await expect(choose).toHaveCount(0);
  if (isMobile) await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /^Building for the web/ }).click();
  await page.getByRole('button', { name: 'JavaScript', exact: true }).click(); // the ninth, not saved yet
  await expect(page.getByText('You picked 9. Your CV has room for 8.')).toBeAttached();
  await openPanel();
  await expect(names).toHaveCount(8);
  await expect(panel).toContainText('You picked 9. This is a mix of 8. We keep the others.');
  await expectNoAxeViolations(page);

  await choose.click();
  await expect(page).toHaveURL(/#S2\.4f$/);
  await expect(page.locator('#step h1')).toBeFocused();
  await page.locator('#step').getByRole('button', { name: 'JavaScript', exact: true }).click();
  await page.locator('#step').getByRole('button', { name: 'Figma', exact: true }).click();
  await page.getByRole('button', { name: 'Save and go back' }).click();

  // Back on the same question, every pick kept, and the CV line has the chosen ones.
  await expect(page).toHaveURL(/#S2\.4b$/);
  await page.getByRole('button', { name: /^Building for the web/ }).click();
  await expect(page.locator('#step').getByRole('button', { name: 'JavaScript', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await openPanel();
  await expect(names).toHaveText(['Figma', 'JavaScript']);
  await expect(panel).toContainText('You picked 9. These are the ones you chose.');
});

test('with several jobs, each has a tab: look at one, change an answer, and come back (R-112)', async ({ page, isMobile }) => {
  const s = at('S2.4e', 'second00', (x) => {
    const cafe = x.experiences[0]!;
    x.experiences = [cafe, { ...cafe, id: 'second00', choice: 'paid', kind: 'paid', roleId: 'ux-designer', customTitle: undefined, worlds: ['tech'], decks: [], place: '', start: undefined, end: undefined, current: false, cards: [], sortDone: false, rounds: 1 }];
    Object.assign(x, { toolPicks: ['h.figma'], tools: [], knowledge: [], skills: [], scenarioAnswers: [], canDo: [], countOn: [], best: [] });
  });
  await seed(page, s);
  await open(page, '/en/play');
  const openPanel = async () => {
    if (isMobile) await page.locator('button:has([data-panel-mini])').click();
  };
  const panel = page.locator(isMobile ? '[role=dialog] [data-job-panel]' : 'aside [data-job-panel]');
  const tab = (name: string) => panel.getByRole('group', { name: 'Your experiences' }).getByRole('button', { name });

  // Something is picked on the page, and not saved yet.
  await page.getByRole('button', { name: /^Design principles/ }).click();
  await page.getByRole('button', { name: 'Usability principles', exact: true }).click();
  await openPanel();
  await expect(tab('UX / UI designer')).toHaveAttribute('aria-pressed', 'true');
  await expect(panel.locator('[data-skill-line="topics"] [data-skill-name]')).toHaveText(['Usability principles']);

  // The other job, as it stands. The question on the page stays, and its job is marked.
  await tab('Barista').click();
  await expect(tab('Barista')).toHaveAttribute('aria-pressed', 'true');
  await expect(tab('UX / UI designer')).toContainText('You are here');
  await expect(panel.locator('[data-panel-title]')).toHaveText('Barista');
  await expect(panel.locator('[data-panel-lines] li')).toHaveCount(4);
  await expect(panel.locator('[data-spot]')).toHaveCount(0);
  await expect(page).toHaveURL(/#S2\.4e$/);
  await expectNoAxeViolations(page);

  // One answer is changed, and they are back where they were, with their pick.
  await panel.getByRole('button', { name: 'Change · Where and when' }).click();
  await expect(page).toHaveURL(/#S2\.4$/);
  await expect(page.locator('#step h1')).toBeFocused();
  await page.getByRole('textbox').first().fill('Café du Parc');
  await page.getByRole('button', { name: 'Save and go back' }).click();
  await expect(page).toHaveURL(/#S2\.4e$/);
  await openPanel();
  await expect(panel.locator('[data-skill-line="topics"] [data-skill-name]')).toHaveText(['Usability principles']);
  await tab('Barista').click();
  await expect(panel.locator('[data-panel-about]')).toContainText('Café du Parc');
  if (isMobile) return;

  // The next answer on the page brings its own job back by itself.
  await page.getByRole('button', { name: /^Design principles/ }).click();
  await page.getByRole('button', { name: 'Visual design principles', exact: true }).click();
  await expect(tab('UX / UI designer')).toHaveAttribute('aria-pressed', 'true');
  await expect(panel.locator('[data-skill-line="topics"] [data-skill-name]')).toHaveCount(2);
});
