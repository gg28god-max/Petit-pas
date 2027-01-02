import { expect, test, type Page } from '@playwright/test';
import { at, expectNoAxeViolations, open, seed, settled, walkthrough } from './helpers';

// The lines of a job on the full CV (R-23): grab a card, or use its arrows.
const cards = (page: Page) => page.locator('[data-line]');
const texts = (page: Page) => page.locator('[data-line] span[lang]').allInnerTexts();
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('petit-pas:state')!).state.experiences[0]);
const firstJob = () => {
  const s = walkthrough();
  s.experiences = s.experiences.slice(0, 1);
  return s;
};
const middle = async (page: Page, i: number, part = '[data-grip]') => {
  const b = (await cards(page).nth(i).locator(part).boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

/** A real finger: press, slide, lift. */
async function finger(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', p?: { x: number; y: number }) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] });
  await send('touchStart', from);
  for (let n = 1; n <= 12; n++) {
    await send('touchMove', { x: from.x + ((to.x - from.x) * n) / 12, y: from.y + ((to.y - from.y) * n) / 12 });
    await page.waitForTimeout(25);
  }
  await send('touchEnd');
}

test.beforeEach(async ({ page }) => {
  await seed(page, firstJob());
  await open(page, '/en/cv#lines-1');
  await cards(page).first().evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 160));
});

test('a card can be grabbed and dropped in another place, by mouse or by finger', async ({ page, isMobile }) => {
  const before = await texts(page);
  expect(before.length).toBeGreaterThan(2);
  const from = await middle(page, 0, isMobile ? '[data-grip]' : 'span[lang]');
  const last = await middle(page, 2);
  const to = { x: from.x, y: last.y + 20 };
  if (isMobile) await finger(page, from, to);
  else {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 15 });
    await page.mouse.up();
  }
  const after = [before[1], before[2], before[0], ...before.slice(3)];
  await expect.poll(() => texts(page)).toEqual(after);
  // Saved, and the CV itself follows.
  await expect.poll(async () => (await saved(page)).arranged).toBe(true);
  const cv = await page.getByRole('article', { name: 'Your CV' }).innerText();
  expect(cv.indexOf(before[1]!)).toBeLessThan(cv.indexOf(before[0]!));
  await page.reload();
  await expect.poll(() => texts(page)).toEqual(after);
});

test('a quick throw to the last place, and a card carried back up, both land where they are let go', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The mouse can jump; a finger is tested above.');
  const before = await texts(page);
  const last = before.length - 1;
  const [a, z] = [await middle(page, 0), await middle(page, last)];
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(z.x, z.y, { steps: 2 });
  await page.mouse.up();
  await expect.poll(() => texts(page)).toEqual([...before.slice(1), before[0]]);
  await page.waitForTimeout(600);
  const [from, to] = [await middle(page, last), await middle(page, 0)];
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 20 });
  await page.mouse.up();
  await expect.poll(() => texts(page)).toEqual(before);
});

test('a swipe on the text scrolls the page and moves no card', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Touch screens only.');
  const before = await texts(page);
  const y = await page.evaluate(() => window.scrollY);
  const from = await middle(page, 1, 'span[lang]');
  await finger(page, from, { x: from.x, y: from.y + 140 });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(y - 50);
  expect(await texts(page)).toEqual(before);
});

test('an arrow makes the two cards change places, and it can be seen', async ({ page }) => {
  await settled(page);
  const before = await texts(page);
  // Every card can pass every other: only the first "up" and the last "down" are off.
  await expect(page.locator('[data-move]:disabled')).toHaveCount(2);
  const tops = cards(page).evaluateAll.bind(cards(page));
  const start = await tops((all) => all.map((el) => el.getBoundingClientRect().top));
  // Where the first card is, frame by frame, after the press.
  const path = await page.evaluate(async () => {
    const card = document.querySelector('[data-line]')!;
    card.querySelectorAll<HTMLElement>('[data-move]')[1]!.click();
    const seen: number[] = [];
    for (let i = 0; i < 40; i++) {
      await new Promise(requestAnimationFrame);
      seen.push(card.getBoundingClientRect().top);
    }
    return seen;
  });
  expect(path.filter((y) => y > start[0]! + 5 && y < start[1]! - 5).length).toBeGreaterThan(2);
  expect(await texts(page)).toEqual([before[1], before[0], ...before.slice(2)]);
  await expect(page.getByRole('status').filter({ hasText: `${before[0]}: 2 of ${before.length}` })).toHaveCount(1);
});

test('the keyboard keeps its place when an arrow turns off', async ({ page }) => {
  const [first, second] = await texts(page);
  await page.getByRole('button', { name: `Move up: ${second}` }).focus();
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await texts(page)).slice(0, 2)).toEqual([second, first]);
  await expect(page.getByRole('button', { name: `Move down: ${second}` })).toBeFocused();
});

test('the lines fit a narrow phone, with no accessibility problem', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  await expectNoAxeViolations(page);
});

test('the skill list (S3.6) works the same way, each skill among its own type (R-102)', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  await page.evaluate(
    (state) => localStorage.setItem('petit-pas:state', JSON.stringify({ state, version: 1 })),
    at('S3.6', undefined, (s) => {
      s.skills = ['h.barista', 's.teamwork', 'h.pos', 's.patience', 's.empathy'].map((skillId, order) => ({ skillId, status: 'added' as const, order }));
    }),
  );
  await open(page, '/en/play');
  const group = page.locator('ol').filter({ hasText: 'Teamwork' });
  const names = () => group.locator('[data-line] span:not([data-grip])').allInnerTexts();
  await expect.poll(names).toEqual(['Teamwork', 'Patience', 'Empathy']);
  await group.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 160));
  await settled(page);
  const at0 = (await group.locator('[data-grip]').nth(0).boundingBox())!;
  const at1 = (await group.locator('[data-grip]').nth(1).boundingBox())!;
  const from = { x: at0.x + 24, y: at0.y + 24 };
  const to = { x: from.x, y: at1.y + 44 };
  if (isMobile) await finger(page, from, to);
  else {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 12 });
    await page.mouse.up();
  }
  await expect.poll(names).toEqual(['Patience', 'Teamwork', 'Empathy']);
  await page.getByRole('button', { name: 'Move up: Empathy' }).click();
  await expect.poll(names).toEqual(['Patience', 'Empathy', 'Teamwork']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  await expectNoAxeViolations(page);
  await open(page, '/en/cv#lines-1');
  await expect(page.getByRole('article', { name: 'Your CV' }).getByText('Personal skills: Patience, Empathy, Teamwork')).toBeVisible();
});
