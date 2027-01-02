import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { introExamples, introSuggestion, introText } from '@/lib/cv/intro';
import { writeOwn } from '@/lib/cv/own-words';
import { toCvView, toPlainText } from '@/lib/cv/view';
import { findSlips } from '@/lib/spelling';
import { correct, typedText } from '@/lib/typed-text';
import { CvState } from '@/store/schema';

// The person's own words in place of ours (R-126).
const walk = () => {
  const s = CvState.parse(JSON.parse(readFileSync('tests/fixtures/walkthrough.json', 'utf8')));
  s.profile = { fields: ['shops'], duration: 'gt3' };
  return s;
};
const bullets = (s: CvState, lang: 'en' | 'fr') => toCvView(s, lang, 'CA').sections.find((x) => x.id === 'work')!.entries[0]!.bullets;
const answerOf = (s: CvState, key: string) => s.experiences.flatMap((e) => e.cards.map((a) => ({ key: `${e.id}:${a.cardId}`, a }))).find((x) => x.key === key)!.a;

describe('own words', () => {
  it('replace a line in the CV language only, and come back to ours', () => {
    const s = walk();
    const [line] = bullets(s, 'en');
    const french = bullets(s, 'fr')[0]!.text;
    writeOwn(answerOf(s, line!.key), 'en', 'Ran the till\non my own ', line!.text);
    expect(bullets(s, 'en')[0]).toMatchObject({ text: 'Ran the till on my own', built: line!.text });
    expect(bullets(s, 'fr')[0]!.text).toBe(french);
    expect(toPlainText(toCvView(s, 'en', 'CA'))).toContain('- Ran the till on my own\n');
    expect(CvState.parse(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(introExamples(s, 'en', 'CA').map((x) => x.text)).toContain('Ran the till on my own');
    for (const back of ['  ', line!.text]) {
      const copy = structuredClone(s);
      writeOwn(answerOf(copy, line!.key), 'en', back, line!.text);
      expect(answerOf(copy, line!.key).own).toBeUndefined();
      expect(bullets(copy, 'en')[0]!.text).toBe(line!.text);
    }
  });

  it('replace the intro, whatever is answered later', () => {
    const s = walk();
    writeOwn(s.profile, 'en', 'Barista who likes busy mornings.', introSuggestion(s, 'en', 'CA'));
    s.profile.duration = 'y1to2';
    expect(introText(s, 'en', 'CA')).toBe('Barista who likes busy mornings.');
    expect(introText(s, 'fr', 'CA')).toBe(introSuggestion(s, 'fr', 'CA'));
  });

  it('are checked for spelling, without asking about our own words', () => {
    for (const lang of ['en', 'fr'] as const) {
      const s = walk();
      s.settings.cvLocale = lang;
      writeOwn(s.profile, lang, `${introSuggestion(s, lang, 'CA')} ${lang === 'en' ? 'Resturant' : 'Restorant'}.`, introSuggestion(s, lang, 'CA'));
      for (const b of bullets(s, lang)) writeOwn(answerOf(s, b.key), lang, `${b.text} ${lang === 'en' ? 'resturant' : 'restorant'}`, b.text);
      const slips = () => findSlips(typedText(s), s.keptWords).filter((x) => x.where === 'line' || x.where === 'intro');
      expect(slips().map((x) => x.better.toLowerCase())).toEqual(Array(bullets(s, lang).length + 1).fill('restaurant'));
      for (const slip of slips()) correct(s, slip, slip.word, slip.better);
      expect(slips()).toEqual([]);
      expect(introText(s, lang, 'CA')).toMatch(/Restaurant\.$/);
    }
  });
});
