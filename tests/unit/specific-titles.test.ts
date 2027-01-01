import { describe, expect, it } from 'vitest';
import { kits } from '@/content/generated/kits';
import { experienceEntry } from '@/lib/cv/view';
import { blankExperience } from '@/lib/journey/actions';
import { timeline } from '@/lib/journey/engine';
import { fullQueue } from '@/lib/journey/rounds';
import { kitCanDoGroups, kitForRole, kitGroups, picksHere, specialtyOf, toolGroups, toolsInAds, topicGroups } from '@/lib/kits';
import { sampleAt } from '@/lib/lab/sample';
import { closestJob, findExactJob, keepsTyped, looksLikeTitle, searchJobs } from '@/lib/roles/match';
import { suggestBest } from '@/lib/skills/best';
import { defaultState, Experience } from '@/store/schema';

// A specific title keeps its words on the CV, and the closest job keeps its questions (R-114). Specialties put their own tools first (R-115).

const job = (more: Partial<Experience>): Experience => ({ ...blankExperience('a'), decks: ['digital'], ...more });
const person = (...experiences: Experience[]) => ({ ...defaultState(), experiences });
const names = (text: string) => searchJobs(text).map((m) => m.en);
const specialties = kits.flatMap((k) => k.specialties);

describe('the closest job (R-114)', () => {
  it('keeps the typed title on the CV, and the role for the questions', () => {
    const exp = job({ roleId: 'software-dev', customTitle: { en: 'DevOps engineer' } });
    expect(experienceEntry(exp, 'en', 'CA').title).toBe('DevOps engineer');
    expect(experienceEntry(exp, 'fr', 'CA')).toMatchObject({ title: 'DevOps engineer', otherLang: true });
    expect(kitForRole(exp.roleId)?.id).toBe('dev');
  });

  it('still opens CVs saved before: a role alone, or typed words alone', () => {
    expect(experienceEntry(Experience.parse({ id: 'a', roleId: 'barista' }), 'en', 'CA').title).toBe('Barista');
    expect(experienceEntry(Experience.parse({ id: 'a', customTitle: { en: 'Ceramic artist' } }), 'en', 'CA').title).toBe('Ceramic artist');
  });

  it('picks it for them only when there is no doubt', () => {
    for (const [text, en] of [['night nurse', 'Nurse'], ['Infirmière de nuit', 'Nurse'], ['Night security guard', 'Security guard'], ['head chef', 'Cook'], ['Pastry chef', 'Baker'], ['game tester', 'Software tester']] as const) expect(closestJob(text)?.en, text).toBe(en);
    for (const text of ['tour manager', 'school bus driver', 'firmware engineer', 'developer', 'cash', '']) expect(closestJob(text), text).toBeUndefined();
  });

  it('finds the two that found nothing before', () => {
    expect(names('front-end developer')[0]).toBe('Front-end developer');
    expect(names('machine learning engineer')[0]).toBe('Machine learning engineer');
  });

  it('never offers a specialty for a word every developer shares', () => {
    expect(names('devops engineer')[0]).toBe('DevOps engineer'); // a track of its own since R-121
    expect(names('firmware engineer')).toEqual(['Software developer']);
    expect(names('welder')).toEqual([]);
  });

  it('keeps a title that starts with an "-ed" word (R-122)', () => {
    for (const [text, roleId] of [['Embedded engineer', 'software-dev'], ['Embedded software engineer', 'software-dev'], ['Registered nurse', closestJob('Registered nurse')!.roleId], ['Certified forklift operator', 'software-dev'], ['Licensed practical nurse', closestJob('Nurse')!.roleId]] as const) expect(keepsTyped(text, { roleId }), text).toBe(true);
    for (const text of ['helped a customer', 'trained a new worker', 'repaired a computer', 'cleaned a theater', 'assisted a teacher']) expect(looksLikeTitle(text), text).toBe(false);
  });

  it('keeps a real title, and turns a description into the job’s title', () => {
    const dev = { roleId: 'software-dev' };
    for (const text of ['Machine learning engineer', 'Software engineer', 'Senior software developer']) expect(keepsTyped(text, dev), text).toBe(true);
    for (const text of ['software developer', 'developer', 'python']) expect(keepsTyped(text, dev), text).toBe(false);
    expect(keepsTyped('drove a van', { roleId: 'delivery-driver' })).toBe(false);
    expect(keepsTyped('waiter', { roleId: 'server' })).toBe(false);
    expect(keepsTyped('drove a van', undefined)).toBe(true);
    for (const text of ['Pastry chef', 'Chef pâtissier', 'Chargée de projet', 'Welder', 'Swimming instructor']) expect(looksLikeTitle(text), text).toBe(true);
    for (const text of ['washed dishes', 'helped a customer', 'human environment', 'warehouse']) expect(looksLikeTitle(text), text).toBe(false);
  });
});

describe('specialties (R-115)', () => {
  it('are found by their title and every other way to write it, in both languages', () => {
    for (const x of specialties) {
      const forms = [x.fr.f, x.fr.m].flatMap((f) => (typeof f === 'string' ? [f] : [f.CA, f.FR]));
      for (const text of [x.en, ...forms, ...x.also]) expect(closestJob(text), text).toMatchObject({ roleId: x.role, focus: x.id });
    }
    expect(new Set(specialties.flatMap((x) => x.also)).size).toBe(specialties.flatMap((x) => x.also).length);
    expect(findExactJob('développeur Android')).toMatchObject({ job: { focus: 'android' }, form: 'm' });
    expect(findExactJob('backend developer')?.job.focus).toBe('backend');
  });

  it('write their title in both languages', () => {
    const exp = job({ roleId: 'software-dev', focus: 'games', titleForm: 'm' });
    expect([experienceEntry(exp, 'en', 'CA').title, experienceEntry(exp, 'fr', 'CA').title]).toEqual(['Game developer', 'Développeur de jeux vidéo']);
  });

  it('change the order only: nothing is added or lost', () => {
    for (const x of specialties)
      for (const kind of ['tools', 'topics'] as const) {
        const usual = kitGroups(job({ roleId: x.role }), kind);
        const own = kitGroups(job({ roleId: x.role, focus: x.id }), kind);
        const flat = (g: typeof usual) => g.map((y) => `${y.name.en}: ${[...y.skills].sort().join()}`).sort();
        expect(flat(own), x.id).toEqual(flat(usual));
        expect(own[0]!.skills[0], x.id).toBe(x[kind][0]);
      }
    const s = person(job({ roleId: 'software-dev', focus: 'android' }));
    expect(toolGroups(s)[0]!.skills.slice(0, 2)).toEqual(['h.kotlin', 'h.java']);
    expect(topicGroups(s)[0]!.skills[0]).toBe('k.mobile-guidelines');
    const androidQueue = fullQueue(s.experiences[0]!);
    const devQueue = fullQueue(job({ roleId: 'software-dev' }));
    expect(androidQueue.slice(0, 4)).toEqual(['AD1', 'AD2', 'AD3', 'AD4']);
    // Android's own tasks are only for Android and mobile (R-118).
    expect([...androidQueue].sort()).toEqual([...devQueue, 'AD1', 'AD2', 'AD3', 'AD4'].sort());
  });

  it('come first in "Suggest for me"', () => {
    const s = { ...person(job({ roleId: 'software-dev', focus: 'android' })), toolPicks: ['h.python', 'h.aws', 'h.sql', 'h.javascript', 'h.react', 'h.docker', 'h.github', 'h.figma', 'h.kotlin', 'h.android-studio'] };
    expect(suggestBest(s, 'tools')).toEqual(expect.arrayContaining(['h.kotlin', 'h.android-studio']));
    expect(picksHere(s, 0, 'tools')[0]).toBe('h.kotlin');
  });

  it('show no job-ads star: the numbers are about another job', () => {
    expect(toolsInAds(person(job({ roleId: 'software-dev', focus: 'android' })))).toEqual([]);
    expect(toolsInAds(person(job({ roleId: 'software-dev', customTitle: { en: 'Machine learning engineer' } })))).toEqual([]);
    for (const customTitle of [undefined, { en: 'Senior software developer' }, { en: 'Software engineer' }]) expect(toolsInAds(person(job({ roleId: 'software-dev', customTitle })))).toContain('h.python');
  });

  it('are ignored when the role is another one', () => {
    expect(specialtyOf(job({ roleId: 'webdev', focus: 'android' }))).toBeUndefined();
  });

  it('open from a check link', () => {
    expect(sampleAt('S2.4b', undefined, 1, false, 'Android developer')!.experiences[0]).toMatchObject({ roleId: 'software-dev', focus: 'android', customTitle: undefined });
    expect(sampleAt('S2.3', undefined, 1, false, 'Pastry chef')!.experiences[0]).toMatchObject({ roleId: 'baker', customTitle: { en: 'Pastry chef' } });
    expect(sampleAt('S2.4b', 'software-dev', 1, false, 'Firmware engineer')!.experiences[0]).toMatchObject({ roleId: 'software-dev', customTitle: { en: 'Firmware engineer' } });
    expect(sampleAt('S2.3b', 'software-dev')!.progress.cursor).toMatchObject({ stepId: 'S2.3b' });
  });

  it('asks S2.3b for roles with specialties, and supports Generalist, Specialist, and T-shaped roles', () => {
    const devSteps = timeline(person(job({ roleId: 'software-dev' }))).map((e) => e.def.id);
    const uxSteps = timeline(person(job({ roleId: 'ux-designer' }))).map((e) => e.def.id);
    const baristaSteps = timeline(person(job({ roleId: 'barista' }))).map((e) => e.def.id);
    expect(devSteps.slice(devSteps.indexOf('S2.3'), devSteps.indexOf('S2.3') + 4)).toEqual(['S2.3', 'S2.3b', 'S2.3c', 'S2.4']);
    expect(uxSteps.slice(uxSteps.indexOf('S2.3'), uxSteps.indexOf('S2.3') + 4)).toEqual(['S2.3', 'S2.3b', 'S2.3c', 'S2.4']);
    expect(baristaSteps).not.toContain('S2.3b');

    // T-shaped Android developer who also does Back-end and UI/UX design.
    const tDev = job({ roleId: 'software-dev', focus: 'android', alsoFocus: ['backend', 'kit:ux'] });
    const devPillars = kitCanDoGroups(tDev).map((g) => g.name.en);
    expect(devPillars[0]).toBe('Android apps');
    expect(devPillars[1]).toBe('Build and connect');
    expect(devPillars).toContain('Design and systems');
    const devTools = kitGroups(tDev, 'tools').flatMap((g) => g.skills);
    expect(devTools.indexOf('h.kotlin')).toBeLessThan(devTools.indexOf('h.postgresql'));
    expect(fullQueue(tDev).slice(0, 6)).toEqual(['AD1', 'AD2', 'AD3', 'AD4', 'DV6', 'DV7']);

    // T-shaped UX researcher who also does UI design + 2 outside hats (3 alsoFocus items).
    const tUx = Experience.parse(job({ roleId: 'ux-designer', focus: 'ux-research', alsoFocus: ['ui-designer', 'kit:dev', 'kit:pm'] }));
    const uxPillars = kitCanDoGroups(tUx).map((g) => g.name.en);
    expect(uxPillars[0]).toBe('Understand users');
    expect(uxPillars[1]).toBe('Design and systems');
    expect(uxPillars).toContain('Build and connect');
  });
});
