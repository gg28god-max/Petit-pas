import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import { introDuration } from '@/lib/cv/intro-fields';
import { blankExperience } from '@/lib/journey/actions';
import { current, timeline } from '@/lib/journey/engine';
import { sectionProgress } from '@/lib/journey/section';
import { WORLD_DECKS } from '@/lib/journey/worlds';
import { searchJobs } from '@/lib/roles/match';
import { sampleAt } from '@/lib/lab/sample';

// Quick wins (R-119).

describe('years of experience', () => {
  it('tells 4 years from 12', () => {
    const now = new Date(2026, 0, 1);
    const years = (n: number) => introDuration({ experiences: [{ ...blankExperience('a'), decks: ['shops'], start: { year: 2026 - n, month: 1 }, end: { year: 2026, month: 1 } }] }, 'shops', now);
    expect([1, 3, 4, 5, 7, 8, 9, 10, 25].map(years)).toEqual(['y1to2', 'gt3', 'gt3', 'gt5', 'gt5', 'gt8', 'gt8', 'gt10', 'gt10']);
  });
});

describe('the job title example', () => {
  const examples = (m: Record<string, string>, world: string) => m[`role_search_placeholder_${world}`];
  for (const world of Object.keys(WORLD_DECKS).filter((w) => w !== 'other')) {
    it(`${world}: each example finds a job when typed`, () => {
      for (const text of [examples(en.journey, world), examples(fr.journey, world), examples(fr.journey, `${world}__FR`)]) {
        if (!text) continue;
        expect(text.length, `${text}: cut off on a phone`).toBeLessThanOrEqual(31);
        for (const word of text.replace(/^(e\.g\.|ex\.)\s/, '').split(', ')) expect(searchJobs(word).length, word).toBeGreaterThan(0);
      }
      expect(examples(en.journey, world)).toBeDefined();
      expect(examples(fr.journey, world)).toBeDefined();
    });
  }
});

describe('one language', () => {
  const withLanguages = (n: number) => {
    const s = sampleAt('S5.1')!;
    s.languages = [{ code: 'english' }, { code: 'french' }].slice(0, n);
    return s;
  };
  it('asks the level only with two', () => {
    const asks = (n: number) => timeline(withLanguages(n)).some((e) => e.def.kind === 'languageLadder');
    expect([0, 1, 2].map(asks)).toEqual([false, false, true]);
  });
  it('never counts up when a second one is added', () => {
    expect([0, 1, 2].map((n) => sectionProgress(withLanguages(n)).left)).toEqual([3, 3, 3]);
  });
  it('opens a CV saved on the level with one language', () => {
    const s = withLanguages(1);
    s.progress.cursor = { stepId: 'S5.2' };
    expect(current(s).def.id).toBe('S5.3');
  });
});
