import { describe, expect, it } from 'vitest';
import { cvWords, landed, partSummary } from '@/lib/cv/words';
import { toCvView } from '@/lib/cv/view';
import { sampleAt } from '@/lib/lab/sample';
import type { CvState } from '@/store/schema';

const wordsOf = (s: CvState) => cvWords(s, toCvView(s, s.settings.cvLocale, s.settings.market));
/** What a change writes on the CV. */
const after = (stepId: string, change: (s: CvState) => void) => {
  const s = sampleAt(stepId)!;
  s.profile = { ...s.profile, fields: [], goal: undefined }; // the profile is written last
  const before = wordsOf(s);
  change(s);
  return landed(before, wordsOf(s));
};

describe('what an answer writes on the CV (R-109)', () => {
  it('is nothing for answers that only guide the next questions', () => {
    expect(after('S2.2', (s) => void Object.assign(s.experiences[0]!, { worlds: ['tech'], decks: ['digital'] }))).toBeUndefined();
    expect(after('S3.4', (s) => void s.toolPicks.push('h.excel'))).toBeUndefined();
    expect(after('S2.5', (s) => void (s.countOn = ['s.patience']))).toBeUndefined();
    expect(after('S2.5', (s) => void (s.canDo = ['IT1']))).toBeUndefined();
  });

  it('is the title, the place, then each line', () => {
    expect(after('S2.3', (s) => void (s.experiences[0]!.roleId = 'support'))).toMatchObject({ part: 'work' });
    expect(after('S2.4', (s) => void (s.experiences[0]!.place = 'Chez Paul'))?.text).toContain('Chez Paul');
    const line = after('S2.5', (s) => {
      s.experiences[0]!.cards = [{ cardId: 'R06', sort: 'did', picks: {}, order: 0, hidden: false }];
    });
    expect(line?.part).toBe('work');
    expect(line?.text).toMatch(/product/i);
  });

  it('names a skill, not the whole list, and nothing when one is taken off', () => {
    expect(after('S3.6', (s) => void s.skills.push({ skillId: 's.teamwork', status: 'added', order: 99 }))).toEqual({ part: 'skills', keys: ['s.teamwork'], text: 'Teamwork' });
    expect(after('S3.6', (s) => void s.skills.pop())).toBeUndefined();
  });

  it('gives each part of the folded CV one short line', () => {
    const words = wordsOf(sampleAt('S7.1')!);
    expect(partSummary(words, 'contact')).toBe('Amina Diallo');
    expect(partSummary(words, 'work')).toBe('Barista');
    expect(partSummary(words, 'skills')).toMatch(/^Cash handling, Customer service, /);
    expect(partSummary(words, 'other')).toBeUndefined();
  });
});
