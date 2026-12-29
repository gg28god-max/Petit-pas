import { describe, expect, it } from 'vitest';
import { blankEducation, blankExperience } from '@/lib/journey/actions';
import { introText, pdfFileName, toCvView, toPlainText } from '@/lib/cv/view';
import { fillValues, frCityAfterA } from '@/lib/pattern/fill-values';
import { defaultState } from '@/store/schema';
import { NBSP } from '@/lib/typography';

function sample() {
  const s = defaultState();
  s.contact = { name: 'Amina Diallo', city: 'Montréal, QC', phone: '514-555-0123', email: 'amina.diallo@example.com' };
  const exp = blankExperience('a');
  exp.kind = 'paid';
  exp.decks = ['shops'];
  exp.place = 'Café du Coin, Montréal';
  exp.start = { year: 2024, month: 6 };
  exp.current = true;
  exp.cards = [
    { cardId: 'U01', sort: 'did', picks: {}, order: 1, hidden: false },
    { cardId: 'U02', sort: 'lots', picks: {}, order: 2, hidden: false },
    { cardId: 'U03', sort: 'not', picks: {}, order: 3, hidden: false },
  ];
  s.experiences = [exp];
  const edu = blankEducation('e');
  edu.levelId = 'ca.dec';
  edu.school = 'Cégep du Vieux Montréal';
  edu.status = 'studying';
  edu.year = 2026;
  s.education = [edu];
  s.skills = [
    { skillId: 's.teamwork', status: 'added', order: 0 },
    { skillId: 's.active-listening', status: 'added', order: 1 },
    { skillId: 's.empathy', status: 'notNow', order: 2 },
  ];
  s.profile = { duration: 'y1to2', fields: ['shops'], strengths: ['s.teamwork', 's.active-listening'], goal: 'fulltime', variant: 0 };
  return s;
}

describe('CV model', () => {
  it('puts education first with fewer than 2 experiences, and "a lot" lines first', () => {
    const view = toCvView(sample(), 'en', 'CA');
    expect(view.sections.map((s) => s.id)).toEqual(['profile', 'education', 'work', 'skills']);
    const work = view.sections.find((s) => s.id === 'work')!;
    expect(work.entries[0]!.bullets).toHaveLength(2);
    expect(work.entries[0]!.subtitle).toBe('Café du Coin, Montréal | June 2024 – Present');
    expect(view.paper).toBe('LETTER');
  });

  it('writes the intro from choices (bible section 14)', () => {
    expect(introText(sample(), 'en', 'CA')).toBe(
      '1 to 2 years of customer service experience in shops, cafés and restaurants. Strengths: teamwork and active listening; looking for a full-time job in Montréal.',
    );
    expect(introText(sample(), 'fr', 'FR')).toContain('1 à 2 ans d’expérience en relation client');
    expect(introText(sample(), 'fr', 'CA')).toContain(`Atouts${NBSP}: travail d’équipe`);
  });

  it('starts the intro with a capital when no duration is chosen', () => {
    const s = sample();
    s.profile.duration = undefined;
    expect(introText(s, 'en', 'CA')).toMatch(/^Customer service experience in shops/);
    expect(introText(s, 'fr', 'CA')).toMatch(/^Expérience en service à la clientèle/);
  });

  it('"Try another wording" keeps the chosen field and swaps the strengths', () => {
    const s = sample();
    s.profile.fields = ['shops', 'caring'];
    s.profile.variant = 1;
    const text = introText(s, 'en', 'CA');
    expect(text).toContain('customer service experience in shops');
    expect(text).toContain('Strengths: active listening and teamwork');
  });

  it('shows the status line of studies in progress', () => {
    const edu = toCvView(sample(), 'fr', 'CA').sections.find((s) => s.id === 'education')!;
    expect(edu.entries[0]!.subtitle).toBe(`Cégep du Vieux Montréal | Fin prévue${NBSP}: 2026`);
  });

  it('makes plain text with upper-case headings and dash bullets', () => {
    const text = toPlainText(toCvView(sample(), 'en', 'CA'));
    expect(text.startsWith('AMINA DIALLO\nMontréal, QC | 514-555-0123 | amina.diallo@example.com\n\nPROFILE\n')).toBe(true);
    expect(text).toMatch(/\n- /);
  });

  it('is empty for a new CV', () => {
    expect(toCvView(defaultState(), 'en', 'CA').empty).toBe(true);
  });

  it('gives a safe file name (R-56)', () => {
    expect(pdfFileName('Amina Diallo', 'fr', 'CA')).toBe('Amina-Diallo-CV-FR.pdf');
    expect(pdfFileName('Zoé  Côté-Lévesque', 'en', 'CA')).toBe('Zoe-Cote-Levesque-CV-EN.pdf');
    expect(pdfFileName('', 'en', 'CA')).toBe('CV-EN.pdf');
  });

  it('fills named values and French cities', () => {
    expect(fillValues('[{a} of ]{b}.', { b: 'x' })).toBe('x.');
    expect(frCityAfterA('Le Havre')).toBe('au Havre');
    expect(frCityAfterA('Les Ulis, FR')).toBe('aux Ulis');
    expect(frCityAfterA('Lyon')).toBe('à Lyon');
  });
});
