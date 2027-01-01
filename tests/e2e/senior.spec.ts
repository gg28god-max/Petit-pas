import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed, type Seed } from './helpers';

// Experienced designers and developers (R-118).

const asRole = (roleId: string) => (s: Seed) => {
  s.experiences = [{ ...s.experiences[0]!, roleId, customTitle: undefined, decks: ['digital'], worlds: ['tech'], start: { year: 2019 }, end: undefined, current: false, cards: [{ cardId: roleId === 'ux-designer' ? 'UX2' : 'DV8', sort: 'lots', picks: {}, order: 0, hidden: false }] }];
};
const jobId = () => at('S2.1').experiences[0]!.id;
const savedState = () => JSON.parse(localStorage.getItem('petit-pas:state')!).state;

for (const lang of ['en', 'fr'] as const) {
  test(`links: portfolio first for a designer, kept on the CV (${lang})`, async ({ page }) => {
    await seed(page, at('S2.3c', jobId(), asRole('ux-designer')));
    await open(page, `/${lang}/play`);
    await expect(page.locator('#step input')).toHaveCount(2);
    await expectNoAxeViolations(page);
    await page.locator('#step input').first().fill('https://www.amina.design/');
    await page.getByRole('button', { name: /^(Continue|Continuer)$/ }).click();
    await expect(page).toHaveURL(/#S2\.4$/);
    expect((await page.evaluate(savedState)).contact.links.site).toBe('amina.design');
    await open(page, `/${lang}/cv`);
    await expect(page.getByText('amina.design').first()).toBeVisible();
  });

  test(`a result, with a number if they have one (${lang})`, async ({ page }) => {
    await seed(page, at('S2.6', jobId(), asRole('software-dev')));
    await open(page, `/${lang}/play`);
    const question = page.getByRole('heading', { name: /What got better|Qu.est-ce que ça a donné/ });
    for (let i = 0; i < 2; i++) await page.getByRole('button', { name: /^(I don.t know|Je ne sais pas)$/ }).click();
    await expect(question).toBeVisible();
    await page.getByRole('button', { name: /^(Fewer errors|Moins d.erreurs)$/ }).click();
    await page.locator('#step').getByRole('textbox').fill('30');
    await expect(page.getByText(/about 30%|environ 30.%/).filter({ visible: true }).first()).toBeVisible();
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: /^(Continue|Continuer)$/ }).click();
    await expect(question).toBeHidden();
    expect((await page.evaluate(savedState)).experiences[0].cards[0].picks['task.result']).toEqual(['errors:30']);
  });
}

test('tools picked are still there after the rating is skipped', async ({ page }) => {
  await seed(page, at('S3.6', undefined, (s) => {
    asRole('ux-designer')(s);
    Object.assign(s, { toolPicks: ['h.figma', 'h.framer'], tools: [], skills: [] });
  }));
  await open(page, '/en/play');
  const figma = page.locator('#step').getByRole('button', { name: /^Figma/ });
  await expect(figma).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#step').getByRole('button', { name: /^Framer/ })).toBeVisible();
  await figma.click();
  expect((await page.evaluate(savedState)).skills).toContainEqual(expect.objectContaining({ skillId: 'h.figma', status: 'added' }));
});

test('the checklist asks for a missing end date and a link, and comes back', async ({ page }) => {
  await seed(page, at('S7.1', undefined, asRole('ux-designer')));
  await open(page, '/en/play');
  const row = (name: string) => page.locator('#step li').filter({ hasText: name });
  await row('Your job dates are complete').getByRole('button', { name: 'Fix this' }).click();
  await expect(page).toHaveURL(/#S2\.4$/);
  await page.getByRole('button', { name: 'Skip for now' }).click();
  await expect(page).toHaveURL(/#S7\.1$/);
  await row('A link to your work is there').getByRole('button', { name: 'Fix this' }).click();
  await expect(page).toHaveURL(/#S2\.3c$/);
  await page.locator('#step input').first().fill('amina.design');
  await page.locator('#step input').first().press('Enter');
  await expect(page).toHaveURL(/#S7\.1$/);
  await expect(row('A link to your work is there').getByRole('button')).toHaveCount(0);
});
