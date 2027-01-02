import { describe, expect, it } from 'vitest';
import { education, introFields, introStudents } from '@/content/generated/lists';
import { asksGoal, introExamples, introFieldChoices, introSkillOptions, introSkills, introText, introWho } from '@/lib/cv/intro';
import { blankEducation, blankExperience } from '@/lib/journey/actions';
import { CvState, defaultState } from '@/store/schema';

// The intro says who the person is, one example, and their skills (R-123, bible section 14).

const card = (cardId: string, sort: 'did' | 'lots', picks: Record<string, string[]> = {}) => ({ cardId, sort, picks, order: 0, hidden: false });

function cashier() {
  const s = defaultState();
  s.contact.city = 'Montréal, QC';
  s.experiences = [{ ...blankExperience('a'), kind: 'paid', decks: ['shops'], roleId: 'cashier', cards: [card('R02', 'did'), card('R01', 'lots', { perDay: ['v50'] })] }];
  s.tools = [{ skillId: 'h.cash-handling', ladder: 'own' }, { skillId: 'h.excel', ladder: 'help' }];
  s.skills = ['h.cash-handling', 'h.excel', 's.teamwork'].map((skillId, order) => ({ skillId, status: 'added' as const, order }));
  s.profile = { fields: ['shops'], duration: 'y1to2' };
  return s;
}

describe('the intro (R-123)', () => {
  it('starts with the job title, then an example, then the skills', () => {
    expect(introText(cashier(), 'en', 'CA')).toBe('Cashier with 1 to 2 years of experience in shops, cafés and restaurants. Served 50 to 100 customers a day. Skilled in cash handling.');
    expect(introText(cashier(), 'fr', 'CA')).toMatch(/^Caissière avec 1 à 2 ans d’expérience dans le commerce et la restauration\. Exemple\u00a0: .+\. Compétences clés\u00a0: manipulation d’argent\.$/);
  });

  it('keeps a typed title, and the field words when that title is in the other language', () => {
    const s = cashier();
    s.experiences[0]!.customTitle = { en: 'senior cashier' };
    expect(introWho(s, 'en', 'CA')).toMatch(/^Senior cashier with 1 to 2 years/);
    expect(introWho(s, 'fr', 'CA')).toMatch(/^1 à 2 ans d’expérience en service à la clientèle/);
  });

  it('names the latest paid job of the field', () => {
    const s = cashier();
    s.experiences.push({ ...blankExperience('b'), kind: 'volunteer', decks: ['shops'], roleId: 'barista', current: true });
    expect(introWho(s, 'en', 'CA')).toMatch(/^Cashier/);
    s.experiences[1]!.kind = 'paid';
    expect(introWho(s, 'en', 'CA')).toMatch(/^Barista/);
  });

  it('asks about the field only when the answer changes the sentence', () => {
    const s = cashier();
    Object.assign(s.experiences[0]!, { roleId: 'ux-designer', focus: 'product-designer', decks: ['digital'] });
    s.profile = { fields: [] };
    expect(introFieldChoices(s, 'en', 'CA')).toEqual(['product-designer']);
    s.experiences.push({ ...blankExperience('b'), kind: 'paid', decks: ['shops'], roleId: 'barista' });
    expect(introFieldChoices(s, 'en', 'CA')).toEqual(['product-designer', 'shops']);
  });

  it('names the skills of this job before those of another', () => {
    const s = cashier();
    s.experiences.push({ ...blankExperience('b'), kind: 'volunteer', decks: ['caring'], cards: [card('C02', 'did')] });
    s.skills = ['h.elder-support', 'h.cash-handling'].map((skillId, order) => ({ skillId, status: 'added' as const, order }));
    expect(introSkillOptions(s)).toEqual(['h.cash-handling', 'h.elder-support']);
  });

  it('never writes "less than a year"', () => {
    const s = cashier();
    s.profile.duration = 'lt1';
    expect(introWho(s, 'en', 'CA')).toBe('Cashier with experience in shops, cafés and restaurants.');
    expect(introWho(s, 'fr', 'CA')).toBe('Caissière avec de l’expérience dans le commerce et la restauration.');
  });

  it('calls someone still studying a student, unless the field is their paid job', () => {
    const s = cashier();
    s.education = [{ ...blankEducation('e'), levelId: 'ca.hs', status: 'studying' }];
    expect(introWho(s, 'en', 'CA')).toMatch(/^Cashier/);
    s.experiences[0]!.kind = 'volunteer';
    expect(introWho(s, 'en', 'CA')).toBe('High school student with customer service experience in shops, cafés and restaurants.');
    expect(introWho(s, 'fr', 'FR')).toMatch(/^Élève au lycée, avec de l’expérience en relation client/);
    for (const level of education) expect(introStudents[level.id], level.id).toBeDefined();
  });

  it('puts a number first, then a result, and leaves small details out', () => {
    const s = defaultState();
    s.experiences = [{ ...blankExperience('a'), kind: 'paid', decks: ['digital'], roleId: 'ux-designer', cards: [card('UX1', 'lots'), card('UX2', 'did', { 'task.result': ['tasks'] }), card('UX3', 'did', { 'UX3.size': ['few'], 'task.result': ['tasks:85'] })] }];
    s.profile.fields = ['ux'];
    const examples = introExamples(s, 'en', 'CA');
    expect(examples.map((x) => x.id)).toEqual(['a:UX3', 'a:UX2', 'a:UX1']);
    expect(examples[0]!.text).toContain('about 85%');
    expect(examples[0]!.text).not.toContain('fewer than');
    expect(introExamples(s, 'fr', 'CA').map((x) => x.id)).toEqual(examples.map((x) => x.id));
  });

  it('keeps the chosen example while it is on the CV, and the strongest one after', () => {
    const s = cashier();
    const [best, other] = introExamples(s, 'en', 'CA');
    s.profile.example = other!.id;
    expect(introText(s, 'en', 'CA')).toContain(other!.text);
    s.experiences[0]!.cards[0]!.hidden = true;
    expect(introText(s, 'en', 'CA')).toContain(best!.text);
  });

  it('never claims a tool marked "basics", nor a personal skill', () => {
    const s = cashier();
    expect(introSkillOptions(s)).toEqual(['h.cash-handling']);
    s.profile.skills = [];
    expect(introSkills(s)).toEqual([]);
    expect(introText(s, 'en', 'CA')).not.toContain('Skilled');
    s.profile.skills = ['h.figma']; // no longer on the CV
    expect(introSkills(s)).toEqual(['h.cash-handling']);
  });

  it('writes the goal only for a first CV', () => {
    const s = cashier();
    s.profile.goal = 'parttime';
    expect(asksGoal(s)).toBe(false);
    expect(introText(s, 'en', 'CA')).not.toContain('Looking');
    s.profile.duration = undefined;
    expect(introText(s, 'en', 'CA')).toMatch(/Looking for a part-time job in Montréal\.$/);
    s.contact.city = 'Le Havre';
    expect(introText(s, 'fr', 'FR')).toMatch(/À la recherche d’un emploi à temps partiel au Havre\.$/);
  });

  it('opens a CV saved with two strengths', () => {
    const old = { ...cashier(), profile: { duration: 'y1to2', fields: ['shops'], strengths: ['s.teamwork', 's.patience'], goal: 'fulltime', variant: 1 } };
    expect(introText(CvState.parse(old), 'en', 'CA')).toMatch(/^Cashier with 1 to 2 years.+Skilled in cash handling\.$/);
  });

  it('reads well for every field: no gap left, no double space, no stray stop', () => {
    for (const field of Object.keys(introFields))
      for (const duration of [undefined, 'gt5'])
        for (const lang of ['en', 'fr'] as const) {
          const s = defaultState();
          s.profile = { fields: [field as never], duration };
          expect(introText(s, lang, 'CA'), field).not.toMatch(/[{}[\]|]| {2}| \.|\.\./);
        }
  });
});
