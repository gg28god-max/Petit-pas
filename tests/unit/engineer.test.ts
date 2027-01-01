import { describe, expect, it } from 'vitest';
import { cards, rows } from '@/content/generated/decks';
import { cardLine } from '@/lib/cv/line';
import { blankExperience } from '@/lib/journey/actions';
import { fullQueue, nextRound } from '@/lib/journey/rounds';
import { chipsFor, kitCanDoGroups } from '@/lib/kits';
import { formatAmount, RESULT_ROW, splitPick, withAmount } from '@/lib/pattern/amount';
import { closestJob } from '@/lib/roles/match';
import { NBSP } from '@/lib/typography';
import type { Experience } from '@/store/schema';

// More for software engineers (R-121).

const job = (more: Partial<Experience> = {}): Experience => ({ ...blankExperience('a'), kind: 'paid', decks: ['digital'], roleId: 'software-dev', ...more });
const line = (id: string, lang: 'en' | 'fr', picks: Record<string, string[]>) => cardLine(cards.find((c) => c.id === id)!, { lang, market: 'CA', picks });
const offered = (id: string) => chipsFor(rows[RESULT_ROW]!, id).map((c) => c.id);
const TRACK_TASKS = ['DV16', 'DV17', 'DV18'];

describe('tracks', () => {
  it('are found by the titles people type', () => {
    for (const [text, focus] of [['Site reliability engineer', 'devops'], ['Senior DevOps engineer', 'devops'], ['Data engineer', 'data-engineer'], ['ML engineer', 'ml-engineer'], ['Ingénieure IA', 'ml-engineer']] as const)
      expect(closestJob(text), text).toMatchObject({ roleId: 'software-dev', focus });
    expect(closestJob('Data analyst')?.roleId).toBe('data-analyst');
  });

  it('start with their own task, and never ask about screens', () => {
    for (const [focus, first] of [['devops', 'DV16'], ['data-engineer', 'DV17'], ['ml-engineer', 'DV18']] as const) {
      const queue = fullQueue(job({ focus }));
      expect(queue[0]).toBe(first);
      expect(queue).not.toContain('DV5');
      expect(queue).not.toContain('AD1');
      expect(kitCanDoGroups(job({ focus })).flatMap((g) => g.cards)).not.toContain('DV5');
    }
    expect(fullQueue(job({ focus: 'devops', alsoFocus: ['frontend'] }))).toContain('DV5');
  });

  it('keep their tasks to themselves', () => {
    for (const exp of [job(), job({ focus: 'backend' }), job({ focus: 'mobile' }), job({ roleId: 'webdev' })]) expect(fullQueue(exp).filter((id) => TRACK_TASKS.includes(id))).toEqual([]);
    expect(kitCanDoGroups(job({ focus: 'devops' })).flatMap((g) => g.cards).filter((id) => TRACK_TASKS.includes(id))).toEqual(['DV16']);
  });
});

it('asks a senior engineer about design, ownership, incidents and speed first, in a round that is no longer', () => {
  const senior = nextRound(job({ customTitle: { en: 'Senior software engineer' } }));
  expect(senior.slice(0, 4)).toEqual(['DV11', 'DV15', 'DV12', 'DV13']);
  expect(senior).toHaveLength(nextRound(job()).length);
  expect(fullQueue(job())).toEqual(expect.arrayContaining(['DV11', 'DV12', 'DV13', 'DV14', 'DV15']));
});

describe('results', () => {
  it('fit the task', () => {
    expect(offered('DV12')).toEqual(['uptime', 'time', 'errors', 'support']);
    expect(offered('DV5')).not.toContain('uptime');
    expect(offered('UX2')).not.toContain('cost');
  });

  it('keep 99.9 and 99 apart', () => {
    expect(withAmount('uptime', '99.9')).toBe('uptime:99.9');
    expect(withAmount('uptime', '99,95')).toBe('uptime:99.95');
    expect(withAmount('uptime', '99.')).toBe('uptime:99');
    for (const bad of ['101', '9.9.9', ',', '']) expect(withAmount('uptime', bad), bad).toBe('uptime');
    expect(splitPick('uptime:99.9')).toEqual({ id: 'uptime', n: 99.9 });
    expect([formatAmount(99.95, 'en'), formatAmount(99.95, 'fr'), formatAmount(1200, 'en')]).toEqual(['99.95', '99,95', '1,200']);
  });

  it('read well on the CV', () => {
    expect(line('DV12', 'en', { 'DV12.how': ['oncall'], [RESULT_ROW]: ['uptime:99.9'] })).toBe('Resolved production incidents while on call, keeping the service online 99.9% of the time');
    expect(line('DV12', 'fr', { 'DV12.how': ['oncall'], [RESULT_ROW]: ['uptime:99.9'] })).toBe(`Résolution d’incidents en production pendant les gardes, ce qui a assuré une disponibilité de 99,9${NBSP}%`);
    expect(line('DV16', 'en', { 'DV16.what': ['releases'], [RESULT_ROW]: ['deploys:10'] })).toBe('Automated builds and releases, letting the team release about 10 times a week');
    expect(line('DV13', 'en', { 'DV13.what': ['api'], [RESULT_ROW]: ['faster:40'] })).toBe('Improved the speed of an API, cutting response time by about 40%');
  });
});
