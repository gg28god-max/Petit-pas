import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import { pick } from '@/content/pick';
import type { Lang, Market } from '@/content/types';
import { experienceEntry } from '@/lib/cv/view';
import { flipSuggestions, skillById } from '@/lib/skills/infer';
import { defaultState, Experience } from '@/store/schema';

const said = (key: string, lang: Lang, market: Market) => {
  const words = (lang === 'en' ? en : fr).road_more as Record<string, string>;
  return ((lang === 'fr' && market !== 'CA' && words[`${key}__FR`]) || words[key])!;
};

// The roadmap promises what the app writes (R-92). If the content changes, the example must follow.
describe('the example on the roadmap is what the app really writes', () => {
  for (const [lang, market] of [['en', 'CA'], ['en', 'FR'], ['fr', 'CA'], ['fr', 'FR']] as const)
    it(`${lang} ${market}`, () => {
      const exp = Experience.parse({
        id: 'a',
        kind: 'paid',
        decks: ['caring'],
        roleId: 'babysitter',
        place: lang === 'en' ? 'Local family' : 'Famille du quartier',
        start: { year: 2023 },
        end: { year: 2025 },
        cards: [{ cardId: 'C01', sort: 'did', picks: { 'C01.count': ['few'], 'C01.tasks': ['meals', 'homework'] } }],
      });
      const entry = experienceEntry(exp, lang, market);
      expect(said('s2_1_cv', lang, market)).toContain(entry.title);
      expect(said('s2_2_cv', lang, market)).toBe(entry.subtitle.replace(' | ', ', '));
      const curly = (s: string) => s.replace(/'/g, '\u2019').replace(/\u00a0| (?=:)/g, '\u00a0');
      expect(curly(said('s2_3_cv', lang, market))).toBe(curly(entry.bullets[0]!.text));
      const skills = flipSuggestions({ ...defaultState(), experiences: [exp] }, 'a').map((id) => curly(pick(skillById.get(id)!.name, lang, market)));
      expect(skills).toContain(said('s2_4_cv', lang, market));
    });
});
