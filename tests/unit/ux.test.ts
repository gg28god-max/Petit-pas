import { describe, expect, it } from 'vitest';
import { cards, rows } from '@/content/generated/decks';
import { cardLine } from '@/lib/cv/line';
import { blankExperience } from '@/lib/journey/actions';
import { fullQueue, nextRound } from '@/lib/journey/rounds';
import { chipsFor } from '@/lib/kits';
import { needsPortfolio } from '@/lib/links';
import { RESULT_ROW, withAmount } from '@/lib/pattern/amount';
import { isSenior } from '@/lib/roles/senior';
import { NBSP } from '@/lib/typography';
import type { Experience } from '@/store/schema';

// More for UX designers (R-120).

const NEW = ['UX12', 'UX14', 'UX13', 'UX15'];
const job = (more: Partial<Experience>): Experience => ({ ...blankExperience('a'), kind: 'paid', decks: ['digital'], roleId: 'ux-designer', ...more });
const offered = (cardId: string, picked: string[] = []) => chipsFor(rows[RESULT_ROW]!, cardId, picked).map((c) => c.id);
const line = (id: string, lang: 'en' | 'fr', picks: Record<string, string[]>) => cardLine(cards.find((c) => c.id === id)!, { lang, market: 'CA', picks });

describe('senior titles', () => {
  it('reads the title', () => {
    for (const en of ['Senior product designer', 'Lead UX researcher', 'Staff designer', 'Staff product designer', 'Principal designer']) expect(isSenior({ customTitle: { en } }), en).toBe(true);
    for (const en of ['Product designer', 'Kitchen staff', 'Staff member', 'Leading hand']) expect(isSenior({ customTitle: { en } }), en).toBe(false);
  });

  it('asks the new tasks first, in a round that is no longer', () => {
    const plain = nextRound(job({}));
    const senior = nextRound(job({ customTitle: { en: 'Senior product designer' } }));
    expect(senior.slice(0, 4)).toEqual(NEW);
    expect(senior).toHaveLength(plain.length);
    expect(plain.filter((id) => NEW.includes(id))).toEqual([]);
    expect([...fullQueue(job({ customTitle: { en: 'Senior product designer' } }))].sort()).toEqual([...fullQueue(job({}))].sort());
  });

  it('leaves software titles alone', () => {
    expect(nextRound(job({ roleId: 'software-dev', customTitle: { en: 'Senior software engineer' } }))).toEqual(nextRound(job({ roleId: 'software-dev' })));
  });
});

describe('results', () => {
  it('fit the kind of task', () => {
    expect(offered('UX2')).toEqual(expect.arrayContaining(['tasks', 'signups', 'support']));
    expect(offered('UX2')).not.toContain('sooner');
    expect(offered('DV8')).toEqual(['time', 'errors', 'easier', 'sooner', 'support']);
    expect(offered('UX2', ['sooner:3'])).toContain('sooner'); // saved before
  });

  it('read well with a number', () => {
    expect(withAmount('tasks', '120')).toBe('tasks');
    expect(withAmount('signups', '120')).toBe('signups:120');
    expect(line('UX12', 'en', { 'UX12.what': ['roadmap'], 'UX12.how': ['interviews'], [RESULT_ROW]: ['tasks:85'] })).toBe('Guided the product roadmap with research findings from interviews, helping about 85% of people complete their tasks');
    expect(line('UX15', 'fr', { 'UX15.who': ['juniors'], [RESULT_ROW]: ['signups:20'] })).toBe(`Animation de critiques de design avec des designers juniors, ce qui a augmenté les inscriptions d’environ 20${NBSP}%`);
  });
});

it('asks designers for a portfolio, and developers for any link', () => {
  expect(needsPortfolio({ experiences: [job({})] })).toBe(true);
  expect(needsPortfolio({ experiences: [job({ roleId: 'software-dev' })] })).toBe(false);
  expect(needsPortfolio({ experiences: [job({ roleId: 'barista' })] })).toBe(false);
});
