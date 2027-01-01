import { expect, test } from '@playwright/test';
import { at, open, seed } from './helpers';

// Titles that start with an "-ed" word (R-122).

for (const [typed, job] of [['Embedded engineer', /^Software developer/], ['Registered nurse', /^Nurse/]] as const)
  test(`"${typed}" stays on the CV as typed`, async ({ page }) => {
    await seed(page, at('S2.3', at('S2.1').experiences[0]!.id, (s) => {
      s.experiences = [{ ...s.experiences[0]!, roleId: undefined, customTitle: undefined, nameLater: false, cards: [], sortDone: false, rounds: 1 }];
    }));
    await open(page, '/en/play');
    await page.getByLabel('Your role, or what you did').fill(typed);
    const closest = page.getByRole('group', { name: 'Which job is closest?' }).getByRole('button', { name: job });
    if ((await closest.getAttribute('aria-pressed')) !== 'true') await closest.click();
    await expect(page.locator('[data-title-pick]')).toHaveText(typed);
  });
