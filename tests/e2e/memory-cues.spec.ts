import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed } from './helpers';

const BARISTA = 'fkhhbcuv';

test.describe('remembering more (R-107, R-108, R-116)', () => {
  test('after the cards, other tasks are a short list to tick (R-116)', async ({ page }) => {
    await seed(page, at('S2.5', BARISTA, (s) => {
      s.experiences = [{ ...s.experiences[0]!, cards: [], sortDone: false, rounds: 1 }];
    }));
    await open(page, '/en/play');
    const deck = page.locator('[aria-roledescription="deck"]');
    await deck.focus();
    for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft']) await page.keyboard.press(key);

    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toHaveText('Did you do anything else?');
    await expect(title).toBeFocused();
    const tasks = page.getByRole('list', { name: 'Did you do anything else?' }).getByRole('button');
    await expect(tasks).toHaveCount(5);
    await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeEnabled();
    await expectNoAxeViolations(page);

    const saved = () => page.evaluate(() => (JSON.parse(localStorage.getItem('petit-pas:state')!) as { state: { experiences: { cards: { sort: string }[] }[] } }).state.experiences[0]!.cards.filter((c) => c.sort !== 'not').length);
    const full = page.getByText('Your CV shows 4 tasks here.');
    const second = (await tasks.nth(1).textContent())!;
    await tasks.nth(1).click();
    await expect(tasks.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(tasks).toHaveCount(5); // nothing moves under a tap
    await expect.poll(saved).toBe(4);
    await expect(full).toBeHidden();
    await tasks.nth(2).click();
    await expect(full).toBeVisible();
    await tasks.nth(2).click();
    await expect.poll(saved).toBe(4);
    await page.getByRole('button', { name: 'Show me more' }).click();
    await expect(tasks).toHaveCount(10);

    // Coming back, even after a reload, shows the list and what was ticked.
    await page.reload();
    await expect(title).toHaveText('Did you do anything else?');
    await expect(tasks.first()).toHaveText(second);
    await expect(tasks.first()).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page).toHaveURL(/#S2\.6$/);
  });

  test('asks for one real time when the question is about one event', async ({ page }) => {
    await seed(page, at('S2.6', BARISTA, (s) => {
      s.experiences[0]!.cards = [{ cardId: 'R06', sort: 'lots', picks: {}, order: 0, hidden: false }];
    }));
    await open(page, '/en/play');
    await expect(page.locator('#step').getByText('Think of one time you did this.')).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('says nothing about one time on a daily number', async ({ page }) => {
    await seed(page, at('S2.6', BARISTA, (s) => {
      s.experiences[0]!.cards = [{ cardId: 'R01', sort: 'lots', picks: {}, order: 0, hidden: false }];
    }));
    await open(page, '/en/play');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('How many a day?');
    await expect(page.getByText('Think of one time you did this.')).toHaveCount(0);
  });

  test('says that unpaid experience counts', async ({ page }) => {
    await seed(page, at('S2.1', BARISTA));
    await open(page, '/fr/play');
    await expect(page.getByText('Payée ou non, chaque expérience compte.')).toBeVisible();
    await expectNoAxeViolations(page);
  });
});
