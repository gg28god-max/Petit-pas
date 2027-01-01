import { describe, expect, it } from 'vitest';
import { cards, rows as allRows } from '@/content/generated/decks';
import { cardLine } from '@/lib/cv/line';
import { toCvView, toPlainText } from '@/lib/cv/view';
import { blankEducation, blankExperience } from '@/lib/journey/actions';
import { timeline } from '@/lib/journey/engine';
import { fullQueue } from '@/lib/journey/rounds';
import { chipsFor, kitCanDoGroups } from '@/lib/kits';
import { cleanLink, cvLinks, linkFields } from '@/lib/links';
import { RESULT_ROW, splitPick, withAmount } from '@/lib/pattern/amount';
import { NBSP } from '@/lib/typography';
import { CvState, defaultState, type Experience } from '@/store/schema';

// What experienced designers and developers need (R-118).

const job = (more: Partial<Experience>): Experience => ({ ...blankExperience('a'), kind: 'paid', decks: ['digital'], ...more });
const person = (...experiences: Experience[]) => ({ ...defaultState(), experiences });
const card = (id: string) => cards.find((c) => c.id === id)!;
const android = ['AD1', 'AD2', 'AD3', 'AD4'];

describe('tasks that fit the track', () => {
  it('keeps Android tasks for Android and mobile', () => {
    for (const focus of ['backend', 'frontend', 'ios', 'fullstack', 'games', undefined]) {
      const queue = fullQueue(job({ roleId: 'software-dev', focus }));
      expect(queue.filter((id) => android.includes(id)), String(focus)).toEqual([]);
    }
    for (const focus of ['android', 'mobile']) expect(fullQueue(job({ roleId: 'software-dev', focus }))).toEqual(expect.arrayContaining(android));
    expect(fullQueue(job({ roleId: 'software-dev', focus: 'backend', alsoFocus: ['mobile'] }))).toEqual(expect.arrayContaining(android));
  });

  it('still asks about an Android task picked at S2.4c', () => {
    expect(fullQueue({ ...job({ roleId: 'software-dev' }), canDo: ['AD1'] }).filter((id) => android.includes(id))).toEqual(['AD1']);
  });

  it('hides the Android group from other tracks only', () => {
    const names = (focus?: string) => kitCanDoGroups(job({ roleId: 'software-dev', focus })).map((g) => g.name.en);
    expect(names('backend')).not.toContain('Android apps');
    expect(names('android')[0]).toBe('Android apps');
    expect(names()).toContain('Android apps');
  });

  it('never offers stock, keys or cash in a desk job', () => {
    for (const roleId of ['software-dev', 'ux-designer', 'data-analyst']) for (const id of ['U04', 'U08']) expect(fullQueue(job({ roleId }))).not.toContain(id);
    expect(fullQueue(job({ roleId: 'barista', decks: ['shops'] }))).toEqual(expect.arrayContaining(['U04', 'U08']));
  });
});

describe('links', () => {
  it('asks once, for design and software only, what matters first', () => {
    const steps = (s: CvState) => timeline(s).filter((e) => e.def.kind === 'links').map((e) => e.itemId);
    expect(steps(person(job({ roleId: 'barista' })))).toEqual([]);
    const two = person(job({ roleId: 'barista' }), job({ id: 'b', roleId: 'ux-designer' }), job({ id: 'c', roleId: 'software-dev' }));
    expect(steps(two)).toEqual(['b']);
    expect(linkFields(two)[0]).toBe('site');
    expect(linkFields(person(job({ roleId: 'software-dev' })))[0]).toBe('github');
  });

  it('cleans what was typed', () => {
    expect(cleanLink('site', ' https://www.amina.com/ ')).toBe('amina.com');
    expect(cleanLink('github', '@amina')).toBe('github.com/amina');
    expect(cleanLink('linkedin', 'linkedin.com/in/amina/')).toBe('linkedin.com/in/amina');
    expect(cleanLink('site', '   ')).toBe('');
  });

  it('puts them on the CV and in the plain text, always opened with https', () => {
    const s = person(job({ roleId: 'software-dev' }));
    s.contact = { ...s.contact, name: 'Amina', links: { site: 'javascript:alert(1)', github: 'github.com/amina' } };
    expect(cvLinks(s).map((l) => l.id)).toEqual(['github', 'site']);
    for (const l of cvLinks(s)) expect(l.href).toMatch(/^https:\/\//);
    expect(toPlainText(toCvView(s, 'en', 'CA'))).toContain('github.com/amina | ');
  });

  it('still opens a CV saved before', () => {
    expect(CvState.parse(structuredClone(defaultState())).contact.links).toBeUndefined();
    expect(cvLinks(defaultState())).toEqual([]);
  });
});

describe('results', () => {
  it('keeps the number with the choice, and only one that makes sense', () => {
    expect(withAmount('errors', '30')).toBe('errors:30');
    expect(withAmount('easier', '1 200')).toBe('easier:1200');
    for (const typed of ['', 'many', '0', '1', '101']) expect(withAmount('errors', typed), typed).toBe('errors');
    expect(splitPick('errors:30')).toEqual({ id: 'errors', n: 30 });
    expect(splitPick('errors')).toEqual({ id: 'errors' });
  });

  it('writes it in both languages', () => {
    const line = (lang: 'en' | 'fr', market: 'CA' | 'FR', pick: string) => cardLine(card('DV8'), { lang, market, picks: { [RESULT_ROW]: [pick] } });
    expect(line('en', 'CA', 'errors')).toBe('Wrote automated tests, reducing errors');
    expect(line('en', 'CA', 'errors:30')).toBe('Wrote automated tests, reducing errors by about 30%');
    expect(line('en', 'CA', 'easier:1200')).toContain('about 1,200 people');
    expect(line('fr', 'CA', 'errors:30')).toBe(`Écriture de tests automatisés, ce qui a réduit les erreurs d’environ 30${NBSP}%`);
    expect(line('fr', 'FR', 'support:20')).toContain('demandes de support d’environ 20');
  });

  it('comes last on every UX and software task, and every line stays readable with a number', () => {
    const own = cards.filter((c) => /^(UX|DV|AD)\d/.test(c.id));
    for (const c of own) {
      if (c.id === 'UX5' || c.id === 'DV3') continue;
      expect(c.rows.at(-1), c.id).toBe(RESULT_ROW);
      for (const chip of chipsFor(allRows[RESULT_ROW]!, c.id)) {
        for (const [lang, market] of [['en', 'CA'], ['en', 'US'], ['fr', 'CA'], ['fr', 'FR']] as const) {
          // The longest line this card can write: three details and a result with a number.
          const picks = Object.fromEntries(c.rows.slice(0, -1).slice(0, 3).map((id) => [id, [[...allRows[id]!.chips].sort((a, b) => cardLine(c, { lang, market, picks: { [id]: [b.id] } }).length - cardLine(c, { lang, market, picks: { [id]: [a.id] } }).length)[0]!.id]]));
          const line = cardLine(c, { lang, market, picks: { ...picks, [RESULT_ROW]: [withAmount(chip.id, '45')] } });
          expect(line, line).not.toMatch(/[{}[\]]/);
          expect(line, line).toContain('45');
          expect(line.length, line).toBeLessThanOrEqual(190);
        }
      }
    }
  });
});

describe('work above education', () => {
  const order = (s: CvState) => toCvView(s, 'en', 'CA').sections.map((x) => x.id).filter((id) => id === 'work' || id === 'education');
  const withSchool = (exp: Partial<Experience>, status: 'done' | 'studying' = 'done') => {
    const s = person(job({ roleId: 'ux-designer', place: 'Studio', ...exp }));
    s.education = [{ ...blankEducation('e'), levelId: 'ca.dec', school: 'Cégep', status }];
    return s;
  };
  const years = { start: { year: 2019 }, end: { year: 2023 } };

  it('with a year or more in one paid job', () => {
    expect(order(withSchool(years))).toEqual(['work', 'education']);
    expect(order(withSchool({ customTitle: { en: 'Senior UX designer' } }))).toEqual(['work', 'education']);
    const s = withSchool({});
    s.profile.duration = 'gt3';
    expect(order(s)).toEqual(['work', 'education']);
  });

  it('but not for a short job, studies in progress or unpaid work', () => {
    expect(order(withSchool({ start: { year: 2023, month: 5 }, end: { year: 2023, month: 9 } }))).toEqual(['education', 'work']);
    expect(order(withSchool(years, 'studying'))).toEqual(['education', 'work']);
    expect(order(withSchool({}))).toEqual(['education', 'work']);
  });
});
