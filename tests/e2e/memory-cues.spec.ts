import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed } from './helpers';

const BARISTA = 'fkhhbcuv';

test.describe('remembering more (R-106 to R-108)', () => {
  test('coming back to the cards offers moments, and one opens a short round', async ({ page }) => {
    await seed(page, at('S2.5', BARISTA));
    await open(page, '/en/play');
    const missed = page.getByRole('region', { name: 'Did we miss something?' });
    await expect(missed).toBeVisible();
    await expect(missed.getByRole('button')).toHaveCount(4);
    await expect(page.getByRole('button', { name: 'That’s enough for now' })).toBeVisible();
    await expectNoAxeViolations(page);

    await missed.getByRole('button', { name: 'The rush' }).click(); // R01, R02 and R04 are sorted: only R09 is left
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Did you do this at this job?');
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await expect(page.locator('#step').getByText('The rush')).toBeVisible();
    await page.getByRole('button', { name: 'Did this', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('That’s a round. More cards, or that’s enough?');
    await expect(missed.getByRole('button', { name: 'The rush' })).toHaveCount(0);
    await page.getByRole('button', { name: 'That’s enough for now' }).click();
    await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(/That’s a round/);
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
