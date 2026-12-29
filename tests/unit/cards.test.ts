import { describe, expect, it } from 'vitest';
import { cards, rows } from '@/content/generated/decks';
import { pick } from '@/content/pick';
import { cardFor, outsideFamily } from '@/lib/cards';
import { cardLine } from '@/lib/cv/line';
import { experienceEntry } from '@/lib/cv/view';
import { nextRound } from '@/lib/journey/rounds';
import { Experience } from '@/store/schema';

const FAMILY = /relative|household|famil|proches|à la maison/i;
const exp = (kind: Experience['kind'], roleId: string | undefined, picks: Record<string, string[]> = {}) =>
  Experience.parse({ id: 'a', kind, decks: ['caring'], roleId, cards: [{ cardId: 'C02', sort: 'lots', picks }] });
const line = (e: Experience, lang: 'en' | 'fr') => experienceEntry(e, lang, 'CA').bullets[0]!.text;

describe('cards outside the family (R-90)', () => {
  it('a personal support worker never sees or writes about a relative', () => {
    const e = exp('paid', 'psw', { 'C02.tasks': ['meals'] });
    expect(line(e, 'en')).toBe('Supported older adults with meals');
    expect(line(e, 'fr')).toBe('Accompagnement de personnes âgées pour les repas');
    for (const id of nextRound({ ...e, cards: [] })) expect(pick(cardFor(e, id)!.front, 'en', 'CA'), id).not.toMatch(FAMILY);
  });

  it('volunteering uses the same words', () => expect(line(exp('volunteer', undefined), 'en')).toBe('Supported older adults'));

  it('helping at home, and family roles, keep the family words', () => {
    expect(line(exp('other', undefined), 'en')).toBe('Supported an older relative');
    expect(line(exp('paid', 'caregiver'), 'en')).toBe('Supported an older relative');
  });

  it('no paid caring card assumes family, whatever detail is chosen', () => {
    for (const card of cards.filter((c) => c.deck === 'caring').map(outsideFamily)) {
      const details = [{}, ...card.rows.flatMap((r) => rows[r]!.chips.map((c) => ({ [r]: [c.id] })))];
      for (const picks of details)
        for (const lang of ['en', 'fr'] as const) for (const market of ['CA', 'FR'] as const) expect(cardLine(card, { lang, market, picks }), card.id).not.toMatch(FAMILY);
      expect(`${pick(card.front, 'en', 'CA')} ${pick(card.front, 'fr', 'CA')}`, card.id).not.toMatch(FAMILY);
    }
  });
});
