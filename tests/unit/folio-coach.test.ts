import { describe, expect, it } from 'vitest';
import { ALL_STEPS, type StepKind } from '@/lib/journey/steps';
import { getFolioCoach } from '@/lib/journey/folio-coach';
import { defaultState } from '@/store/schema';

describe('getFolioCoach', () => {
  it('provides non-empty bilingual tips and cheers for every step kind in EN, FR-CA, and FR-FR', () => {
    const state = defaultState();
    const kinds = Array.from(new Set<StepKind>(ALL_STEPS.map((s) => s.kind)));
    for (const kind of kinds) {
      const en = getFolioCoach(kind, state, 'en', 'CA');
      const frCa = getFolioCoach(kind, state, 'fr', 'CA');
      const frFr = getFolioCoach(kind, state, 'fr', 'FR');
      expect(en.tip.length).toBeGreaterThan(15);
      expect(frCa.tip.length).toBeGreaterThan(15);
      expect(frFr.tip.length).toBeGreaterThan(15);
      expect(en.speechLang).toBe('en-CA');
      expect(frCa.speechLang).toBe('fr-CA');
      expect(frFr.speechLang).toBe('fr-FR');
    }
  });

  it('celebrates real CV bullets once the user has built at least two lines', () => {
    const state = defaultState();
    state.experiences.push({
      id: 'exp-1',
      kind: 'paid',
      decks: ['shops'],
      titleForm: 'f',
      place: 'Café du Coin',
      current: true,
      rounds: 1,
      stuck: [],
      sortDone: true,
      cards: [
        { cardId: 'S01', sort: 'lots', picks: {}, order: 0, hidden: false },
        { cardId: 'S02', sort: 'did', picks: {}, order: 1, hidden: false },
      ],
    });
    const coach = getFolioCoach('levelUp', state, 'en', 'CA');
    expect(coach.cheer).toContain('2 solid CV lines');
  });
});
