import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import type { CvState } from '../../src/store/schema';

export type Seed = CvState;

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** The state left by a full walkthrough of the journey (also used by the PDF test). */
export function walkthrough(): Seed {
  return JSON.parse(readFileSync(join(process.cwd(), 'tests/fixtures/walkthrough.json'), 'utf8'));
}

/** Puts a saved state in the browser before any page script runs. */
export async function seed(page: Page, state: Seed) {
  await page.addInitScript((value) => {
    // Only on the first load, so the test can watch what the app saves after that.
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('petit-pas:state', value);
      sessionStorage.setItem('seeded', '1');
    }
  }, JSON.stringify({ state, version: 1 }));
}

/** Opens a page and waits until React is running and saved data is loaded. */
export async function open(page: Page, path: string) {
  await page.goto(path);
  await page.locator('html[data-ready="true"]').waitFor();
}

/** Waits for fades and slides to end, so colours are checked as people see them, not halfway through a fade. */
export async function settled(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity));
}

export async function expectNoAxeViolations(page: Page) {
  // From the top: a button halfway under the sticky header while scrolling is not a small button.
  await page.evaluate(() => window.scrollTo(0, 0));
  await settled(page);
  // "More below" floats over the answers, so one halfway under it looks too small to the scan. A scroll shows it whole.
  // The button is scanned by itself in the "More below" test.
  const more = await page.addStyleTag({ content: '[data-more] { display: none !important; }' });
  // A button half behind the bottom bar is only a matter of scrolling: the bar joins the page for the scan, and is scanned too.
  const bar = await page.addStyleTag({ content: '#main .sticky.bottom-0 { position: static !important; }' });
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  await bar.evaluate((el) => (el as Element).remove());
  await more.evaluate((el) => (el as Element).remove());
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

/** The walkthrough state with the cursor moved to a step, and that step and everything after it not done. */
export function at(stepId: string, itemId?: string, change?: (s: Seed) => void): Seed {
  const s = walkthrough();
  const order = ['S0.2', 'S0.3', 'L1', 'stage-0', 'L2', 'S1.1', 'S1.2', 'S1.3', 'S1.4', 'stage-1', 'L3'];
  s.progress.completed = order.slice(0, order.indexOf(stepId) === -1 ? order.length : order.indexOf(stepId));
  s.progress.lessonsDone = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
  s.progress.cursor = itemId ? { stepId, itemId } : { stepId };
  change?.(s);
  return s;
}

/** Goes to one of the app's places: from the left menu on wide screens, from the menu button on phones. */
export async function goTo(page: Page, place: string) {
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation', { name: 'Menu' }).getByRole('link', { name: place }).click();
}
