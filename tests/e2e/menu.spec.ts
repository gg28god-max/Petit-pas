import { expect, test } from '@playwright/test';
import { at, expectNoAxeViolations, goTo, open, seed } from './helpers';

test.describe('the CV beside the question folds (R-86)', () => {
  test.skip(({ isMobile }) => isMobile, 'Phones show the CV in a panel instead.');

  test('folds to a full-height bar that names every part, still catches answers, and stays folded', async ({ page }) => {
    await seed(page, at('S2.1', 'fkhhbcuv'));
    await open(page, '/en/play');
    const cv = page.getByRole('article', { name: 'Your CV' });
    const panel = page.locator('[data-job-panel]');
    const hide = page.getByRole('button', { name: 'Hide your CV' });
    const show = page.getByRole('button', { name: 'Show your CV' });
    await expect(panel).toBeVisible();
    const box = (await hide.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48);

    await hide.focus();
    await page.keyboard.press('Enter');
    // The same button brings it back, so the keyboard stays where it was.
    await expect(show).toBeFocused();
    await expect(panel).toHaveCount(0);
    // As tall as the window, on its right edge, with every part named and this question's part lit.
    const bar = page.getByRole('complementary', { name: 'Your CV' });
    const size = page.viewportSize()!;
    const edge = (await bar.boundingBox())!;
    expect(edge.height).toBe(size.height);
    expect(Math.round(edge.x + edge.width)).toBe(size.width);
    for (const name of ['Name and contact', 'Profile', 'Education', 'Skills', 'Languages', 'Certifications']) await expect(bar.getByText(name, { exact: true })).toBeVisible();
    const lit = bar.locator('[aria-current="step"]');
    await expect(lit).toContainText('Work Experience');
    // Short rows, with the icon on the left of the name.
    for (const row of await bar.getByRole('listitem').all()) {
      const [r, icon, name] = [(await row.boundingBox())!, (await row.locator('svg').first().boundingBox())!, (await row.locator('.font-bold').boundingBox())!];
      expect(r.height).toBeGreaterThanOrEqual(48);
      // This question's part has a second line, for what the last answer wrote.
      expect(r.height).toBeLessThanOrEqual((await row.getAttribute('aria-current')) ? 76 : 56);
      expect(icon.x + icon.width).toBeLessThanOrEqual(name.x);
    }
    // The person's own words where something is written, and a drawn line where the next ones will go (R-109).
    await expect(bar.locator('[data-part="contact"] [data-words]')).toHaveText('Amina Diallo');
    await expect(bar.locator('[data-part="work"] [data-words]')).toHaveText('Barista');
    await expect(bar.locator('[data-part="work"] [data-lines]')).toBeVisible();
    await expect(bar.getByText('Optional')).toHaveCount(0);
    await expectNoAxeViolations(page);

    // The kind of experience writes nothing on the CV, so nothing flies to the bar: only the live panel has a place for it.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => {
      const w = window as unknown as { flown: number };
      w.flown = 0;
      new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => (w.flown += n instanceof HTMLElement && 'flying' in n.dataset ? 1 : 0)))).observe(document.body, { childList: true });
    });
    await page.getByRole('button', { name: 'Volunteering' }).click();
    // The next question and a reload keep the choice.
    await expect(page).toHaveURL(/#S2\.2$/);
    expect(await page.evaluate(() => (window as unknown as { flown: number }).flown)).toBe(0);
    await expect(show).toBeVisible();
    await page.reload();
    await expect(show).toBeVisible();
    // A part behind the person opens its questions, as on the open CV.
    await bar.getByRole('button', { name: /^Name and contact/ }).click();
    await expect(page).toHaveURL(/#S1\.1$/);
    await expect(bar.locator('[aria-current="step"]')).toContainText('Name and contact');
    // Outside a job, the CV has its own choice: open here, as this person left it (R-110).
    await expect(cv).toBeVisible();
    await hide.click();
    await expect(show).toBeFocused();
    await expect(cv).toHaveCount(0);
    await show.click();
    await expect(cv).toBeVisible();
  });
});

test.describe('the left menu folds (R-81)', () => {
  test.skip(({ isMobile }) => isMobile, 'Phones have the top bar instead.');

  test('folds to icons, still works, and stays folded', async ({ page }) => {
    await seed(page, at('S1.1'));
    await open(page, '/en/play');
    const nav = page.getByRole('navigation', { name: 'Menu' });
    const wide = (await nav.boundingBox())!.width;

    const fold = page.getByRole('button', { name: 'Make the menu smaller' });
    await fold.focus();
    await page.keyboard.press('Enter');
    // The same button opens it again, so the keyboard stays where it was.
    const unfold = page.getByRole('button', { name: 'Make the menu bigger' });
    await expect(unfold).toBeFocused();
    expect((await nav.boundingBox())!.width).toBeLessThan(wide / 2);
    await expectNoAxeViolations(page);

    // Every place keeps its name, and the choice is kept on other pages and after a reload.
    await goTo(page, 'Your path');
    await expect(page).toHaveURL(/\/en\/path/);
    await expect(unfold).toBeVisible();
    await page.reload();
    await expect(unfold).toBeVisible();
    await page.getByRole('button', { name: 'Settings' }).click();
    await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
    await page.keyboard.press('Escape');

    await unfold.click();
    await expect(fold).toBeVisible();
    expect((await nav.boundingBox())!.width).toBe(wide);
  });
});

test.describe('the top of the question page (R-88)', () => {
  test('starts on one left edge, with one piece of the bar for each small step', async ({ page, isMobile }) => {
    await seed(page, at('S2.3', 'fkhhbcuv'));
    await open(page, '/en/play');
    // The arrow is drawn 4 px inside its 24 px picture.
    const arrow = (await page.getByRole('button', { name: 'Back' }).locator('svg').boundingBox())!.x + 4;
    const answers = (await page.getByRole('combobox').or(page.getByRole('searchbox')).or(page.getByRole('textbox')).first().locator('xpath=..').boundingBox())!.x;
    expect(Math.abs(arrow - answers)).toBeLessThanOrEqual(1);
    if (isMobile) return;

    const bar = page.getByRole('progressbar', { name: 'Work Experience' });
    expect(Math.abs((await bar.boundingBox())!.x - answers)).toBeLessThanOrEqual(1);
    // "2 small steps left": two pieces are not full yet, the one being answered included.
    await expect(page.locator('[data-section]')).toContainText('Work Experience');
    await expect(page.locator('[data-section]')).toContainText('2 small steps left');
    await expect(bar.locator('[data-piece="done"]')).toHaveCount(2);
    await expect(bar.locator('[data-piece="here"]')).toHaveCount(1);
    await expect(bar.locator('[data-piece="later"]')).toHaveCount(1);
    await expectNoAxeViolations(page);
  });
});

test.describe('a calm first screen (R-99)', () => {
  test.skip(({ isMobile }) => isMobile, 'Phones have neither the left menu nor the CV beside the question.');

  test('a first visit starts with the menu and the CV folded, and one press opens each', async ({ page }) => {
    await open(page, '/en/play');
    const openMenu = page.getByRole('button', { name: 'Make the menu bigger' });
    const openCv = page.getByRole('button', { name: 'Show your CV' });
    await expect(openMenu).toBeVisible();
    await expect(openCv).toBeVisible();
    // Folded, the button stands where the logo was.
    const logo = page.getByRole('link', { name: 'Petit Pas' }).filter({ visible: true });
    await expect(logo).toHaveCount(0);
    // The button is on the left of "Your CV", folded and open.
    const label = page.locator('aside [data-cv-label]');
    const before = async (name: string) => {
      const [b, l] = [(await page.getByRole('button', { name }).boundingBox())!, (await label.boundingBox())!];
      return b.x < l.x;
    };
    expect(await before('Show your CV')).toBe(true);
    await openMenu.click();
    await openCv.click();
    await expect(logo).toHaveCount(1);
    expect(await before('Hide your CV')).toBe(true);
    // The choice is kept.
    await page.reload();
    await expect(page.getByRole('button', { name: 'Make the menu smaller' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Hide your CV' })).toBeVisible();
  });
});

test.describe('the menu in groups (R-117)', () => {
  const menuButton = /^(Menu|Settings|Réglages)$/;

  test('starts at the title, keeps the close button in view, and names every group', async ({ page, isMobile }) => {
    await seed(page, at('S1.1'));
    await page.setViewportSize(isMobile ? { width: 360, height: 640 } : { width: 1280, height: 640 });
    await open(page, '/en/play');
    await page.getByRole('button', { name: menuButton }).click();
    const menu = page.getByRole('dialog');
    await expect(menu.getByRole('heading', { level: 2 })).toBeFocused();
    await expect(menu.getByRole('region', { name: 'Your CV' })).toBeVisible();
    await expect(menu.getByRole('region', { name: 'Keep a copy' })).toBeVisible();
    // On phones, the app's own settings wait for a tap. On computers they are open.
    const app = menu.getByRole('button', { name: /^This app/ });
    if (isMobile) {
      await expect(app).toHaveAttribute('aria-expanded', 'false');
      await app.click();
      await expect(app).toHaveAttribute('aria-expanded', 'true');
    }
    await expect(menu.getByText('Same steps, without points or confetti.')).toBeVisible();
    await expectNoAxeViolations(page);
    // At the very end, the close button is still there.
    await menu.getByRole('button', { name: 'Erase everything on this device' }).scrollIntoViewIfNeeded();
    await expect(menu.getByRole('button', { name: 'Close' })).toBeInViewport({ ratio: 1 });
    // Nothing sticks out sideways.
    const out = await menu.evaluate((el) => [...el.querySelectorAll('button:not([role="switch"]), a, select, p, h3')].filter((x) => x.getBoundingClientRect().right > window.innerWidth || x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent));
    expect(out).toEqual([]);
    await menu.getByRole('button', { name: 'Close' }).click();
    await expect(menu).toHaveCount(0);
  });

  test('changes the country and the CV language without leaving the question', async ({ page }) => {
    await seed(page, at('S1.1'));
    await open(page, '/en/play');
    await expect(page).toHaveURL(/#S1\.1$/);
    const address = page.url();
    await page.getByRole('button', { name: menuButton }).click();
    const country = page.getByRole('combobox', { name: /Where you.re applying/ });
    await expect(country).toHaveValue('CA');
    await country.selectOption('US');
    // American wording at once, in the menu too.
    await expect(page.getByRole('region', { name: 'Your resume' })).toBeVisible();
    await country.selectOption('FR');
    await page.getByRole('group', { name: 'CV language' }).getByRole('button', { name: 'Français' }).click();
    const settings = await page.evaluate(() => JSON.parse(localStorage.getItem('petit-pas:state')!).state.settings);
    expect(settings).toMatchObject({ market: 'FR', cvLocale: 'fr', uiLocale: 'en' });
    expect(page.url()).toBe(address);
  });

  test('shows the volume only with sound on, and says when the device already asks for less motion', async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await seed(page, at('S1.1'));
    await open(page, '/en/play');
    await page.getByRole('button', { name: menuButton }).click();
    const menu = page.getByRole('dialog');
    if (isMobile) await menu.getByRole('button', { name: /^This app/ }).click();
    await expect(menu.getByRole('slider')).toHaveCount(0);
    await menu.getByRole('switch', { name: 'Sound' }).click();
    await expect(menu.getByRole('slider', { name: 'Volume' })).toBeVisible();
    const motion = menu.getByRole('switch', { name: 'Reduce motion' });
    await expect(motion).toBeChecked();
    await expect(motion).toBeDisabled();
    await expect(motion).toHaveAccessibleDescription('Your device already asks for this.');
    // The app language changes, and the menu stays open where the person was.
    await menu.getByRole('group', { name: 'App language' }).getByRole('button', { name: 'Français' }).click();
    await expect(page).toHaveURL(/\/fr\/play/);
    await expect(page.getByRole('dialog').getByText('Votre appareil le demande déjà.')).toBeVisible();
    // Closed once, it stays closed, in both languages.
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(/\/en\/play/);
    await page.locator('html[lang="en"]').waitFor();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('body')).not.toHaveCSS('pointer-events', 'none');
  });
});
