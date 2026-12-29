import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import { cards, decks, rows } from '@/content/generated/decks';
import { canDo, kits } from '@/content/generated/kits';
import { certificates, cvWords, education, languages } from '@/content/generated/lists';
import { samples } from '@/content/generated/samples';
import { scenarios, skills } from '@/content/generated/skills';
import { lessons } from '@/content/lessons';
import { pick, pickEn } from '@/content/pick';
import { roleCatalog } from '@/content/roles';
import { formatRange } from '@/lib/dates';
import { pdfFileName, toCvView } from '@/lib/cv/view';
import { roleLabel } from '@/lib/roles/match';
import { suggest } from '@/lib/spelling';
import { defaultState } from '@/store/schema';
import { expand } from '../../scripts/dictionary.mjs';

// Applying in the United States (R-105).
describe('the United States', () => {
  it('prints on Letter paper, in American English or Québec French', () => {
    const view = (lang: 'en' | 'fr', market: 'CA' | 'US' | 'FR') => toCvView(defaultState(lang), lang, market);
    expect(view('en', 'US')).toMatchObject({ paper: 'LETTER', langTag: 'en-US' });
    expect(view('fr', 'US')).toMatchObject({ paper: 'LETTER', langTag: 'fr-CA' });
    expect(view('en', 'FR')).toMatchObject({ paper: 'A4', langTag: 'en-CA' });
    expect(formatRange({ year: 2024, month: 1 }, { year: 2025, month: 12 }, false, 'fr', 'US')).toBe('Janvier 2024 à décembre 2025');
  });

  it('swaps whole words only, keeps capitals, and leaves the other countries alone', () => {
    expect(pickEn('Neighbours at the call centre, colours and licences', 'US')).toBe('Neighbors at the call center, colors and licenses');
    expect(pickEn('Centred, colourful, tillage', 'US')).toBe('Centred, colourful, tillage');
    for (const market of ['CA', 'FR', 'OTHER'] as const) expect(pickEn('Call centre', market)).toBe('Call centre');
    expect(roleLabel(roleCatalog.find((r) => r.id === 'labourer')!, 'en', 'US')).toBe('General laborer');
  });

  it('says "resume" in English, and "CV" in French and everywhere else', () => {
    expect(pickEn('Your CV has room. CVs are short: a CV, on your CV.', 'US')).toBe('Your resume has room. Resumes are short: a resume, on your resume.');
    expect(pickEn('CV language', 'US')).toBe('Resume language');
    expect(pickEn('Your CV', 'CA')).toBe('Your CV');
    expect((en as Record<string, Record<string, string>>).common!.your_cv__US).toBe('Your resume');
    expect(pdfFileName('Amina Diallo', 'en', 'US')).toBe('Amina-Diallo-Resume-EN.pdf');
    expect(pdfFileName('Amina Diallo', 'fr', 'US')).toBe('Amina-Diallo-CV-FR.pdf');
    expect(toCvView(defaultState('en'), 'en', 'US').doc).toBe('Resume');
  });

  it('has its own diplomas, certificates and number to keep private', () => {
    const names = [...education, ...certificates].filter((x) => x.market === 'US').map((x) => pick(x.name, 'en', 'US'));
    for (const name of ['High school diploma', 'GED (high school equivalency)', 'Associate degree', 'Food handler card', 'OSHA 10-hour card', 'Driver\u2019s license']) expect(names).toContain(name);
    expect(JSON.stringify(lessons)).toContain('Your Social Security number');
  });

  it('suggests American spelling for a typo', () => {
    expect(suggest('Neigborhood', 'en', 'US')).toBe('Neighborhood');
    expect(suggest('Neigborhood', 'en', 'CA')).toBe('Neighbourhood');
  });

  // Every English word of the content, once swapped, against the American dictionary. A new Canadian spelling goes in bible 0.4.
  it('never shows a Canadian spelling, or "CV"', () => {
    const us = expand('dictionary-en');
    const ca = expand('dictionary-en-ca');
    // The name of a testing tool, and a word that both countries use.
    const fine = new Set(['axe', 'flyers']);
    const english = (x: unknown): string[] =>
      Array.isArray(x)
        ? x.flatMap(english)
        : x && typeof x === 'object'
          ? Object.entries(x).flatMap(([key, v]) => (/^(fr|formsFr|frCA|frFR|aliases|also)$/.test(key) || (x as { market?: string }).market === 'CA' || (x as { market?: string }).market === 'OTHER' || (x as { market?: string }).market === 'FR' ? [] : english(v)))
          : typeof x === 'string'
            ? [x]
            : [];
    const messages = Object.values(en as Record<string, Record<string, string>>).flatMap((group) => Object.entries(group).filter(([key]) => !(`${key}__US` in group)).map(([, text]) => text));
    const texts = [...messages, ...english([cards, decks, rows, kits, canDo, certificates, education, languages, cvWords, samples, scenarios, skills, lessons, roleCatalog]).map((text) => pickEn(text, 'US'))];
    // The browser tab: its title is written before we know the country.
    expect(texts.filter((text) => /\bCVs?\b/.test(text) && !text.startsWith('Petit Pas – ') && !text.startsWith('A playful way'))).toEqual([]);
    const words = new Set(texts.flatMap((text) => text.match(/[A-Za-z]{3,}/g) ?? []).map((w) => w.toLowerCase()));
    expect(words.size).toBeGreaterThan(1500);
    expect([...words].filter((w) => ca.has(w) && !us.has(w) && !fine.has(w))).toEqual([]);
  });
});
