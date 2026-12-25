import { describe, expect, it } from 'vitest';
import { ALL_STEPS, type StepKind } from '@/lib/journey/steps';
import { getFolioCoach } from '@/lib/journey/folio-coach';
import { defaultState } from '@/store/schema';

describe('getFolioCoach', () => {
  it('provides clean bilingual tips (no em dashes) and sketches for every step kind in EN, FR-CA, and FR-FR', () => {
    const state = defaultState();
    const kinds = Array.from(new Set<StepKind>(ALL_STEPS.map((s) => s.kind)));
    for (const kind of kinds) {
      for (const coach of [
        getFolioCoach(kind, state, 'en', 'CA'),
        getFolioCoach(kind, state, 'fr', 'CA'),
        getFolioCoach(kind, state, 'fr', 'FR'),
      ]) {
        expect(coach.tip.length).toBeGreaterThan(15);
        expect(coach.tip).not.toContain('—');
        expect(coach.cheer).not.toContain('—');
        if (coach.example) expect(coach.example).not.toContain('—');
        expect(['lightbulb', 'map-pin', 'magnifier', 'diploma']).toContain(coach.sketch);
      }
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
    expect(coach.cheer).not.toContain('—');
  });
});
