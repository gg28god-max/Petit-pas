import { describe, expect, it } from 'vitest';
import { roleCatalog } from '@/content/roles';
import { skills } from '@/content/generated/skills';
import { pick } from '@/content/pick';
import { findSlips, suggest } from '@/lib/spelling';
import { correct, swapWord, typedText } from '@/lib/typed-text';
import { wordsOf } from '@/lib/spelling-rules.mjs';
import { CvState, Experience } from '@/store/schema';
import { walkthrough } from '../e2e/helpers';

describe('the gentle spelling check (R-104)', () => {
  it('finds common slips', () => {
    for (const [word, better] of [['Resturant', 'Restaurant'], ['Restaraunt', 'Restaurant'], ['Secondray', 'Secondary'], ['Univeristy', 'University'], ['Collage', null], ['Managment', 'Management'], ['Recepcionist', 'Receptionist'], ['ENGENEERING', 'ENGINEERING'], ['photoshp', 'photoshop'], ['Accouting', 'Accounting']] as const)
      expect(suggest(word, 'en'), word).toBe(better);
    for (const [word, better] of [['Universite', 'Université'], ['Ecole', 'École'], ['caissiere', 'caissière'], ['Comptabilitée', 'Comptabilité'], ['restaurent', 'restaurant'], ['Informatque', 'Informatique'], ['infirmière', null]] as const)
      expect(suggest(word, 'fr'), word).toBe(better);
  });

  it('leaves names and real words alone', () => {
    const fine = 'Starbucks Costco Walmart Metro Provigo Loblaws Wendy’s Tim Hortons McGill Concordia Laval Dawson Vanier Maisonneuve Marianopolis Sorbonne Carrefour Leclerc Monoprix Auchan Decathlon Desjardins Shopify Ubisoft Martin Tremblay Gagnon Nguyen Patel Garcia Singh Moreau Marchand Mercier Boucher Chez Paul Saint-Laurent Montréal Toronto Ottawa Vancouver Calgary Lyon Marseille Figma Notion Slack Trello Procreate Blender Asana Miro Webflow Yoruba Tagalog Punjabi Lingala Wolof Creole bakers helping serving cleaners schools trainers';
    for (const lang of ['en', 'fr'] as const) for (const word of wordsOf(fine)) expect(suggest(word, lang), `${word} ${lang}`).toBeNull();
    // An accent left out is normal in English.
    expect(suggest('Universite', 'en')).toBeNull();
  });

  it('never questions the words of the app', () => {
    const wrong = [...roleCatalog.flatMap((r) => (['en', 'fr'] as const).map((l) => [l === 'en' ? r.en : pick(r.fr.f ? { en: r.en, fr: r.fr.f } : { en: r.en, fr: r.en }, 'fr', 'CA'), l] as const)), ...skills.flatMap((s) => (['en', 'fr'] as const).map((l) => [pick(s.name, l, 'CA'), l] as const))].flatMap(
      ([text, l]) => wordsOf(text).flatMap((w) => (suggest(w, l) ? [`${w} → ${suggest(w, l)}`] : [])),
    );
    expect(wrong).toEqual([]);
  });

  it('looks at typed work and school words only, never at the name or the city', () => {
    const s = CvState.parse(walkthrough());
    s.contact = { ...s.contact, name: 'Resturant Univeristy', city: 'Secondray' };
    s.experiences = [Experience.parse({ id: 'a', customTitle: { en: 'Kitchen maneger' }, place: 'Resturant Chez Paul' })];
    s.education = [];
    s.ownTools = [];
    s.languages = [];
    const slips = findSlips(typedText(s), []);
    expect(slips.map((x) => [x.word, x.better])).toEqual([['maneger', 'manager'], ['Resturant', 'Restaurant']]);
    for (const x of slips) correct(s, x, x.word, x.better);
    expect(s.experiences[0]!.customTitle?.en).toBe('Kitchen manager');
    expect(s.experiences[0]!.place).toBe('Restaurant Chez Paul');
    expect(findSlips([{ where: 'place', id: 'a', lang: 'en', text: 'Resturant' }], ['resturant'])).toEqual([]);
  });

  it('changes whole words only', () => {
    expect(swapWord('Sale Salesman, Sale', 'Sale', 'Sales')).toBe('Sales Salesman, Sales');
  });
});
