import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import { inNorthAmerica, pick } from '@/content/pick';
import { pickMarketKey } from '@/i18n/use-market-t';
import type { Lang, Market } from '@/content/types';
import { introText } from '@/lib/cv/intro';
import { experienceEntry, pdfFileName, toCvView, toPlainText } from '@/lib/cv/view';
import { kits } from '@/content/generated/kits';
import { foundSkills, pendingSuggestions, skillById } from '@/lib/skills/infer';
import { type CvState, defaultState, Experience } from '@/store/schema';

const said = (key: string, lang: Lang, market: Market) => {
  const words = (lang === 'en' ? en : fr).road_more as Record<string, string>;
  return words[pickMarketKey(key, lang, market, (k) => k in words)]!;
};

// The roadmap promises what the app writes (R-92). If the content changes, the example must follow.
describe('the example on the roadmap is what the app really writes', () => {
  for (const [lang, market] of [['en', 'CA'], ['en', 'US'], ['en', 'FR'], ['fr', 'CA'], ['fr', 'US'], ['fr', 'FR']] as const)
    it(`${lang} ${market}`, () => {
      const exp = Experience.parse({
        id: 'a',
        kind: 'paid',
        decks: ['caring'], worlds: ['childcare'],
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
      const skills = foundSkills({ ...defaultState(), experiences: [exp] }, 'a').map((id) => curly(pick(skillById.get(id)!.name, lang, market)));
      expect(skills).toContain(said('s2_4_cv', lang, market));
    });

  // English has a wording for Canada and one for the United States; French also has one for France.
  for (const [lang, market] of [['en', 'CA'], ['en', 'US'], ['fr', 'CA'], ['fr', 'US'], ['fr', 'FR']] as const)
    it(`the other stages: ${lang} ${market}`, () => {
      const ca = inNorthAmerica(market);
      const us = market === 'US';
      const s: CvState = {
        ...defaultState(lang),
        contact: { name: 'Amina Diallo', city: us ? 'Chicago, IL' : ca ? 'Montréal, QC' : 'Lyon', phone: us ? '312-555-0123' : ca ? '514-555-0123' : '06 12 34 56 78', email: 'amina.diallo@example.com' },
        experiences: [Experience.parse({ id: 'a', kind: 'paid', decks: ['caring'], worlds: ['childcare'], roleId: 'babysitter', start: { year: 2023 }, end: { year: 2025 }, cards: [{ cardId: 'C01', sort: 'did', picks: { 'C01.count': ['few'], 'C01.tasks': ['meals', 'homework'] } }] })],
        scenarioAnswers: [{ scenarioId: 'SC1', optionId: 'o3', real: true }],
        skills: ['h.childcare', 'h.homework-help'].map((skillId, order) => ({ skillId, order, status: 'added' as const })),
        education: [{ id: 'e', levelId: us ? 'us.hs' : ca ? 'ca.hs' : 'fr.bac', school: lang === 'en' ? 'Maple High School' : ca ? 'École des Érables' : 'Lycée des Tilleuls', program: '', status: 'done', year: 2023 }],
        languages: [{ code: lang === 'en' ? 'english' : 'french', level: 'native' }, { code: 'spanish', level: 'intermediate' }],
        certificates: [{ certId: us ? 'us.babysitter' : ca ? 'ca.babysitter' : 'fr.psc1' }],
        profile: { duration: 'y1to2', fields: ['childcare'] },
      };
      const plain = (x: string) => x.replace(/'/g, '\u2019').replace(/[\u00a0\u202f]/g, ' ');
      const cv = plain(toPlainText(toCvView(s, lang, market)));
      const example = (key: string) => plain(said(`${key}_cv`, lang, market));
      const lines = cv.split('\n');
      const name = (id: string) => plain(pick(skillById.get(id)!.name, lang, market));

      expect(lines[0]).toBe(example('s1_1').toLocaleUpperCase(lang));
      expect(lines[1]).toBe(`${example('s1_2')} | ${example('s1_3')}`);

      expect(example('s3_1')).toBe(name('h.homework-help'));
      expect(example('s3_2')).toBe(name('k.privacy'));
      expect(kits.find((k) => k.id === 'it')!.knowledge.map((k) => k.skill)).toContain('k.privacy');
      expect(pendingSuggestions(s)).toContain('s.calm-under-pressure');
      expect(example('s3_3')).toBe(name('s.calm-under-pressure'));
      const list = example('s3_4').toLocaleLowerCase(lang);
      expect(lines.some((l) => l.toLocaleLowerCase(lang).endsWith(list))).toBe(true);

      expect(lines).toContain(example('s4_1'));
      expect(lines).toContain(`${example('s4_2')} | ${example('s4_3')}`);

      for (const language of example('s5_1').split(', ')) expect(lines.some((l) => l.startsWith(language))).toBe(true);
      expect(lines).toContain(example('s5_2'));
      expect(lines).toContain(example('s5_3'));

      const intro = plain(introText(s, lang, market));
      expect(intro.startsWith(example('s6_1').replace('…', ''))).toBe(true);
      expect(intro).toContain(example('s6_2'));
      expect(intro.toLocaleLowerCase(lang)).toContain(example('s6_3').toLocaleLowerCase(lang));
      expect(example('s7_2')).toBe(pdfFileName(s.contact.name, lang, market));
    });
});
