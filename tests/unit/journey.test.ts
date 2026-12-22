import { describe, expect, it } from 'vitest';
import { back, canDownload, current, next, remaining, timeline } from '@/lib/journey/engine';
import { defaultState, type CvState } from '@/store/schema';

const withCursor = (s: CvState, stepId: string, itemId?: string): CvState => ({
  ...s,
  progress: { ...s.progress, cursor: itemId ? { stepId, itemId } : { stepId } },
});

describe('journey engine', () => {
  it('starts on the market question', () => {
    expect(current(defaultState()).def.id).toBe('S0.2');
  });

  it('follows the PRD order through the first stages', () => {
    const ids = timeline(defaultState()).map((e) => e.def.id);
    expect(ids.slice(0, 10)).toEqual(['S0.2', 'S0.3', 'L1', 'L2', 'S1.1', 'S1.2', 'S1.3', 'S1.4', 'L3', 'S2.1']);
    expect(ids.at(-1)).toBe('S7.2');
  });

  it('drops a lesson once done, unless the cursor is on it', () => {
    const s = defaultState();
    s.progress.lessonsDone = ['L1'];
    expect(timeline(s).some((e) => e.def.id === 'L1')).toBe(false);
    expect(timeline(withCursor(s, 'L1')).some((e) => e.def.id === 'L1')).toBe(true);
  });

  it('repeats stage 2 steps for each experience, with L4 and L5 only the first time', () => {
    const s = defaultState();
    s.experiences = [{ id: 'a' }, { id: 'b' }].map((e) => ({
      ...e,
      decks: [],
      titleForm: 'f' as const,
      place: '',
      current: false,
      cards: [],
      rounds: 1,
      stuck: [],
      sortDone: false,
    }));
    const keys = timeline(s).map((e) => e.key);
    expect(keys).toContain('S2.1#a');
    expect(keys).toContain('S2.1#b');
    expect(keys).toContain('L4#a');
    expect(keys).not.toContain('L4#b');
    // Level up only shows once a card was sorted as "did".
    expect(keys).not.toContain('S2.6#a');
  });

  it('moves next and back, and counts what is left in the stage', () => {
    const s = withCursor(defaultState(), 'S1.1');
    expect(next(s).cursor).toEqual({ stepId: 'S1.2' });
    expect(back(s)).toEqual({ stepId: 'L2' });
    expect(remaining(s)).toBe(4);
  });

  it('returns to where the user was after a reopened stage ends (R-13)', () => {
    const s = withCursor(defaultState(), 'S1.4');
    s.progress.returnTo = { stepId: 'S3.1' };
    expect(next(s)).toEqual({ cursor: { stepId: 'S3.1' }, returned: true });
  });

  it('needs a name and one visible line to download (R-14)', () => {
    const s = defaultState();
    expect(canDownload(s)).toBe(false);
    s.contact.name = 'Amina';
    s.experiences = [
      {
        id: 'a',
        decks: ['shops'],
        titleForm: 'f',
        place: '',
        current: false,
        cards: [{ cardId: 'S01', sort: 'did', picks: {}, order: 0, hidden: false }],
        rounds: 1,
        stuck: [],
        sortDone: true,
      },
    ];
    expect(canDownload(s)).toBe(true);
  });
});

describe('rounds of cards (R-20)', async () => {
  const { fullQueue, nextRound, remaining } = await import('@/lib/journey/rounds');
  const exp = { decks: ['shops' as const], stuck: [] as string[], cards: [] as Array<{ cardId: string }>, rounds: 1 };

  it('starts with 6 cards of the world, then mixes in universal cards', () => {
    const q = fullQueue(exp);
    expect(q.slice(0, 6).every((id) => id.startsWith('R'))).toBe(true);
    expect(q.some((id) => id.startsWith('U'))).toBe(true);
    expect(new Set(q).size).toBe(q.length);
    expect(nextRound(exp)).toHaveLength(6);
    expect(nextRound({ ...exp, rounds: 2 })).toHaveLength(8);
  });

  it('never repeats a sorted card, and puts stuck cards first', () => {
    const first = fullQueue(exp)[0]!;
    expect(remaining({ ...exp, cards: [{ cardId: first }] })).not.toContain(first);
    expect(fullQueue({ ...exp, stuck: ['U03'] })[0]).toBe('U03');
  });
});
