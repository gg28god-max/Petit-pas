import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import fr from '../../messages/fr.json';
import { cvWords } from '@/content/generated/lists';
import { cvParts, partOf, partSummary, visitPart, type PartId } from '@/lib/cv/parts';
import { toCvView } from '@/lib/cv/view';
import { current, timeline } from '@/lib/journey/engine';
import { STAGES } from '@/lib/journey/steps';
import { CvState, defaultState, Education, Experience } from '@/store/schema';
import walkthrough from '../fixtures/walkthrough.json';

const full = () => CvState.parse(structuredClone(walkthrough));
const parts = (s: CvState) => cvParts(s, toCvView(s, s.settings.cvLocale, s.settings.market), current(s));
const ids = (s: CvState) => parts(s).map((p) => p.id);
const byId = (s: CvState, id: PartId) => parts(s).find((p) => p.id === id)!;
const at = (stepId: string, change?: (s: CvState) => void, itemId?: string) => {
  const s = defaultState('en');
  change?.(s);
  s.progress.cursor = itemId ? { stepId, itemId } : { stepId };
  return s;
};

describe('the CV map (R-79)', () => {
  it('uses the CV’s own headings in both languages', () => {
    for (const id of ['profile', 'work', 'volunteer', 'other', 'education', 'skills', 'languages', 'certs'] as const) {
      expect(en.journey[`part_${id}`]).toBe(cvWords[`h_${id}`]!.en);
      expect(fr.journey[`part_${id}`]).toBe(cvWords[`h_${id}`]!.fr);
    }
    // Each stage carries the name of the part it fills.
    for (const [stage, id] of [[1, 'contact'], [2, 'work'], [3, 'skills'], [4, 'education'], [6, 'profile']] as const) {
      expect(en.journey[`stage_${stage}`]).toBe(en.journey[`part_${id}`]);
      expect(fr.journey[`stage_${stage}`]).toBe(fr.journey[`part_${id}`]);
    }
  });

  it('says what is on the CV on one line, for the folded CV (R-86)', () => {
    const s = full();
    const say = (id: PartId, lang: 'en' | 'fr') => partSummary(id, toCvView(s, lang, 'CA'));
    expect(say('contact', 'en')).toBe('Amina Diallo');
    expect(say('work', 'en')).toBe('Barista');
    expect(say('languages', 'en')).toBe('English, French, Spanish');
    expect(say('languages', 'fr')).toBe('Anglais, Français, Espagnol');
    // Skills without their label, a capital first in both languages.
    expect(say('skills', 'en')).toMatch(/^Cash handling, /);
    expect(say('skills', 'fr')).toMatch(/^\p{Lu}[^:]*$/u);
    expect(partSummary('skills', toCvView(defaultState('en'), 'en', 'CA'))).toBe('');
  });

  it('shows all seven parts from the first question, with nothing lit yet', () => {
    const s = defaultState('en');
    expect(ids(s)).toEqual(['contact', 'profile', 'education', 'work', 'skills', 'languages', 'certs']);
    expect(parts(s).some((p) => p.here || p.filled || p.canOpen)).toBe(false);
    expect(byId(s, 'profile').note).toBe('last');
    expect(byId(s, 'languages').note).toBe('optional');
    expect(byId(s, 'certs').note).toBe('optional');
    expect(byId(s, 'work').note).toBeUndefined();
  });

  it('lights exactly one part on every question that fills the CV', () => {
    for (const s of [full(), at('S0.2')]) {
      for (const entry of timeline(s)) {
        const on = { ...s, progress: { ...s.progress, cursor: { stepId: entry.def.id, itemId: entry.itemId } } };
        const lit = parts(on).filter((p) => p.here);
        expect(lit.length, entry.key).toBe(entry.def.stage === 0 || entry.def.stage === 7 ? 0 : 1);
      }
    }
  });

  it('follows where the answer goes: tools asked during a job light Skills', () => {
    const sales = (stepId: string) => at(stepId, (s) => (s.experiences = [Experience.parse({ id: 'a', kind: 'paid', decks: ['office'], roleId: 'sales-rep' })]), 'a');
    expect(partOf(sales('S2.3'), current(sales('S2.3')))).toBe('work');
    expect(partOf(sales('S2.4b'), current(sales('S2.4b')))).toBe('skills');
    expect(partOf(sales('S2.4d'), current(sales('S2.4d')))).toBe('skills');
    expect(partOf(sales('S2.5'), current(sales('S2.5')))).toBe('work');
  });

  it('names the kind of experience, and only the kinds used', () => {
    const s = at('S2.4', (d) => (d.experiences = [Experience.parse({ id: 'a', kind: 'volunteer' })]), 'a');
    expect(byId(s, 'volunteer').here).toBe(true);
    expect(ids(s)).not.toContain('work');
    s.experiences.push(Experience.parse({ id: 'b', kind: 'paid' }));
    expect(ids(s)).toEqual(expect.arrayContaining(['work', 'volunteer']));
  });

  it('keeps the CV’s order: education moves below work with two jobs', () => {
    const s = full();
    const order = (x: CvState) => toCvView(x, 'en', 'CA').sections.map((y) => y.id);
    expect(ids(s).filter((id) => order(s).includes(id as never))).toEqual(order(s));
    s.experiences.push({ ...structuredClone(s.experiences[0]!), id: 'second' });
    expect(ids(s).filter((id) => order(s).includes(id as never))).toEqual(order(s));
  });

  it('says "Add later" for a part passed with nothing in it, never for an optional one', () => {
    const s = at('S6.1', (d) => (d.progress.completed = ['stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-5']));
    expect(byId(s, 'education').note).toBe('add_later');
    expect(byId(s, 'languages').note).toBe('optional');
    expect(byId(s, 'certs').note).toBe('optional');
  });

  it('says why one language alone stays off the CV', () => {
    const s = at('S5.3', (d) => (d.languages = [{ code: 'fr', level: 'native' }]));
    expect(byId(s, 'languages')).toMatchObject({ filled: false, note: 'one_language' });
    s.languages.push({ code: 'en', level: 'fluent' });
    expect(byId(s, 'languages')).toMatchObject({ filled: true });
  });

  it('fills a part’s circle as its questions go by, and keeps it while an earlier part is open', () => {
    const email = at('S1.4', (d) => (d.contact.name = 'Amina'));
    expect(byId(email, 'contact')).toMatchObject({ progress: 0.75, done: false });
    expect(byId(email, 'work').progress).toBe(0);
    const s = full();
    s.progress = { ...s.progress, completed: ['stage-0', 'stage-1', 'stage-2'], cursor: { stepId: 'S1.1' }, returnTo: { stepId: 'S3.6' } };
    expect(byId(s, 'work')).toMatchObject({ progress: 1, done: true });
    expect(byId(s, 'skills').progress).toBeGreaterThan(0);
    expect(byId(s, 'skills').done).toBe(false);
  });

  it('opens a part and comes back, and certifications open on their own question', () => {
    const s = at('S6.1', (d) => {
      d.progress.completed = STAGES.slice(0, 6).map((x) => `stage-${x}`);
      d.education = [Education.parse({ id: 'e', levelId: 'ca.hs' })];
    });
    expect(byId(s, 'certs').canOpen).toBe(true);
    visitPart(s, 'certs');
    expect(s.progress.cursor.stepId).toBe('S5.3');
    expect(s.progress.returnTo).toEqual({ stepId: 'S6.1' });
    expect(byId(s, 'profile').canOpen).toBe(true);
    visitPart(s, 'profile');
    expect(s.progress).toMatchObject({ cursor: { stepId: 'S6.1' }, returnTo: undefined });
    expect(byId(s, 'profile').canOpen).toBe(false);
  });
});
