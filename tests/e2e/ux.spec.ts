import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed, type Seed } from './helpers';

// More for UX designers (R-120).

const designer = (title?: string) => (s: Seed) => {
  s.experiences = [{ ...s.experiences[0]!, roleId: 'ux-designer', customTitle: title ? { en: title } : undefined, decks: ['digital'], worlds: ['tech'], cards: [], rounds: 1, sortDone: false }];
  s.canDo = [];
};
const savedState = () => JSON.parse(localStorage.getItem('petit-pas:state')!).state;

test('a senior designer is asked about research, workshops, design systems and critique first', async ({ page }) => {
  await seed(page, at('S2.5', at('S2.1').experiences[0]!.id, designer('Senior product designer')));
  await open(page, '/en/play');
  for (const words of [/^Your research helped the team/, /^You led workshops/, /^You helped other teams use the design system/, /^You ran design critiques/]) {
    await expect(page.locator('#step').getByText(words).first()).toBeVisible();
    await page.getByRole('button', { name: 'Did this', exact: true }).click();
  }
  await expect.poll(async () => (await page.evaluate(savedState)).experiences[0].cards.map((c: { cardId: string }) => c.cardId)).toEqual(['UX12', 'UX14', 'UX13', 'UX15']);
});

test('more people finished their task: 85%', async ({ page }) => {
  await seed(page, at('S2.6', at('S2.1').experiences[0]!.id, (s) => {
    designer()(s);
    s.experiences[0]!.cards = [{ cardId: 'UX12', sort: 'lots', picks: {}, order: 0, hidden: false }];
  }));
  await open(page, '/en/play');
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: /^I don.t know$/ }).click();
  await page.getByRole('button', { name: 'More people finished their task' }).click();
  await page.locator('#step').getByRole('textbox').fill('85');
  await expect(page.getByText(/helping about 85% of people/).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'We delivered sooner' })).toHaveCount(0);
  await expectNoAxeViolations(page);
});

test('LinkedIn alone is not a portfolio', async ({ page }) => {
  await seed(page, at('S7.1', undefined, (s) => {
    designer()(s);
    s.contact.links = { linkedin: 'linkedin.com/in/amina' };
  }));
  await open(page, '/en/play');
  await expect(page.locator('#step li').filter({ hasText: 'no link to your portfolio' }).getByRole('button', { name: 'Add a link' })).toBeVisible();
  await expect(page.getByText('A link to your work is on your CV')).toHaveCount(0);
});
