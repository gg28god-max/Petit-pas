import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed, type Seed } from './helpers';

// More for sales representatives (R-124).

const rep = (more: object = {}) => (s: Seed) => {
  s.experiences = [{ ...s.experiences[0]!, roleId: 'sales-rep', customTitle: undefined, decks: ['office'], worlds: ['office'], cards: [], rounds: 1, sortDone: false, ...more }];
  s.canDo = [];
};
const jobId = () => at('S2.1').experiences[0]!.id;
const savedState = () => JSON.parse(localStorage.getItem('petit-pas:state')!).state;

test('sales has five tracks', async ({ page }) => {
  await seed(page, at('S2.3b', jobId(), rep()));
  await open(page, '/en/play');
  for (const name of [/^All-around sales representative/, /^Account executive/, /^Sales development representative/, /^Account manager/, /^Outside sales representative/, /^Technical sales representative/]) await expect(page.locator('#step').getByRole('button', { name })).toBeVisible();
  await expectNoAxeViolations(page);
});

test('a senior title is asked about its territory first', async ({ page }) => {
  await seed(page, at('S2.5', jobId(), rep({ customTitle: { en: 'Senior sales representative' } })));
  await open(page, '/en/play');
  await expect(page.locator('#step').getByText('You were in charge of an area, or of a list of clients.').first()).toBeVisible();
});

for (const lang of ['en', 'fr'] as const)
  test(`LinkedIn is the only link (${lang})`, async ({ page }) => {
    await seed(page, at('S2.3c', jobId(), (s) => {
      rep()(s);
      s.settings.cvLocale = lang;
    }));
    await open(page, `/${lang}/play`);
    await expect(page.getByRole('heading', { name: /LinkedIn/ })).toBeVisible();
    await expect(page.locator('#step input')).toHaveCount(1);
    await expectNoAxeViolations(page);
  });

for (const [lang, chip, shown] of [['en', 'I beat my target', /over sales targets by about 20%/], ['fr', /^J.ai dépassé mon objectif$/, /objectifs de vente d.environ 20.%/]] as const)
  test(`a sales result with a number (${lang})`, async ({ page }) => {
    await seed(page, at('S2.6', jobId(), (s) => {
      rep({ cards: [{ cardId: 'SA4', sort: 'lots', picks: {}, order: 0, hidden: false }] })(s);
      s.settings.cvLocale = lang;
    }));
    await open(page, `/${lang}/play`);
    for (let i = 0; i < 2; i++) await page.getByRole('button', { name: /^(I don.t know|Je ne sais pas)$/ }).click();
    await page.getByRole('button', { name: chip }).click();
    await page.locator('#step').getByRole('textbox').fill('20');
    await expect(page.getByText(shown).filter({ visible: true }).first()).toBeVisible();
    await expectNoAxeViolations(page);
    expect((await page.evaluate(savedState)).experiences[0].cards[0].picks['task.result']).toEqual(['above:20']);
  });

test('the checklist asks for LinkedIn', async ({ page }) => {
  await seed(page, at('S7.1', undefined, rep({ cards: [{ cardId: 'SA4', sort: 'lots', picks: {}, order: 0, hidden: false }], sortDone: true })));
  await open(page, '/en/play');
  await page.locator('#step li').filter({ hasText: 'no link to your LinkedIn profile' }).getByRole('button', { name: 'Add a link' }).click();
  await expect(page).toHaveURL(/#S2\.3c$/);
});
