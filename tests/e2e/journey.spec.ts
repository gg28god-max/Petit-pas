import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, type Seed, seed, settled, walkthrough, goTo } from './helpers';

const BARISTA = 'fkhhbcuv';

/** Everything up to the end of stage 6 done, cursor on a stage 7 step. */
function stage7(stepId: string) {
  const s = walkthrough();
  s.progress.cursor = { stepId };
  s.progress.lessonsDone = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  s.progress.completed = ['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'stage-5', 'stage-6'];
  return s;
}

test.describe('first steps (stages 0 and 1)', () => {
  test('a first visit reaches stage 2, with points, a milestone, and the step in the address', async ({ page, isMobile }) => {
    await open(page, '/en');
    await page.getByRole('link', { name: 'Let’s start' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('I’m Folio');
    await page.getByRole('link', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/\/en\/play#S0\.2$/);
    await page.getByRole('button', { name: 'Canada' }).click();
    await expect(page).toHaveURL(/#S0\.3$/);
    await page.getByRole('button', { name: 'English' }).click();
    // Straight from the two welcome questions to the CV: no lessons in between.
    await expect(page).toHaveURL(/#S1\.1$/);

    await page.getByRole('textbox').fill('Amina Diallo');
    await page.getByRole('button', { name: 'Continue' }).click();
    // The CV has a name: only the small Folio moves, and there is nothing to close (R-97).
    const party = page.locator('[data-party]');
    await expect(party).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Close' })).toHaveCount(0);
    // On computers, the cursor is already in the field. On phones, the keyboard doesn't open by itself.
    await expect(isMobile ? page.getByRole('heading', { level: 1 }) : page.getByRole('textbox')).toBeFocused();

    // A social insurance number gets a calm warning (amber, never red).
    await page.getByRole('textbox').fill('046 454 286');
    await expect(page.getByText('Never put it on a CV.')).toBeVisible();
    await page.getByRole('textbox').fill('Montréal, QC');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('textbox').fill('514-555-0123');
    await page.keyboard.press('Enter');
    await page.getByRole('textbox').fill('amina.diallo@example.com');
    await page.getByRole('button', { name: 'Continue' }).click();
    // Straight to the first question of the next section.
    await expect(page).toHaveURL(/#S2\.1$/);
    // The section is done: a party that ends by itself.
    await expect(party).toHaveText('Name and contact');
    await expect(party).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();

    // The browser's Back button goes to the previous step, and saved answers come back.
    await page.goBack();
    await expect(page).toHaveURL(/#S1\.4$/);
    await expect(page.getByRole('textbox')).toHaveValue('amina.diallo@example.com');

    // A reload comes back to the same step.
    await page.reload();
    await page.locator('html[data-ready="true"]').waitFor();
    await expect(page).toHaveURL(/#S1\.4$/);
  });

  test('a returning visitor is welcomed back with where they were (R-12)', async ({ page }) => {
    await seed(page, at('S2.1', 'new'));
    await open(page, '/en');
    await expect(page.getByText('Last time: Name and contact. Next: Work Experience.')).toBeVisible();
    await page.getByRole('link', { name: 'Continue where I left off' }).click();
    await expect(page).toHaveURL(/#S2\.1$/);
  });
});

test.describe('discovery (stage 2)', () => {
  const fresh = () =>
    at('S2.5', BARISTA, (s) => {
      s.experiences = [{ ...s.experiences[0]!, cards: [], sortDone: false, rounds: 1 }];
      s.skills = [];
    });

  test('sorts a round with the keyboard, undoes one, and grows a line', async ({ page }) => {
    await seed(page, fresh());
    await open(page, '/en/play');
    await expect(page).toHaveURL(/#S2\.5$/);
    const deck = page.locator('[aria-roledescription="deck"]');
    // The role is barista, so taking orders comes before the shop's usual first card (serving customers).
    await expect(deck).toContainText('You took orders and got them right.');
    await deck.focus();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('u');
    for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowRight']) await page.keyboard.press(key);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Did you do anything else?');
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page).toHaveURL(/#S2\.6$/);
    await page.getByRole('button', { name: '50 to 100' }).click();
    await expect(page.getByText('Serve 50 to 100 customers a day').first()).toBeVisible();
  });

  test('the three sort buttons are always there and big enough', async ({ page }) => {
    await seed(page, fresh());
    await open(page, '/en/play');
    for (const name of ['Not me', 'Did this', 'Did this a lot!']) {
      const box = await page.getByRole('button', { name, exact: true }).first().boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(48);
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(48);
    }
  });

  test('the answers line up with the card, and undo is a tap away (R-19, R-21)', async ({ page }) => {
    await seed(page, fresh());
    await open(page, '/en/play');
    const deck = page.locator('[aria-roledescription="deck"]');
    const undo = page.getByRole('button', { name: 'Undo last card' });
    await expect(undo).toBeHidden();
    await settled(page);
    const boxes = await Promise.all(['Not me', 'Did this', 'Did this a lot!'].map(async (name) => (await page.getByRole('button', { name, exact: true }).boundingBox())!));
    const card = (await deck.boundingBox())!;
    expect(Math.abs(boxes[0]!.x - card.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(boxes[2]!.x + boxes[2]!.width - card.x - card.width)).toBeLessThanOrEqual(1);
    for (const box of boxes) expect([Math.round(box.width), Math.round(box.height)]).toEqual([Math.round(boxes[0]!.width), Math.round(boxes[0]!.height)]);
    const first = (await deck.getAttribute('aria-label'))!;
    await page.getByRole('button', { name: 'Did this', exact: true }).click();
    await expect(deck).not.toHaveAttribute('aria-label', first);
    await expectNoAxeViolations(page);
    await undo.click();
    await expect(deck).toHaveAttribute('aria-label', first);
    await expect(undo).toBeHidden();
    await expect(deck).toBeFocused();
  });

  test('the skills found: the reason under each, one tap to add, and nothing lost (R-102)', async ({ page }) => {
    await seed(page, at('S2.7', BARISTA, (s) => (s.skills = [])));
    await open(page, '/en/play');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Which skills do you want on your CV?');
    const rows = page.getByRole('list', { name: 'Which skills do you want on your CV?' }).getByRole('button');
    const service = page.getByRole('button', { name: /^Customer service/ });
    await expect(service).toHaveAccessibleName('Customer service Serve 50 to 100 customers a day in English and French');
    // Nothing is ticked for them.
    for (const row of await rows.all()) await expect(row).toHaveAttribute('aria-pressed', 'false');
    await expectNoAxeViolations(page);
    await service.press('Enter');
    await expect(service).toHaveAttribute('aria-pressed', 'true');
    await rows.nth(1).click();
    await rows.nth(1).click();
    await expect(rows.nth(1)).toHaveAttribute('aria-pressed', 'false');
    await expectNoAxeViolations(page);
    const order = await rows.allTextContents();
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('petit-pas:state')!).state.skills);
    expect(await saved()).toEqual([{ skillId: 's.customer-service', status: 'added', order: 0 }]);
    // The same screen after coming back.
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(service).toHaveAttribute('aria-pressed', 'true');
    expect(await rows.allTextContents()).toEqual(order);
  });

  test('finds a recruiter-ready role from everyday words and supports naming after sorting tasks', async ({ page }) => {
    await seed(
      page,
      at('S2.3', BARISTA, (s) => {
        s.experiences = [{ ...s.experiences[0]!, roleId: undefined, customTitle: undefined, nameLater: false, cards: [], sortDone: false, rounds: 1 }];
      }),
    );
    await open(page, '/en/play');
    await page.getByLabel('Your role, or what you did').fill('drove a van');
    await page.getByRole('group', { name: 'Which job is closest?' }).getByRole('button', { name: /Delivery driver/ }).click();
    // A description becomes the job's title, and the person can switch (R-114).
    await expect(page.locator('[data-title-pick]')).toHaveText('Delivery driver');
    await page.getByRole('button', { name: 'Use “drove a van” instead' }).click();
    await expect(page.locator('[data-title-pick]')).toHaveText('drove a van');
    await page.getByRole('button', { name: 'Use “Delivery driver” instead' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S2\.4$/);

    // Go back and pick "Help me name it later" to verify the tasks-first reverse lookup.
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('button', { name: 'Help me name it later' }).click();
    await expect(page).toHaveURL(/#S2\.4$/);
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S2\.5$/);
    const deck = page.locator('[aria-roledescription="deck"]');
    await deck.focus();
    for (const key of ['ArrowRight', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'ArrowLeft']) await page.keyboard.press(key);
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page).toHaveURL(/#S2\.5b$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Based on what you did, which role fits best?');
  });
});

/** The walkthrough CV turned into an IT support one, on a given step. */
function itSupport(stepId: string, itemId?: string, change?: (s: Seed) => void) {
  return at(stepId, itemId, (s) => {
    const cards = (['IT1', 'IT2', 'IT3', 'IT4', 'T03'] as const).map((cardId, order) => ({ cardId, sort: 'lots' as const, picks: {}, order, hidden: false }));
    s.experiences = [{ ...s.experiences[0]!, decks: ['digital'], worlds: ['digital'], roleId: 'support', current: false, cards }];
    s.skills = [];
    s.tools = [];
    s.toolPicks = [];
    s.scenarioAnswers = [];
    change?.(s);
  });
}

test.describe('"More below" (R-82)', () => {
  test('shows while answers are hidden, scrolls to them, then goes away', async ({ page }) => {
    await seed(page, itSupport('S2.4b', BARISTA));
    await open(page, '/en/play');
    const more = page.getByRole('button', { name: 'More below' });
    await expect(more).toBeVisible();
    await settled(page);
    expect((await new AxeBuilder({ page }).include('[data-more]').analyze()).violations.map((v) => v.id)).toEqual([]);
    const before = await page.evaluate(() => window.scrollY);
    // With the keyboard, all the way to the end: focus is never lost when the button goes.
    await more.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 100);
    for (let i = 0; i < 12 && (await more.isVisible()); i++) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(600);
    }
    await expect(more).toBeHidden();
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BUTTON');
    await expect(page).toHaveURL(/#S2\.4b$/);
  });

  test('never covers the answers under a card that are already in view', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Computer windows only.');
    for (const height of [780, 810, 860, 900]) {
      await page.setViewportSize({ width: 1440, height });
      await page.goto('/fr/about');
      await page.evaluate((value) => localStorage.setItem('petit-pas:state', value), JSON.stringify({ state: itSupport('S2.5', BARISTA, (s) => { s.experiences[0]!.cards = []; s.experiences[0]!.sortDone = false; }), version: 1 }));
      await open(page, '/fr/play');
      const more = page.getByRole('button', { name: 'Voir plus bas' });
      const label = page.getByRole('button', { name: 'Je l’ai fait' });
      await expect(label).toBeVisible();
      await settled(page);
      if (!(await more.isVisible())) continue;
      const [m, l] = [(await more.boundingBox())!, (await label.boundingBox())!];
      expect(l.y + l.height, `${height} px high`).toBeLessThanOrEqual(m.y);
    }
  });

  test('stays away when everything is in view', async ({ page }) => {
    await seed(page, at('S1.2'));
    await open(page, '/en/play');
    await expect(page.getByRole('button', { name: 'Skip for now' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'More below' })).toBeHidden();
  });
});

test.describe('short computer windows', () => {
  for (const lang of ['en', 'fr']) {
    for (const height of [549, 640, 720]) {
      test(`the card and its three answers are in view without scrolling (${lang}, ${height} px high)`, async ({ page, isMobile }) => {
        test.skip(isMobile, 'Computer windows only.');
        await page.setViewportSize({ width: 1067, height });
        await seed(page, at('S2.5', BARISTA, (s) => { s.experiences[0]!.cards = []; s.experiences[0]!.sortDone = false; s.settings.menuFolded = true; }));
        await open(page, `/${lang}/play`);
        const deck = page.locator('[aria-roledescription="deck"]');
        await expect(deck).toBeInViewport({ ratio: 1 });
        const bar = (await page.getByRole('button', { name: /^(Skip for now|Passer pour l’instant)$/ }).boundingBox())!;
        const answers = page.getByRole('button', { name: /^(Not me|Did this|Did this a lot!|Pas moi|Je l’ai fait|Souvent\s?!)$/ });
        await expect(answers).toHaveCount(3);
        for (const answer of await answers.all()) {
          const box = (await answer.boundingBox())!;
          expect(box.y + box.height).toBeLessThanOrEqual(bar.y);
        }
      });
    }
  }
});

test.describe('role kits (R-76)', () => {
  for (const lang of ['en', 'fr']) {
    test(`pointing at an answer previews it without moving the answer buttons (${lang})`, async ({ page }) => {
      await seed(page, itSupport('S2.6', BARISTA));
      await open(page, `/${lang}/play`);
      const chips = page.locator('main button[data-selected]');
      const tops = () => chips.evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().top + window.scrollY)));
      for (const round of [1, 2]) {
        await expect(chips.first()).toBeVisible();
        await page.mouse.move(2, 2);
        await settled(page);
        const still = await tops();
        for (let i = 0; i < still.length; i++) {
          await chips.nth(i).hover();
          await settled(page);
          expect(await tops(), `question ${round}, answer ${i + 1}`).toEqual(still);
        }
        if (round === 1) await chips.last().click();
      }
    });
  }

  test('shows its own cards, tools, knowledge and situations, and they reach the CV', async ({ page }) => {
    await seed(page, itSupport('S2.5', BARISTA, (s) => { s.experiences[0]!.cards = []; s.experiences[0]!.sortDone = false; }));
    await open(page, '/en/play');
    const deck = page.locator('[aria-roledescription="deck"]');
    await expect(deck).toContainText('You figured out why a computer, an app or an account wasn’t working.');
    await deck.focus();
    for (const key of ['ArrowUp', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowRight']) await page.keyboard.press(key);
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page).toHaveURL(/#S2\.6$/);
    await page.getByRole('button', { name: 'Wi-Fi and network' }).click();
    await page.getByRole('button', { name: 'Family and friends' }).click();
    await expect(page.getByText('Diagnosed and fixed Wi-Fi and network problems for family and friends').first()).toBeVisible();
  });

  test('a UX / UI designer in an office gets design cards', async ({ page }) => {
    const ux = (stepId: string, itemId?: string, sorted = true) =>
      itSupport(stepId, itemId, (s) => {
        const cards = sorted ? (['UX1', 'UX2', 'UX3'] as const).map((cardId, order) => ({ cardId, sort: 'lots' as const, picks: {}, order, hidden: false })) : [];
        Object.assign(s.experiences[0]!, { decks: ['office'], worlds: ['office'], roleId: 'ux-designer', cards, sortDone: sorted });
      });
    await seed(page, ux('S2.5', BARISTA, false));
    await open(page, '/en/play');
    const deck = page.locator('[aria-roledescription="deck"]');
    for (const text of ['You sketched screens', 'You made a clickable version', 'You asked people questions', 'You kept colours', 'You changed a design']) {
      await expect(deck).toContainText(text);
      await deck.focus();
      await page.keyboard.press('ArrowRight');
    }
    await expect(page.getByRole('list', { name: 'Did you do anything else?' }).getByRole('button').first()).toContainText('You interviewed people');
  });

  for (const [roleId, card, name, tools] of [
    ['software-dev', 'DV1', 'Programming languages', ['Python', 'Java', 'JavaScript', 'HTML and CSS']],
    ['qa-tester', 'QA1', 'Test cases and bugs', ['Jira', 'Microsoft Excel', 'Azure DevOps', 'TestRail']],
    ['data-analyst', 'DA1', 'Spreadsheets and lists', ['Microsoft Excel', 'Google Sheets', 'Power Query']],
    ['sales-rep', 'SA1', 'Client databases (CRM)', ['Salesforce', 'Customer databases (CRM)', 'HubSpot']],
    ['urban-planning-assistant', 'UP1', 'Maps and GIS', ['ArcGIS', 'QGIS', 'ArcGIS Online', 'ArcGIS StoryMaps']],
    ['project-coordinator', 'PC1', 'Planning and tracking', ['Jira', 'Trello', 'Microsoft Project', 'Asana']],
  ] as const)
    test(`${roleId}: own tools, then knowledge, then two situations`, async ({ page }) => {
      await seed(page, itSupport('S3.4', undefined, (s) => {
        Object.assign(s.experiences[0]!, { decks: ['office'], worlds: ['office'], roleId, cards: [{ cardId: card, sort: 'lots', picks: {}, order: 0, hidden: false }] });
      }));
      await open(page, '/en/play');
      await page.getByRole('button', { name: new RegExp(`^${name.replace(/[()]/g, '\\$&')}`) }).click();
      const texts = await page.getByRole('group', { name }).getByRole('button').allTextContents();
      expect(texts.slice(0, tools.length)).toEqual([...tools]);
      await expect(page.getByText('Money and tills')).toHaveCount(0);
      await page.getByRole('button', { name: 'None of these for now' }).click();
      await expect(page).toHaveURL(/#S3\.5b$/);
      await page.getByRole('button', { name: 'None of these' }).click();
      await expect(page).toHaveURL(/#S3\.5c$/);
      await page.getByRole('button', { name: 'I’m not sure' }).click();
      await expect(page).toHaveURL(/#S3\.5d$/);
    });

  const skillsStep = (stepId: string, roleId: string) =>
    itSupport(stepId, BARISTA, (s) => {
      Object.assign(s.experiences[0]!, { decks: ['office'], worlds: ['office'], roleId, cards: [], sortDone: false });
      Object.assign(s, { toolPicks: [], tools: [], knowledge: [], skills: [], scenarioAnswers: [], canDo: [], countOn: [] });
    });

  test('your skills: four screens, then the cards follow the picks (R-77)', async ({ page }) => {
    await seed(page, skillsStep('S2.4b', 'ux-designer'));
    await open(page, '/en/play');
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText('Which tools have you used?');
    await expectNoAxeViolations(page);
    // Every group starts closed, so the whole list shows.
    await expect(page.locator('main h2 button[aria-expanded="true"]')).toHaveCount(0);
    // What job ads often ask for has a star, comes first in its group, and is named on the closed group (R-101).
    await expect(page.locator('[data-star-note]')).toHaveText('Often in job ads. Pick only what you’ve really used.');
    await expect(page.getByRole('button', { name: /^Design and prototypes/ })).toContainText('Figma, Adobe XD');
    await page.getByRole('button', { name: /^Design and prototypes/ }).click();
    const design = page.getByRole('group', { name: 'Design and prototypes' }).getByRole('button');
    expect((await design.allTextContents()).slice(0, 2)).toEqual(['Figma', 'Adobe XD']);
    await expect(design.nth(1)).toHaveAccessibleDescription('Often in job ads. Pick only what you’ve really used.');
    await expect(page.getByRole('button', { name: 'Sketch', exact: true })).toHaveAccessibleDescription('');
    await expect(page.getByRole('group', { name: 'Design and prototypes' }).locator('svg.lucide-star')).toHaveCount(2);
    await design.first().click();
    // The check takes the star's place.
    await expect(page.getByRole('group', { name: 'Design and prototypes' }).locator('svg.lucide-star')).toHaveCount(1);
    await page.getByRole('button', { name: 'Sketch', exact: true }).click();
    // One group open at a time. The closed one says what was picked in it.
    await page.getByRole('button', { name: /^Images and motion/ }).click();
    await expect(page.getByRole('button', { name: /^Design and prototypes/ })).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('button', { name: /^Design and prototypes/ })).toContainText('Figma, Sketch2 picked');
    await page.getByRole('button', { name: 'Canva', exact: true }).click();
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(h1).toHaveText('What have you learned about?');
    await expect(page.locator('main h2 button[aria-expanded="true"]')).toHaveCount(0);
    await page.getByRole('button', { name: /^Design principles/ }).click();
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Typography' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(h1).toHaveText('What can you do, even a little?');
    await page.getByRole('button', { name: /^Understand users/ }).click();
    const test = page.getByRole('button', { name: 'I can test an idea with people' });
    await expect(page.getByText('Usability testing')).toHaveCount(0);
    await test.click();
    await expect(test).toHaveAttribute('aria-pressed', 'true');
    await expect(test).toContainText('Usability testing');
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(h1).toHaveText('What do people count on you for?');
    for (const name of ['I notice small details', 'I listen well', 'I come up with new ideas']) await page.getByRole('button', { name }).click();
    await expect(page.getByRole('button', { name: 'I think ahead' })).toBeDisabled();
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page).toHaveURL(/#S2\.5$/);
    await expect(page.locator('[aria-roledescription="deck"]')).toContainText('You asked people questions');
    // The answer buttons are in reach without scrolling, on a short laptop screen too.
    const button = (await page.getByRole('button', { name: 'Did this', exact: true }).boundingBox())!;
    const bar = (await page.getByRole('button', { name: 'I’m stuck' }).boundingBox())!;
    expect(button.y + button.height).toBeLessThanOrEqual(bar.y);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('petit-pas:state')!).state);
    expect(saved).toMatchObject({ toolPicks: ['h.figma', 'h.sketch', 'h.canva'], knowledge: ['k.typography'], canDo: ['UX3'], countOn: ['s.attention-to-detail', 's.active-listening', 's.creativity'] });

    // Back shows the picks again.
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page.getByRole('button', { name: 'I listen well' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('a specific title stays on the CV, and the closest job keeps its questions (R-114)', async ({ page }) => {
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('petit-pas:state')!).state.experiences[0]);
    await seed(page, at('S2.3', BARISTA, (s) => {
      s.experiences = [{ ...s.experiences[0]!, decks: ['digital'], worlds: ['tech'], roleId: undefined, customTitle: undefined, nameLater: false, cards: [], sortDone: false, rounds: 1 }];
      Object.assign(s, { toolPicks: [], tools: [], knowledge: [], skills: [], scenarioAnswers: [], canDo: [], countOn: [] });
    }));
    await open(page, '/en/play');
    const field = page.getByLabel('Your role, or what you did');
    const closest = page.getByRole('group', { name: 'Which job is closest?' });
    await field.fill('Firmware engineer');
    await expect(page.locator('[data-title-pick]')).toHaveText('Firmware engineer');
    await closest.getByRole('button', { name: /^Software developer/ }).click();
    await expect(page.locator('[data-title-pick]')).toHaveText('Firmware engineer');
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S2\.3b$/);
    await expect(page.locator('[data-title-pick]')).toHaveText('Firmware engineer');
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S2\.3c$/); // links to their work (R-118)
    await page.getByRole('button', { name: 'Skip for now' }).click();
    await expect(page).toHaveURL(/#S2\.4$/);
    expect(await saved()).toMatchObject({ roleId: 'software-dev', customTitle: { en: 'Firmware engineer' } });
    // Back shows both answers. "None of these" is an answer too, and it stays.
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(field).toHaveValue('Firmware engineer');
    await expect(closest.getByRole('button', { name: /^Software developer/ })).toHaveAttribute('aria-pressed', 'true');
    await closest.getByRole('button', { name: 'None of these' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S2\.4$/);
    expect((await saved()).roleId).toBeUndefined();
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(closest.getByRole('button', { name: 'None of these' })).toHaveAttribute('aria-pressed', 'true');

    // A specialty needs no second question on S2.3, pre-selects itself on S2.3b, and its own tools come first (R-115).
    await field.fill('Android developer');
    await expect(closest).toBeHidden();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S2\.3b$/);
    await expect(page.getByRole('button', { name: /^Android developer/ })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Continue' }).click();
    // Links to their work (R-118): GitHub first for a developer.
    await expect(page).toHaveURL(/#S2\.3c$/);
    await expect(page.locator('#step input').first()).toHaveAttribute('placeholder', 'github.com/aminadiallo');
    await page.getByRole('button', { name: 'Skip for now' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S2\.4b$/);
    expect(await saved()).toMatchObject({ roleId: 'software-dev', focus: 'android' });
    // The track's own group comes first, and every group starts closed (R-77).
    await expect(page.locator('main h2 button[aria-expanded]').first()).toContainText('Programming languages');
    await expect(page.locator('main h2 button[aria-expanded="true"]')).toHaveCount(0);
    await page.getByRole('button', { name: /^Programming languages/ }).click();
    await expect(page.locator('#step button[aria-pressed]').first()).toHaveText('Kotlin');
    await expect(page.getByText('Often in job ads')).toBeHidden();
    // The same for the topics and for "What can you do", also after a pick that puts a group first.
    await page.getByRole('button', { name: 'Kotlin', exact: true }).click();
    for (const step of [/#S2\.4e$/, /#S2\.4c$/]) {
      await page.getByRole('button', { name: step.source.includes('4e') ? 'Continue' : 'None of these' }).click();
      await expect(page).toHaveURL(step);
      await expect(page.locator('#step button[aria-expanded]:not([title])').first()).toBeVisible();
      await expect(page.locator('#step button[aria-expanded="true"]')).toHaveCount(0);
    }
  });

  test('a sales representative is found by a short name, and gets sales tools, topics and cards', async ({ page }) => {
    await seed(page, at('S2.3', BARISTA, (s) => {
      s.experiences = [{ ...s.experiences[0]!, decks: ['office'], worlds: ['office'], roleId: undefined, customTitle: undefined, nameLater: false, cards: [], sortDone: false, rounds: 1 }];
      Object.assign(s, { toolPicks: [], tools: [], knowledge: [], skills: [], scenarioAnswers: [], canDo: [], countOn: [] });
    }));
    await open(page, '/en/play');
    await page.getByLabel('Your role, or what you did').fill('sales rep');
    await page.getByRole('button', { name: /Sales representative/ }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    // The type of sales, then LinkedIn (R-124).
    await expect(page).toHaveURL(/#S2\.3b$/);
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S2\.3c$/);
    await page.locator('#step').getByRole('textbox').fill('amina');
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S2\.4b$/);
    await page.getByRole('button', { name: /^Client databases/ }).click();
    await page.getByRole('button', { name: 'Salesforce', exact: true }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: /^Selling methods/ }).click();
    await page.getByRole('button', { name: 'Handling objections' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: /^Present and close/ }).click();
    await page.getByRole('button', { name: 'I can talk about price and close a sale' }).click();
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'I listen well' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.locator('[aria-roledescription="deck"]')).toContainText('You talked about price');
  });

  test('a student of human environment finds a role, and gets planning tools, topics and cards', async ({ page }) => {
    await seed(page, at('S2.3', BARISTA, (s) => {
      s.experiences = [{ ...s.experiences[0]!, decks: ['office'], worlds: ['office'], roleId: undefined, customTitle: undefined, nameLater: false, cards: [], sortDone: false, rounds: 1 }];
      Object.assign(s, { toolPicks: [], tools: [], knowledge: [], skills: [], scenarioAnswers: [], canDo: [], countOn: [] });
    }));
    await open(page, '/en/play');
    await page.getByLabel('Your role, or what you did').fill('human environment');
    await page.getByRole('button', { name: /Urban planning assistant/ }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S2\.4b$/);
    await page.getByRole('button', { name: /^Maps and GIS/ }).click();
    await page.getByRole('button', { name: 'QGIS', exact: true }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: /^City planning/ }).click();
    await page.getByRole('button', { name: 'Land use' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'I can make or update a map' }).click();
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'I listen well' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.locator('[aria-roledescription="deck"]')).toContainText('You made a map');
  });

  test('your skills: "not sure" is always fine, with the keyboard too', async ({ page }) => {
    await seed(page, skillsStep('S2.4b', 'data-analyst'));
    await open(page, '/en/play');
    for (const [name, url] of [['None of these', /#S2\.4e$/], ['None of these', /#S2\.4c$/], ['I’m not sure', /#S2\.4d$/], ['I’m not sure', /#S2\.5$/]] as const) {
      await page.getByRole('button', { name }).focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(url);
    }
    await expect(page.locator('[aria-roledescription="deck"]')).toContainText('You cleaned up messy data or lists.');
  });

  test('tools: a group opened low on the screen moves clear of the Continue bar', async ({ page }) => {
    await seed(page, skillsStep('S2.4b', 'software-dev'));
    await open(page, '/en/play');
    await page.getByRole('button', { name: /^Databases/ }).click();
    const chips = page.getByRole('group', { name: 'Databases' });
    const next = page.getByRole('button', { name: 'Continue' });
    await expect
      .poll(async () => {
        const [c, n] = [(await chips.boundingBox())!, (await next.boundingBox())!];
        return c.y + c.height <= n.y;
      })
      .toBe(true);
  });

  test('tools: a software developer sees only their tools, and can add one we do not have (R-77)', async ({ page }) => {
    await seed(page, skillsStep('S2.4b', 'software-dev'));
    await open(page, '/en/play');
    const groups = page.locator('main h2 button[aria-expanded]');
    await expect(groups).toHaveCount(9);
    for (let i = 0; i < 9; i++) {
      if ((await groups.nth(i).getAttribute('aria-expanded')) === 'false') await groups.nth(i).click();
      await expect(page.locator('main')).not.toContainText(/Cash|Point-of-sale|Payment|Inventory|Merchandising|Childcare|Food/);
    }
    const box = page.getByRole('textbox', { name: 'Find a tool' });
    // A tool from the list: picked where it belongs.
    await box.fill('k8s');
    await box.press('Enter');
    await expect(page.getByRole('button', { name: /^Cloud and going live/ })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('button', { name: 'Kubernetes' })).toHaveAttribute('aria-pressed', 'true');
    await expect(box).toHaveValue('');
    await expect(box).toBeFocused();
    // One we don't have, typed. And one from another line of work, only because they looked for it.
    await box.fill('  Perl ');
    await page.getByRole('button', { name: 'Add “Perl”' }).click();
    await box.fill('till');
    await page.getByRole('button', { name: 'Point-of-sale (POS) systems' }).click();
    const added = page.getByRole('group', { name: 'You added' });
    await expect(added.getByRole('button')).toHaveText(['Perl', 'Point-of-sale (POS) systems']);
    await expectNoAxeViolations(page);
    // Typed again: found, not added twice.
    await box.fill('perl');
    await expect(page.getByRole('button', { name: /^Add “/ })).toHaveCount(0);
    await box.fill('');
    await added.getByRole('button', { name: /Point-of-sale/ }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('petit-pas:state')!).state);
    expect(await read()).toMatchObject({ toolPicks: ['h.kubernetes', 'h.own-a'], ownTools: [{ id: 'h.own-a', name: 'Perl' }] });
    // Still there after coming back, and gone for good with "None of these".
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page.getByRole('group', { name: 'You added' }).getByRole('button')).toHaveText(['Perl']);
    await page.getByRole('button', { name: 'None of these' }).click();
    await expect(page).toHaveURL(/#S2\.4e$/);
    expect(await read()).toMatchObject({ toolPicks: [], ownTools: [] });
  });

  test('tools: pick as many as you like, then the best ones for the CV (R-78)', async ({ page }) => {
    await seed(page, skillsStep('S2.4b', 'software-dev'));
    await open(page, '/en/play');
    const names = ['HTML and CSS', 'JavaScript', 'TypeScript', 'Python', 'Java', 'C#', 'C++', 'C', 'PHP', 'Go', 'Kotlin', 'Swift', 'Rust', 'Ruby'];
    await page.getByRole('button', { name: /^Programming languages/ }).click();
    const list = page.getByRole('group', { name: 'Programming languages' });
    for (const name of names) await list.getByRole('button', { name, exact: true }).click();
    await expect(page.getByRole('button', { name: /^Programming languages/ })).toContainText('14 picked');
    await expect(list.getByRole('button', { name: 'Dart' })).toBeEnabled();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'None of these' }).click();

    // The best ones wait until all the jobs are in (R-78).
    await expect(page).toHaveURL(/#S2\.4c$/);
    await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('petit-pas:state')!);
      saved.state.progress.cursor = { stepId: 'S3.4b' };
      localStorage.setItem('petit-pas:state', JSON.stringify(saved));
    });
    await page.goto('/en/about');
    await open(page, '/en/play');
    await expect(page.getByText('Your CV has room for 8.')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Which tools are your best?');
    const best = page.getByRole('group', { name: 'Which tools are your best?' });
    await expect(best.getByRole('button')).toHaveText(names); // only what they picked
    await expect(best.locator('svg.lucide-star')).toHaveCount(3); // the star helps to choose, too (R-101)
    await expect(best.getByRole('button', { name: 'Python' })).toHaveAccessibleDescription('Often in job ads');
    await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
    await expectNoAxeViolations(page);
    await best.getByRole('button', { name: 'Rust' }).click();
    await expect(page.getByText('1 of 8 chosen')).toBeVisible();
    await page.getByRole('button', { name: 'Suggest for me' }).click();
    await expect(page.getByText('8 of 8 chosen')).toBeVisible();
    await expect(best.getByRole('button', { name: 'Rust' })).toHaveAttribute('aria-pressed', 'true');
    await expect(best.getByRole('button', { name: 'Ruby' })).toBeDisabled();
    await expectNoAxeViolations(page);
    // A swap.
    await best.getByRole('button', { name: 'Java', exact: true }).click();
    await best.getByRole('button', { name: 'Ruby' }).click();
    await expect(page.getByText('To swap, take one off first.')).toBeVisible();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S3\.5$/);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('petit-pas:state')!).state);
    expect(saved.toolPicks).toHaveLength(14);
    expect(saved.best).toEqual(['h.rust', 'h.python', 'h.javascript', 'h.html-css', 'h.typescript', 'h.csharp', 'h.cpp', 'h.ruby']);
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page.getByText('8 of 8 chosen')).toBeVisible();
  });

  test('tools: a second job has its own list and its own room, and never touches the first job’s tools', async ({ page }) => {
    const first = ['h.python', 'h.react', 'h.own-a'];
    const s = skillsStep('S2.4b', 'software-dev');
    s.toolPicks = first;
    s.ownTools = [{ id: 'h.own-a', name: 'Perl' }];
    s.experiences.push({ ...s.experiences[0]!, id: 'second01', roleId: 'ux-designer' });
    s.progress.cursor = { stepId: 'S2.4b', itemId: 'second01' };
    await seed(page, s);
    await open(page, '/en/play');
    await page.getByRole('button', { name: /^Design and prototypes/ }).click();
    await expect(page.getByRole('group', { name: 'You added' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Figma', exact: true })).toBeEnabled();
    await page.getByRole('button', { name: 'None of these' }).click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('petit-pas:state')!).state);
    expect(saved).toMatchObject({ toolPicks: first, ownTools: [{ name: 'Perl' }] });
  });

  test('your skills: a pick with no example comes back in the skill list, never on the CV by itself', async ({ page }) => {
    await seed(page, itSupport('S3.6', undefined, (s) => {
      Object.assign(s, { canDo: ['IT2'], countOn: [], toolPicks: [], tools: [], knowledge: [], skills: [], scenarioAnswers: [] });
      s.experiences[0]!.cards = [{ cardId: 'IT4', sort: 'did', picks: {}, order: 0, hidden: false }];
    }));
    await open(page, '/en/play');
    await expect(page.getByRole('heading', { level: 2, name: 'You also picked these' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Computer and phone setup/ })).toHaveAttribute('aria-pressed', 'false');
  });

  test('writes an IT support intro', async ({ page }) => {
    await seed(page, itSupport('S6.1', undefined, (s) => { s.profile.fields = ['digital']; }));
    await open(page, '/en/play');
    await page.getByRole('button', { name: '1 to 2 years' }).click();
    await expect(page.getByText('IT support assistant with 1 to 2 years of experience.').first()).toBeVisible();
    await expect(page.getByText(/digital content/i)).toHaveCount(0);
  });

  test('changes the years with the job the intro is about', async ({ page }) => {
    await seed(page, itSupport('S6.1', undefined, (s) => {
      const it = { ...s.experiences[0]!, start: { year: 2024, month: 1 }, end: { year: 2024, month: 7 } };
      const cafe = { ...it, id: 'cafe0001', decks: ['shops' as const], worlds: ['shops' as const], roleId: 'barista', start: { year: 2019, month: 1 }, end: { year: 2023, month: 1 } };
      s.experiences = [it, cafe];
      s.profile = { fields: [] };
    }));
    await open(page, '/en/play');
    await expect(page.locator('#intro-preview')).toHaveText('IT support assistant.');
    await expect(page.getByRole('button', { name: 'Less than a year' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Customer service in shops' }).click();
    await expect(page.getByText('Barista with more than 3 years of experience in shops, cafés and restaurants.').first()).toBeVisible();
  });

  test('stage 3 goes from tools to knowledge to two situations, then groups the skills', async ({ page }) => {
    await seed(page, itSupport('S3.4'));
    await open(page, '/en/play');
    await page.getByRole('button', { name: /^Systems/ }).click();
    const tools = page.getByRole('group', { name: 'Systems' });
    await expect(tools.getByRole('button')).toHaveText(['Windows', 'macOS', 'Linux', 'Windows Server', 'iOS', 'Android', 'ChromeOS']);
    await tools.getByRole('button', { name: 'Windows', exact: true }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'I can do it on my own' }).click();
    await expect(page).toHaveURL(/#S3\.5b$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('What did you need to know for this work?');
    await page.getByRole('button', { name: /^Networks and cloud/ }).click();
    await page.getByRole('button', { name: 'Network and Wi-Fi basics' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('button', { name: 'Stay calm and check the basics' }).click();
    // One tap: nothing asks if it was "for real" (R-125).
    await expect(page).toHaveURL(/#S3\.5d$/);
    await page.getByRole('button', { name: 'Sort them by what blocks people most' }).click();
    await expect(page).toHaveURL(/#S3\.6$/);
    for (const name of ['Practical skills', 'Knowledge', 'Personal skills']) await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
    await page.getByRole('button', { name: /^Network and Wi-Fi basics/ }).click();
    // One situation is not proof: its skill waits apart, not ticked (R-24, R-25, R-125).
    await expect(page.getByRole('list', { name: 'You also picked these' }).getByRole('button', { name: /^Time management/ })).toHaveAttribute('aria-pressed', 'false');
    await open(page, '/en/cv');
    await expect(page.getByRole('article', { name: 'Your CV' }).getByText('Knowledge: Network and Wi-Fi basics')).toBeVisible();
  });
});

test('three types of skills: named above the question, on the list and on the CV (R-89)', async ({ page }) => {
  const skills = (s: Seed) => {
    s.skills = ['h.barista', 's.teamwork', 'h.pos', 's.patience'].map((skillId, order) => ({ skillId, status: 'added' as const, order }));
  };
  await seed(page, at('S3.6', undefined, skills));
  await open(page, '/en/play');
  // No role kit here: the names are for everyone.
  await expect(page.getByRole('heading', { level: 3, name: 'Practical skills' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: 'Personal skills' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: 'Knowledge' })).toHaveCount(0);
  // A skill moves among its own type, so one press is enough to see it move on the CV.
  await expect(page.getByRole('button', { name: 'Move up: Teamwork' })).toBeDisabled();
  await page.getByRole('button', { name: 'Move up: Patience' }).click();
  await expect(page.getByRole('button', { name: 'Move up: Patience' })).toBeDisabled();
  await open(page, '/en/cv');
  const cv = page.getByRole('article', { name: 'Your CV' });
  await expect(cv.getByText(/^Tools and practical skills:/)).toBeVisible();
  await expect(cv.getByText('Personal skills: Patience, Teamwork')).toBeVisible();
});

test('a skill question says which type it asks about (R-89)', async ({ page }) => {
  await seed(page, at('S3.4'));
  await open(page, '/en/play');
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleDescription(/^Practical skills/);
  // The three types stand together, and only this one has its name (R-98).
  const sign = page.locator('[data-skill-type="practical"]');
  await expect(sign.locator('svg')).toHaveCount(3);
  await expect(sign).toHaveText('Practical skills');
  // Under the question and above the answers.
  const [question, line] = [(await page.locator('#step h1').boundingBox())!, (await sign.boundingBox())!];
  expect(line.y).toBeGreaterThan(question.y + question.height);
  const answers = await page.locator('#step input, #step button[aria-pressed], #step button[aria-expanded]:not([title])').evaluateAll((all) => all.map((el) => el.getBoundingClientRect().top));
  expect(Math.min(...answers)).toBeGreaterThan(line.y + line.height - 1);
});

test('the name of the type fits in French, on small and large screens (R-98)', async ({ page, isMobile }) => {
  for (const [width, height] of isMobile ? [[320, 640], [390, 760]] : [[1024, 600], [1280, 720], [1440, 900]])
    for (const step of ['S3.1', 'S3.4']) {
      await page.setViewportSize({ width: width!, height: height! });
      await page.goto('/fr/about');
      await page.evaluate((value) => localStorage.setItem('petit-pas:state', value), JSON.stringify({ state: at(step), version: 1 }));
      await open(page, '/fr/play');
      const over = await page.locator('[data-skill-type] p:visible').evaluateAll((all) =>
        all.map((p) => {
          const words = document.createRange();
          words.selectNodeContents(p);
          return words.getBoundingClientRect().right - p.closest('[data-skill-type]')!.getBoundingClientRect().right;
        }),
      );
      expect(Math.max(...over), `${step} at ${width}`).toBeLessThanOrEqual(1);
    }
});

test.describe('reduced motion (R-70)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('a skill can still be added, without a flight', async ({ page }) => {
    await seed(page, at('S2.7', BARISTA, (s) => (s.skills = [])));
    await open(page, '/en/play');
    const service = page.getByRole('button', { name: /^Customer service/ });
    await service.click();
    await expect(service).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-flying]')).toHaveCount(0);
  });
});

test.describe('ready to fly (stage 7)', () => {
  test('the checklist passes for a full CV that fits on one page', async ({ page }) => {
    await seed(page, stage7('S7.1'));
    await open(page, '/en/play');
    await expect(page.locator('#step li').getByRole('button')).toHaveCount(0, { timeout: 15_000 });
  });

  test('downloads a real PDF with the right name, then celebrates once', async ({ page }) => {
    const blocked: string[] = [];
    page.on('console', (m) => /Content Security Policy|Refused to/i.test(m.text()) && blocked.push(m.text()));
    await seed(page, stage7('S7.2'));
    await open(page, '/en/play');
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PDF' }).click()]);
    expect(blocked).toEqual([]);
    expect(download.suggestedFilename()).toBe('Amina-Diallo-CV-EN.pdf');
    const bytes = await (await download.createReadStream()).toArray();
    const head = Buffer.concat(bytes).subarray(0, 5).toString();
    expect(head).toBe('%PDF-');
    await expect(page.locator('[data-party]')).toHaveText('Your CV is ready.');
    await expect(page.getByText('1 page')).toBeVisible();
  });

  test('saves a copy, erases everything, and opens the copy again', async ({ page }) => {
    // Listen from the start: a click can otherwise come before the browser reports file windows.
    page.on('filechooser', () => {});
    await seed(page, stage7('S7.2'));
    await open(page, '/en/play');
    const [copy] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a copy' }).click()]);
    expect(copy.suggestedFilename()).toMatch(/^petit-pas-copy-\d{4}-\d{2}-\d{2}\.json$/);
    const file = await copy.path();

    await page.getByRole('button', { name: /^(Menu|Settings)$/ }).click();
    await page.getByRole('button', { name: 'Erase everything on this device' }).click();
    await page.getByRole('dialog', { name: 'Erase everything on this device' }).getByRole('button', { name: 'Erase everything', exact: true }).click();
    await expect(page).toHaveURL(/\/en$/);
    await page.locator('html[data-ready="true"]').waitFor();
    await expect(page.getByRole('link', { name: 'Let’s start' })).toBeVisible();

    await page.getByRole('button', { name: /^(Menu|Settings)$/ }).click();
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Open a copy' }).click()]);
    await chooser.setFiles(file);
    await page.getByRole('dialog', { name: 'Open a copy' }).getByRole('button', { name: 'Continue' }).click();
    await open(page, '/en/cv');
    await expect(page.getByRole('heading', { name: 'Amina Diallo', exact: true })).toBeVisible();
  });
});

test.describe('the full CV page', () => {
  test('hiding a line takes it out of the CV', async ({ page }) => {
    await seed(page, stage7('S7.2'));
    await open(page, '/en/cv#lines-1');
    const line = 'Process cash and card payments';
    const cv = page.getByRole('article', { name: 'Your CV' });
    await expect(cv.getByText(line)).toBeVisible();
    await page.getByRole('button', { name: `Hide this line: ${line}` }).click();
    await expect(cv.getByText(line)).toHaveCount(0);
  });

  test('shows each line’s meaning when the CV and app languages differ (R-31)', async ({ page }) => {
    await seed(page, stage7('S7.2'));
    await open(page, '/fr/cv');
    await expect(page.getByText('Encaissement des paiements comptants et par carte').first()).toBeVisible();
  });
});

test.describe('privacy (R-62)', () => {
  test('sends the security headers, and the page breaks none of them', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    const response = await page.goto('/en');
    const headers = response!.headers();
    expect(headers['content-security-policy']).toContain("connect-src 'self'");
    expect(headers['referrer-policy']).toBe('no-referrer');
    expect(headers['x-content-type-options']).toBe('nosniff');
    await page.locator('html[data-ready="true"]').waitFor();
    expect(errors.filter((e) => /Content Security Policy|Refused to/i.test(e))).toEqual([]);
  });

  test('the whole app talks only to its own site', async ({ page, baseURL }) => {
    const others: string[] = [];
    page.on('request', (r) => {
      if (!r.url().startsWith(baseURL!) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) others.push(r.url());
    });
    await seed(page, stage7('S7.2'));
    await open(page, '/en/play');
    await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PDF' }).click()]);
    await open(page, '/fr/cv');
    await open(page, '/fr/about');
    expect(others).toEqual([]);
  });
});

test.describe('roadmap (R-13)', () => {
  test('shows where you are, reopens a finished stage, and brings you back', async ({ page }) => {
    await seed(page, at('S3.1', undefined, (s) => (s.progress.completed = ['stage-0', 'stage-1', 'stage-2'])));
    await open(page, '/en');
    await page.getByRole('link', { name: 'Your path' }).click();
    await expect(page).toHaveURL(/\/en\/path$/);
    const road = page.getByRole('navigation', { name: 'Your path' });
    await expect(road.locator('ol > li')).toHaveCount(8);
    // The open stop lists its small steps: four for Skills.
    await expect(road.locator('ul > li')).toHaveCount(4);
    await expect(road.locator('[aria-current="step"]')).toContainText('Skills');
    // The next step starts open. Tapping a stop says what it is right under it, without leaving the page (R-91).
    const card = page.getByRole('main');
    await expect(card.getByText('Find the skills you already have.')).toBeVisible();
    await road.getByRole('button', { name: /^Profile/ }).click();
    await expect(card.getByText('A few sentences for the top of your CV. We write them last.')).toBeVisible();
    await expect(road.getByText('Your best example')).toBeVisible();
    // One at a time. A stage further on can be read, but not started yet. Tapping it again closes it.
    await expect(card.getByText('Find the skills you already have.')).toHaveCount(0);
    await expect(road.getByRole('button', { name: /^Profile/ })).toHaveAttribute('aria-expanded', 'true');
    await expect(road.getByRole('button', { name: /^(Look again|Open this step)$/ })).toHaveCount(0);
    await road.getByRole('button', { name: /^Profile/ }).click();
    await expect(road.getByRole('button', { name: /^Profile/ })).toHaveAttribute('aria-expanded', 'false');
    await expect(road.getByText('Your best example')).toHaveCount(0);
    await expect(page).toHaveURL(/\/en\/path$/);

    // Coming back to the roadmap always starts on the next step, not on the last stop tapped.
    await page.getByRole('link', { name: 'Continue where I left off' }).click();
    await expect(page).toHaveURL(/\/en\/play/);
    await goTo(page, 'Your path');
    await expect(card.getByText('Find the skills you already have.')).toBeVisible();

    await road.getByRole('button', { name: /^Name and contact/ }).click();
    await page.getByRole('button', { name: 'Look again', exact: true }).click();
    await expect(page).toHaveURL(/\/en\/play/);
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuetext', /^(Step 2 of 8|4 small steps left · Next: .+)$/);

    await goTo(page, 'Your path');
    await page.getByRole('navigation', { name: 'Your path' }).getByRole('button', { name: /^Skills/ }).click();
    await page.getByRole('button', { name: 'Open this step' }).click();
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuetext', /^(Step 4 of 8|\d small steps left · Next: Education)$/);
  });
});

test.describe('roadmap, one level deeper (R-92)', () => {
  test('a small step of Work Experience shows one example', async ({ page }) => {
    await seed(page, at('S3.1', undefined, (s) => (s.progress.completed = ['stage-0', 'stage-1', 'stage-2'])));
    await open(page, '/en/path');
    const road = page.getByRole('navigation', { name: 'Your path' });
    await road.getByRole('button', { name: /^Work Experience/ }).click();
    const did = road.getByRole('button', { name: /^What you did there/ });
    const name = road.getByRole('button', { name: /^The skills it shows/ });
    await expect(did).toHaveAttribute('aria-expanded', 'false');
    await did.focus();
    await page.keyboard.press('Enter');
    await expect(road.getByText('Cared for 2 or 3 children, including meals and homework')).toBeVisible();
    await expect(road.getByText('Example', { exact: true })).toHaveCount(1);
    await expectNoAxeViolations(page);
    // One at a time, and a second tap closes it.
    await name.click();
    await expect(did).toHaveAttribute('aria-expanded', 'false');
    await expect(road.getByText('Childcare', { exact: true })).toBeVisible();
    await name.click();
    await expect(road.getByText('Example', { exact: true })).toHaveCount(0);
    await expect(page).toHaveURL(/\/en\/path$/);
  });

  test('every small step of every stage opens, and nothing makes the page scroll sideways', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await seed(page, at('S3.1', undefined, (s) => (s.progress.completed = ['stage-0', 'stage-1', 'stage-2'])));
    await open(page, '/fr/path');
    const road = page.getByRole('navigation', { name: 'Votre parcours' });
    await expect(road.locator('.road-stop')).toHaveCount(8);
    let steps = 0;
    for (const stop of await road.locator('.road-stop').all()) {
      if ((await stop.getAttribute('aria-expanded')) === 'false') await stop.click();
      for (const step of await road.locator('ul > li > button').all()) {
        await step.click();
        await expect(step).toHaveAttribute('aria-expanded', 'true');
        await expect(road.getByText('Exemple', { exact: true })).toHaveCount(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
        steps++;
      }
    }
    expect(steps).toBe(25);
  });
});

test.describe('what is left and what comes next (R-80)', () => {
  test('beside the CV map: one bar and one short line that count down', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await seed(page, at('S5.2', undefined, (s) => (s.progress.completed = ['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4'])));
    await open(page, '/en/play');
    const main = page.getByRole('main');
    const bar = page.getByRole('progressbar');
    await expect(bar).toHaveCount(1);
    // Beside the name, or under the bar where the question is narrow: one of the two shows.
    await expect(main.getByText('2 small steps left', { exact: true }).filter({ visible: true })).toHaveCount(1);
    await expect(main.getByText('Next: Profile', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /^On your CV/ })).toBeHidden();
    const before = Number(await bar.getAttribute('aria-valuenow'));
    await page.getByRole('button', { name: 'Skip for now' }).click();
    await expect(main.getByText('Last small step', { exact: true }).filter({ visible: true })).toHaveCount(1);
    await expect.poll(async () => Number(await bar.getAttribute('aria-valuenow'))).toBeGreaterThan(before);
  });

  test('on smaller screens: the eight parts and the CV button stay', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await seed(page, at('S5.2'));
    await open(page, '/en/play');
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuetext', 'Step 6 of 8');
    await expect(page.getByRole('button', { name: /^On your CV Languages/ })).toBeVisible();
    await expect(page.getByRole('main').getByText('2 small steps left', { exact: true }).filter({ visible: true })).toHaveCount(0);
  });
});

test.describe('the CV map (R-79)', () => {
  /** The map: beside the question on the widest screens, or in the "Your CV" panel. */
  async function map(page: Page) {
    await page.locator('#step').waitFor(); // isVisible() does not wait
    const button = page.getByRole('button', { name: /^On your CV/ });
    if (await button.isVisible()) await button.click();
    return page.getByRole('article', { name: 'Your CV' });
  }

  test('names the part of the CV on the question, lights it on the map, and shows the empty parts too', async ({ page }) => {
    await seed(page, at('S4.1', 'new', (s) => {
      s.education = [];
      s.profile = { fields: [] };
      s.progress.completed = ['stage-0', 'stage-1', 'stage-2', 'stage-3'];
    }));
    await open(page, '/en/play');
    const wide = page.viewportSize()!.width >= 1024;
    await expect(page.getByRole('button', { name: /^On your CV Education/ })).toBeVisible({ visible: !wide });
    const cv = await map(page);
    const lit = cv.locator('[aria-current="step"]');
    await expect(lit).toHaveCount(1);
    await expect(lit).toContainText('Education');
    await expect(lit).toContainText('You are here');
    await expect(lit).toBeInViewport();
    await expect(cv.getByRole('heading', { name: 'Profile' })).toBeVisible();
    await expect(cv.locator('[data-status="done"]').first()).toContainText('Name and contact');
    await expect(cv.locator('[data-part="certs"]')).toHaveAttribute('data-status', /waiting|started/);
    await expect(cv.getByText('We’ll write this last')).toBeVisible();
  });

  test('the "You are here" marker stands outside the CV and follows the question', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await seed(page, at('S5.2', undefined, (s) => (s.progress.completed = ['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4'])));
    await open(page, '/en/play');
    const cv = page.getByRole('article', { name: 'Your CV' });
    const marker = page.locator('aside [data-marker]');
    const besideThe = async (part: string) => {
      await expect(cv.locator('[aria-current="step"]')).toHaveAttribute('data-part', part);
      await expect.poll(async () => Math.abs((await marker.boundingBox())!.y - (await cv.locator('[aria-current="step"]').boundingBox())!.y)).toBeLessThan(3);
      const [m, c] = [(await marker.boundingBox())!, (await cv.boundingBox())!];
      expect(m.x + m.width).toBeLessThanOrEqual(c.x + 1);
    };
    await besideThe('languages');
    // It stands still while the person reads: nothing in the map moves on its own.
    await settled(page);
    expect(await page.locator('aside').last().evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
    await page.getByRole('button', { name: 'Skip for now' }).click();
    await besideThe('certs');
  });

  test('the CV stays beside the question on small computer windows, with room for both', async ({ page }) => {
    for (const [width, folded] of [[1024, false], [1067, true], [1280, false], [1440, false]] as const) {
      await page.setViewportSize({ width, height: 700 });
      await page.goto('/en/about');
      await page.evaluate((value) => localStorage.setItem('petit-pas:state', value), JSON.stringify({ state: at('S1.2', undefined, (s) => (s.settings.menuFolded = folded)), version: 1 }));
      await open(page, '/en/play');
      const cv = (await page.getByRole('article', { name: 'Your CV' }).boundingBox())!;
      const question = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
      expect(question.x + question.width).toBeLessThan(cv.x);
      expect(question.width).toBeGreaterThan(200);
      // The "You are here" tag has air on its left: it never touches the answers.
      const tag = (await page.locator('aside [data-marker]').boundingBox())!;
      const answer = (await page.locator('main input').first().boundingBox())!;
      expect(tag.x - (answer.x + answer.width)).toBeGreaterThanOrEqual(16);
      expect(cv.x + cv.width).toBeLessThanOrEqual(width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    }
    // Phones and small tablets keep the button that opens it.
    await page.setViewportSize({ width: 1000, height: 700 });
    await expect(page.getByRole('button', { name: /^On your CV/ })).toBeVisible();
  });

  test('the CV is named above the page, also when the page has scrolled', async ({ page, isMobile }) => {
    test.skip(isMobile, 'On phones, the panel has its own title.');
    await page.setViewportSize({ width: 1067, height: 549 });
    await seed(page, at('S5.2', undefined, (s) => (s.progress.completed = ['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4'])));
    await open(page, '/fr/play');
    const label = page.locator('aside [data-cv-label]');
    await expect(label).toHaveText('Votre CV');
    await expect(label).toBeInViewport({ ratio: 1 });
    const scroller = page.locator('aside [data-map-scroll]');
    await expect.poll(() => scroller.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    const [name, view] = [(await label.boundingBox())!, (await scroller.boundingBox())!];
    expect(name.y + name.height).toBeLessThanOrEqual(view.y + 1);
  });

  test('folding the menu gives its room to the CV', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Phones have no left menu.');
    for (const width of [1067, 1440]) {
      await page.setViewportSize({ width, height: 700 });
      await page.goto('/en/about');
      await page.evaluate((value) => localStorage.setItem('petit-pas:state', value), JSON.stringify({ state: at('S1.2'), version: 1 }));
      await open(page, '/en/play');
      const cv = page.getByRole('article', { name: 'Your CV' });
      const before = (await cv.boundingBox())!.width;
      await page.getByRole('button', { name: 'Make the menu smaller' }).click();
      await expect.poll(async () => (await cv.boundingBox())!.width).toBeGreaterThan(before + 60);
      expect((await page.locator('main input').first().boundingBox())!.width).toBeGreaterThan(420);
    }
  });

  test('opens an earlier part from the map, then comes back', async ({ page }) => {
    await seed(page, at('S6.1', undefined, (s) => (s.progress.completed = ['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'stage-5'])));
    await open(page, '/en/play');
    await (await map(page)).getByRole('button', { name: /^Certifications/ }).click();
    await expect(page).toHaveURL(/#S5\.3$/);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.getByRole('button', { name: 'Skip for now' }).click();
    await expect(page).toHaveURL(/#S6\.1$/);
  });
});

test.describe('accessibility scan of journey screens, WCAG 2.2 AA (axe)', () => {
  const screens: [string, string, () => Seed][] = [
    ['welcome back', '/fr', () => at('S3.1', undefined, (s) => (s.progress.completed = ['stage-0', 'stage-1', 'stage-2']))],
    ['roadmap', '/fr/path', () => at('S3.1', undefined, (s) => (s.progress.completed = ['stage-0', 'stage-1', 'stage-2']))],
    ['experience kind', '/en/play', () => at('S2.1', BARISTA)],
    ['where did it happen', '/en/play', () => at('S2.2', BARISTA)],
    ['role picker', '/en/play', () => at('S2.3', BARISTA, (s) => { s.experiences[0]!.roleId = undefined; s.experiences[0]!.customTitle = { en: 'warehouse' }; })],
    ['place and dates', '/en/play', () => at('S2.4', BARISTA)],
    ['role after tasks', '/fr/play', () => at('S2.5b', BARISTA, (s) => { s.experiences[0]!.nameLater = true; })],
    ['sorting', '/en/play', () => at('S2.5', BARISTA, (s) => (s.experiences[0]!.cards = []))],
    ['level up', '/fr/play', () => at('S2.6', BARISTA)],
    ['skill list', '/en/play', () => at('S3.6')],
    ['IT kit: tools', '/fr/play', () => itSupport('S3.4')],
    ['IT kit: knowledge', '/fr/play', () => itSupport('S3.5b')],
    ['IT kit: skill list', '/fr/play', () => itSupport('S3.6', undefined, (s) => { s.knowledge = ['k.os', 'k.privacy']; })],
    ['languages', '/fr/play', () => at('S5.2')],
    ['intro example', '/fr/play', () => at('S6.2')],
    ['intro review', '/en/play', () => at('S6.3')],
    ['checklist', '/fr/play', () => stage7('S7.1')],
    ['download', '/en/play', () => stage7('S7.2')],
    ['full CV', '/fr/cv', () => stage7('S7.2')],
    ['about', '/en/about', () => stage7('S7.2')],
  ];
  test('no violations: the CV map open (/fr/play, CV in English)', async ({ page }) => {
    await seed(page, at('S3.6'));
    await open(page, '/fr/play');
    await page.locator('#step').waitFor(); // isVisible() does not wait
    const button = page.getByRole('button', { name: /^Sur votre CV/ });
    if (await button.isVisible()) await button.click();
    await expect(page.getByRole('article', { name: 'Votre CV' }).locator('[aria-current="step"]')).toContainText('Vous êtes ici');
    // On small screens the panel scrolls to the lit part, and its close button stays in sight.
    if (await page.getByRole('dialog').isVisible()) await expect(page.getByRole('button', { name: 'Fermer' })).toBeInViewport();
    await expectNoAxeViolations(page);
  });
  for (const [name, path, state] of screens) {
    test(`no violations: ${name} (${path})`, async ({ page }) => {
      await seed(page, state());
      await open(page, path);
      await expectNoAxeViolations(page);
    });
  }
});

test.describe('no page before the first question of Skills (R-93)', () => {
  test('a CV saved on that page opens on the first question', async ({ page }) => {
    await seed(page, at('S3.0', undefined, (s) => void (s.progress.completed = [])));
    await open(page, '/en/play');
    await expect(page).toHaveURL(/#S3\.1$/);
    await expect(page.locator('[data-sheet]')).toHaveCount(0);
    await expect(page.locator('#step').getByRole('button').first()).toBeVisible();
  });
});

test.describe('people know what each question is about (R-83 to R-85)', () => {
  const job = (stepId: string, change: (s: Seed) => void = () => {}) =>
    at(stepId, BARISTA, (s) => {
      s.experiences = [{ ...s.experiences[0]!, cards: [], sortDone: false, rounds: 1 }];
      change(s);
    });

  test('names the section above every question, in full', async ({ page, isMobile }) => {
    for (const [width, height] of isMobile ? [[320, 568], [390, 760]] : [[1024, 600], [1280, 720], [1440, 900]]) {
      await page.setViewportSize({ width: width!, height: height! });
      await page.goto('/fr/about');
      await page.evaluate((value) => localStorage.setItem('petit-pas:state', value), JSON.stringify({ state: job('S2.2'), version: 1 }));
      await open(page, '/fr/play');
      const name = page.getByRole('main').getByText('Expérience professionnelle', { exact: true }).locator('visible=true').first();
      await expect(name).toBeVisible();
      const [cut, size] = await name.evaluate((el) => {
        const box = el.closest('p') ?? el;
        return [box.scrollWidth - box.clientWidth, parseFloat(getComputedStyle(el).fontSize)] as const;
      });
      expect(cut, `${width} px wide`).toBeLessThanOrEqual(1);
      expect(size).toBeGreaterThanOrEqual(20);
    }
  });

  test('nothing shows under the bottom bar when the browser floats its own bar over the page (iPhone)', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Only phones float their bar over the page.');
    await page.setViewportSize({ width: 390, height: 760 });
    await seed(page, job('S2.2'));
    await open(page, '/en/play');
    const bar = page.locator('.under-bar');
    // Stands in for Safari: its bar takes 80 px, and the page is still drawn behind it.
    await page.addStyleTag({ content: '.under-bar { bottom: 80px !important; }' });
    await settled(page);
    expect(Math.round((await bar.boundingBox())!.y + (await bar.boundingBox())!.height)).toBe(680);
    /** How far the strip under the bar is from one plain colour, from 0 to 255. Rounding gives 1 or 2. */
    const uneven = async () => {
      const png = (await page.screenshot({ clip: { x: 0, y: 684, width: 390, height: 76 } })).toString('base64');
      return page.evaluate(async (data) => {
        const img = new Image();
        img.src = `data:image/png;base64,${data}`;
        await img.decode();
        const canvas = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const px = ctx.getImageData(0, 0, img.width, img.height).data;
        return px.reduce((most, v, n) => Math.max(most, Math.abs(v - px[n % 4]!)), 0);
      }, png);
    };
    for (const by of [0, 60, 200]) {
      await page.evaluate((y) => window.scrollBy(0, y), by);
      expect(await uneven(), `scrolled by ${by}`).toBeLessThanOrEqual(5);
    }
    // Without the fix, the answers show there: the check can fail.
    await page.addStyleTag({ content: '.under-bar.off { box-shadow: none !important; }' });
    await page.evaluate(() => window.scrollTo(0, 60));
    await bar.evaluate((el) => el.classList.add('off'));
    expect(await uneven()).toBeGreaterThan(20);
    await bar.evaluate((el) => el.classList.remove('off'));
    // And it adds no empty space at the end of the page.
    const extra = await page.evaluate(() => { const h = document.documentElement.scrollHeight; document.querySelector<HTMLElement>('.under-bar')!.style.boxShadow = 'none'; return h - document.documentElement.scrollHeight; });
    expect(extra).toBe(0);
  });

  test('the question is the largest text on the page, and nothing in it is cut (R-87)', async ({ page, isMobile }) => {
    for (const [width, height] of isMobile ? [[320, 568], [390, 760]] : [[1024, 768], [1024, 900], [1067, 549], [1280, 720], [1440, 780], [1440, 900]]) {
      for (const stepId of ['S2.2', 'S2.4b', 'S2.5', 'S3.6']) {
        await page.setViewportSize({ width: width!, height: height! });
        await page.goto('/fr/about');
        await page.evaluate((value) => localStorage.setItem('petit-pas:state', value), JSON.stringify({ state: job(stepId, (s) => void (s.experiences[0]!.roleId = 'webdev')), version: 1 }));
        await open(page, '/fr/play');
        await page.locator('#step h1').waitFor(); // the page is ready a moment before the question is on it
        await settled(page);
        const { question, next, cut } = await page.evaluate(() => {
          const h1 = document.querySelector('#step h1')!;
          const size = (el: Element) => parseFloat(getComputedStyle(el).fontSize);
          const others = [...document.querySelectorAll('main *')].filter((el) => !h1.contains(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && el.getBoundingClientRect().width > 1);
          return { question: size(h1), next: Math.max(...others.map(size)), cut: h1.scrollWidth - h1.clientWidth };
        });
        const where = `${stepId} at ${width} x ${height}`;
        expect(cut, where).toBeLessThanOrEqual(1);
        if (width! >= 360 && height! > 640) expect(question, where).toBeGreaterThan(next);
        else expect(question, where).toBeGreaterThanOrEqual(next);
      }
    }
  });

  test('asks in the words of the first answer', async ({ page }) => {
    await seed(page, job('S2.1', (s) => void (s.experiences[0]!.kind = undefined)));
    await open(page, '/en/play');
    await page.getByRole('button', { name: 'Volunteering' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('What type of volunteer work was it?');
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('button', { name: 'A paid job' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('What type of work was it?');
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('button', { name: 'An internship or placement' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('What type of work did you do in your internship?');
  });

  test('eight kinds of experience, and no question about a place the answer already says (R-94)', async ({ page }) => {
    await seed(page, job('S2.1', (s) => void Object.assign(s.experiences[0]!, { kind: undefined, roleId: undefined, decks: [], worlds: undefined })));
    await open(page, '/en/play');
    await expect(page.getByRole('group', { name: 'What kind of experience do you want to add?' }).getByRole('button')).toHaveCount(8);
    const cut = await page.locator('#step [role=group] button').evaluateAll((all) => all.map((b) => b.scrollWidth - b.clientWidth));
    expect(Math.max(...cut)).toBeLessThanOrEqual(0);
    await page.getByRole('button', { name: 'Helping your family' }).click();
    await expect(page).toHaveURL(/#S2\.3$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('What was your role in your family?');
    await page.getByRole('button', { name: /^Family caregiver/ }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Where and when did you help your family?');
    await page.getByRole('button', { name: 'Back' }).click();
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page.locator('#step').getByRole('button', { name: 'Helping your family' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('every kind of place, and only the likely ones (R-95)', async ({ page, isMobile }) => {
    const places = page.locator('#step [role=group] button');
    for (const [choice, kind, count] of [['paid', 'paid', 19], ['volunteer', 'volunteer', 13], ['project', 'other', 6]] as const)
      for (const width of isMobile ? [320, 390] : [1024, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto('/fr/about');
        const state = job('S2.2', (s) => void Object.assign(s.experiences[0]!, { choice, kind, roleId: undefined, decks: [], worlds: undefined }));
        await page.evaluate((value) => localStorage.setItem('petit-pas:state', value), JSON.stringify({ state, version: 1 }));
        await open(page, '/fr/play');
        await expect(places).toHaveCount(count);
        const cut = await places.evaluateAll((all) => all.map((b) => b.scrollWidth - b.clientWidth));
        expect(Math.max(...cut), `${choice} at ${width}`).toBeLessThanOrEqual(0);
      }
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sur quoi portait votre projet?');
    await page.getByRole('button', { name: 'Autre chose' }).click();
    await page.getByRole('button', { name: 'Continuer' }).click();
    await expect(page).toHaveURL(/#S2\.3$/);
  });

  test('a picked card flies to where it stays, and only when movement is welcome (R-85)', async ({ page, isMobile }) => {
    const watch = () =>
      page.evaluate(() => {
        const w = window as unknown as { flown: number };
        w.flown = 0;
        new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => (w.flown += n instanceof HTMLElement && 'flying' in n.dataset ? 1 : 0)))).observe(document.body, { childList: true });
      });
    const flown = () => page.evaluate(() => (window as unknown as { flown: number }).flown);
    const show = async (step: string, change: (s: Seed) => void = () => {}) => {
      await page.goto('/en/about');
      const state = job(step, (s) => {
        Object.assign(s.experiences[0]!, step === 'S2.2' ? { worlds: [], decks: [] } : { cards: [], sortDone: false, rounds: 1 });
        change(s);
      });
      await page.evaluate((value) => localStorage.setItem('petit-pas:state', value), JSON.stringify({ state, version: 1 }));
      await open(page, '/en/play');
      await watch();
    };
    const yes = page.getByRole('button', { name: 'Did this', exact: true });

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    // The type of work becomes the tab of the live panel, or its small place at the top of a phone (R-110).
    await show('S2.2');
    const tile = page.locator('#step').getByRole('button', { name: 'Reception, accounting and office work' });
    const place = () => tile.evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));
    await page.waitForTimeout(400); // the question has slid in
    const top = await place();
    await expect(page.getByText('Pick the closest one, or two.')).toBeVisible();
    await tile.click();
    await expect(tile).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText(isMobile ? 'You choose which ones go on your CV.' : 'You choose what goes on your CV.')).toBeInViewport({ ratio: 1 });
    expect(Math.abs((await place()) - top)).toBeLessThanOrEqual(1); // nothing moves under the tap: a picked card is only lifted by 1 px
    await expect.poll(flown).toBe(1);
    await expect(page.locator('[data-flying]')).toHaveCount(0);
    // Taking it off is not an answer, so nothing flies.
    await tile.click();
    expect(await flown()).toBe(1);

    // A job shows 4 tasks. The fifth has no room, so it doesn't pretend to go there, and the end of the round says so.
    await show('S2.5');
    for (let i = 1; i <= 5; i++) {
      await yes.click();
      await expect.poll(flown).toBe(Math.min(i, 4));
      await expect(page.locator('[data-flying]')).toHaveCount(0); // it cleans up after itself
    }
    await yes.click();
    await expect(page.getByText('Your CV shows 4 tasks here.')).toBeVisible();

    await show('S2.5', (s) => void (s.settings.calmMode = true));
    await yes.click();
    expect(await flown()).toBe(0);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await show('S2.5');
    await yes.click();
    expect(await flown()).toBe(0);
  });

  test('the words an answer writes on the CV show at once, until the next question is answered (R-109)', async ({ page, isMobile }) => {
    await seed(page, job('S2.3', (s) => {
      s.settings.jobFolded = true;
      Object.assign(s.experiences[0]!, { roleId: undefined, customTitle: undefined, place: '', start: undefined, end: undefined, current: false, cards: [], sortDone: false });
    }));
    await open(page, '/en/play');
    const cv = isMobile ? page.getByRole('button', { name: /^On your CV/ }) : page.locator('[data-cv-rail] [data-part="work"]');
    await page.getByRole('textbox').first().fill('Barista');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S2\.4$/);
    await expect(cv).toContainText('Barista');
    await expect(cv).toBeInViewport({ ratio: 1 });
    await expectNoAxeViolations(page);
    await page.getByRole('textbox').first().fill('Café du Coin');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(cv).toContainText('Café du Coin');
    if (isMobile) await expect(cv).not.toContainText('Barista');
  });
});

test.describe('Folio stands still (R-96)', () => {
  test('moves only for a win, then stops', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await seed(page, at('S2.1', BARISTA));
    await open(page, '/en/play');
    const folio = page.locator('#step [data-pose]');
    const frame = () => folio.locator('img').evaluate((el) => (el as HTMLElement).style.transform);
    await expect(folio.locator('img')).toHaveCount(1);
    await folio.hover();
    const still = await frame();
    for (let i = 0; i < 8; i++) {
      await page.waitForTimeout(150);
      expect(await frame()).toBe(still);
    }
    await expect(folio).toHaveAttribute('data-moving', 'false');

    await page.goto('/en/about');
    await page.evaluate((value) => localStorage.setItem('petit-pas:state', value), JSON.stringify({ state: at('S7.2'), version: 1 }));
    await open(page, '/en/play');
    await expect(folio).toHaveAttribute('data-moving', 'true');
    await expect(folio).toHaveAttribute('data-moving', 'false', { timeout: 6000 });
  });
});

test.describe('a party for each finished section (R-97)', () => {
  const lastOfContact = (calm: boolean) =>
    at('S1.4', undefined, (s) => {
      s.settings.calmMode = calm;
    });

  test('any key skips it, and the next question already has the focus', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await seed(page, lastOfContact(false));
    await open(page, '/en/play');
    await page.getByRole('textbox').press('Enter');
    const party = page.locator('[data-party]');
    await expect(party).toHaveText('Name and contact');
    await expect(page.getByText('Done: Name and contact')).toBeAttached();
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await page.keyboard.press('Shift');
    await expect(party).toHaveCount(0, { timeout: 1200 });
  });

  test('there is none in calm mode', async ({ page }) => {
    await seed(page, lastOfContact(true));
    await open(page, '/en/play');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#S2/);
    await expect(page.locator('[data-party]')).toHaveCount(0);
  });
});
