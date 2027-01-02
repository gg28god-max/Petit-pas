import { describe, expect, it } from 'vitest';
import { cards, rows } from '@/content/generated/decks';
import { cardLine } from '@/lib/cv/line';
import { blankExperience } from '@/lib/journey/actions';
import { fullQueue, nextRound } from '@/lib/journey/rounds';
import { chipsFor, kitCanDoGroups } from '@/lib/kits';
import { linkFields, linksJob, onlyLinkedin } from '@/lib/links';
import { RESULT_ROW, withAmount } from '@/lib/pattern/amount';
import { closestJob } from '@/lib/roles/match';
import { isSenior } from '@/lib/roles/senior';
import { NBSP } from '@/lib/typography';
import { CardAnswer, type Experience } from '@/store/schema';

// More for sales representatives (R-124).

const job = (more: Partial<Experience> = {}): Experience => ({ ...blankExperience('a'), kind: 'paid', decks: ['office'], roleId: 'sales-rep', ...more });
const line = (id: string, lang: 'en' | 'fr', picks: Record<string, string[]>) => cardLine(cards.find((c) => c.id === id)!, { lang, market: 'CA', picks });
const offered = (id: string) => chipsFor(rows[RESULT_ROW]!, id).map((c) => c.id);
const sales = cards.filter((c) => /^SA\d/.test(c.id));

describe('tracks', () => {
  it('are found by the titles people type', () => {
    for (const [text, focus] of [
      ['Senior account executive', 'account-executive'], ['SDR', 'sales-development'], ['Business development representative', 'sales-development'], ['Key account manager', 'account-manager'],
      ['Territory manager', 'field-sales'], ['Sales engineer', 'technical-sales'], ['Directeur de comptes', 'account-executive'], ['Technico-commerciale', 'technical-sales'],
    ] as const)
      expect(closestJob(text), text).toMatchObject({ roleId: 'sales-rep', focus });
    expect(closestJob('Sales representative')).not.toHaveProperty('focus');
    expect(closestJob('Sales associate')?.roleId).toBe('sales');
  });

  it('start with their own tasks, and keep some to themselves', () => {
    for (const [focus, first] of [['account-executive', 'SA4'], ['sales-development', 'SA1'], ['account-manager', 'SA5'], ['field-sales', 'SA9'], ['technical-sales', 'SA17']] as const) expect(fullQueue(job({ focus }))[0], focus).toBe(first);
    const own = (focus?: string) => fullQueue(job({ focus })).filter((id) => ['SA16', 'SA17'].includes(id));
    expect([own(), own('account-manager'), own('field-sales'), own('technical-sales')]).toEqual([[], [], ['SA16'], ['SA17']]);
    expect(kitCanDoGroups(job({ focus: 'account-manager' })).flatMap((g) => g.cards)).not.toContain('SA17');
  });
});

it('asks a senior title about territory, key accounts, forecasts and coaching first, in a round that is no longer', () => {
  const senior = nextRound(job({ customTitle: { en: 'Senior sales representative' } }));
  expect(senior.slice(0, 4)).toEqual(['SA9', 'SA10', 'SA12', 'SA11']);
  expect(senior).toHaveLength(nextRound(job()).length);
  for (const [en, yes] of [['Key account manager', true], ['Enterprise account executive', true], ['Account manager', false], ['Lead generation specialist', false], ['Sales lead', true]] as const) expect(isSenior({ customTitle: { en } }), en).toBe(yes);
});

describe('results', () => {
  it('are asked for every sales task, never more than six, and never about software or money', () => {
    for (const { id, rows: own } of sales) {
      expect(own.at(-1), id).toBe(RESULT_ROW);
      expect(offered(id).length, id).toBeGreaterThan(1);
      expect(offered(id).length, id).toBeLessThanOrEqual(6);
      for (const other of ['uptime', 'support', 'easier']) expect(offered(id), id).not.toContain(other);
    }
    expect(offered('UX2')).not.toContain('target');
    for (const chip of rows[RESULT_ROW]!.chips) expect(JSON.stringify(chip)).not.toMatch(/[$€]|revenue|chiffre d.affaires/i);
  });

  it('read well on the CV', () => {
    expect(line('SA4', 'en', { 'SA4.what': ['contracts'], [RESULT_ROW]: ['above:20'] })).toBe('Negotiated and closed new contracts, going over sales targets by about 20%');
    expect(line('SA4', 'fr', { 'SA4.what': ['contracts'], [RESULT_ROW]: ['above:20'] })).toBe(`Négociation et conclusion de nouveaux contrats, ce qui a permis de dépasser les objectifs de vente d’environ 20${NBSP}%`);
    expect(line('SA1', 'en', { 'SA1.how': ['phone'], [RESULT_ROW]: ['meetings:12'] })).toBe('Contacted potential clients by phone, leading to about 12 client meetings a month');
  });

  it('keep a share under 100, but a target can be beaten by more', () => {
    expect([withAmount('target', '120'), withAmount('won', '101'), withAmount('above', '120')]).toEqual(['target', 'won', 'above:120']);
  });

  it('keep what older CVs chose', () => {
    const read = (picks: unknown) => CardAnswer.parse({ cardId: 'SA4', sort: 'lots', picks }).picks;
    expect(read({ 'SA4.what': ['contracts'], 'SA4.result': ['above'] })).toEqual({ 'SA4.what': ['contracts'], [RESULT_ROW]: ['above'] });
    expect(read({ 'SA5.result': ['loyal'] })).toEqual({ [RESULT_ROW]: ['loyal'] });
    expect(read({ 'SA5.result': [] })).toEqual({ [RESULT_ROW]: [] });
    expect(CardAnswer.parse({ cardId: 'SA4', sort: 'lots' }).picks).toEqual({});
  });
});

it('asks for LinkedIn only, unless another job has work to show', () => {
  expect([linksJob({ experiences: [job()] }), linkFields({ experiences: [job()] }), onlyLinkedin({ experiences: [job()] })]).toEqual([0, ['linkedin'], true]);
  const both = { experiences: [job(), job({ id: 'b', roleId: 'software-dev' })] };
  expect([linksJob(both), linkFields(both)[0], onlyLinkedin(both)]).toEqual([1, 'github', false]);
  expect(linksJob({ experiences: [job({ roleId: 'server' })] })).toBe(-1);
});
