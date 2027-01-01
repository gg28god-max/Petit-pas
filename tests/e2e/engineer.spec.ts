import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed, type Seed } from './helpers';

// More for software engineers (R-121).

const engineer = (more: object = {}) => (s: Seed) => {
  s.experiences = [{ ...s.experiences[0]!, roleId: 'software-dev', customTitle: undefined, decks: ['digital'], worlds: ['tech'], cards: [], rounds: 1, sortDone: false, ...more }];
  s.canDo = [];
};
const jobId = () => at('S2.1').experiences[0]!.id;
const savedState = () => JSON.parse(localStorage.getItem('petit-pas:state')!).state;

test('DevOps, data and machine learning are tracks', async ({ page }) => {
  await seed(page, at('S2.3b', jobId(), engineer()));
  await open(page, '/en/play');
  for (const name of [/^DevOps engineer/, /^Data engineer/, /^Machine learning engineer/]) await expect(page.locator('#step').getByRole('button', { name })).toBeVisible();
  await expectNoAxeViolations(page);
});

test('a senior engineer is asked about system design first', async ({ page }) => {
  await seed(page, at('S2.5', jobId(), engineer({ customTitle: { en: 'Senior software engineer' } })));
  await open(page, '/en/play');
  await expect(page.locator('#step').getByText('You planned how the parts of a system would work together.').first()).toBeVisible();
});

for (const [lang, typed, shown] of [['en', '99.9', /online 99\.9% of the time/], ['fr', '99,9', /disponibilité de 99,9.%/]] as const)
  test(`uptime keeps its decimals (${lang})`, async ({ page }) => {
    await seed(page, at('S2.6', jobId(), (s) => {
      engineer({ cards: [{ cardId: 'DV12', sort: 'lots', picks: {}, order: 0, hidden: false }] })(s);
      s.settings.cvLocale = lang;
    }));
    await open(page, `/${lang}/play`);
    for (let i = 0; i < 2; i++) await page.getByRole('button', { name: /^(I don.t know|Je ne sais pas)$/ }).click();
    await page.getByRole('button', { name: /^(Fewer outages|Moins de pannes)$/ }).click();
    const box = page.locator('#step').getByRole('textbox');
    await box.pressSequentially(typed);
    await expect(box).toHaveValue(typed);
    await expect(page.getByText(shown).filter({ visible: true }).first()).toBeVisible();
    await expectNoAxeViolations(page);
    expect((await page.evaluate(savedState)).experiences[0].cards[0].picks['task.result']).toEqual(['uptime:99.9']);
  });
