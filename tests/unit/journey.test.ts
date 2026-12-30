import { describe, expect, it } from 'vitest';
import { back, canDownload, current, next, remaining, stageDone, stagePart, timeline } from '@/lib/journey/engine';
import { changeAnswer, finish, goBack, openStage, returnToCursor, skip } from '@/lib/journey/actions';
import { ALL_STEPS } from '@/lib/journey/steps';
import { sampleAt } from '@/lib/lab/sample';
import { defaultState, type CvState } from '@/store/schema';

const withCursor = (s: CvState, stepId: string, itemId?: string): CvState => ({
  ...s,
  progress: { ...s.progress, cursor: itemId ? { stepId, itemId } : { stepId } },
});

describe('journey engine', () => {
  it('starts on the market question', () => {
    expect(current(defaultState()).def.id).toBe('S0.2');
  });

  it('fills the progress bar a little with each step of a stage', () => {
    const parts = ['S1.1', 'S1.2', 'S1.3', 'S1.4'].map((id) => stagePart(withCursor(defaultState(), id)));
    expect(parts).toEqual([0, 0.25, 0.5, 0.75]);
  });

  it('follows the PRD order through the first stages', () => {
    const ids = timeline(defaultState()).map((e) => e.def.id);
    expect(ids.slice(0, 10)).toEqual(['S0.2', 'S0.3', 'S1.1', 'S1.2', 'S1.3', 'S1.4', 'S2.1', 'S2.2', 'S2.3', 'S2.4']);
    expect(ids.at(-1)).toBe('S7.2');
  });

  it('shows no lessons for now, but keeps them in the full list', () => {
    expect(timeline(defaultState()).some((e) => e.def.kind === 'lesson')).toBe(false);
    expect(ALL_STEPS.filter((d) => d.kind === 'lesson')).toHaveLength(8);
  });

  it('moves a CV saved on a lesson to the step after it', () => {
    const s = defaultState();
    expect(current(withCursor(s, 'L1')).def.id).toBe('S1.1');
    expect(current(withCursor(s, 'L3')).def.id).toBe('S2.1');
    // The sheet before the first experience is off too: a CV saved there goes on to the first question.
    expect(current(withCursor(s, 'S2.0')).def.id).toBe('S2.1');
    expect(current(withCursor(s, 'L7')).def.id).toBe('S7.1');
    s.progress.completed = ['S0.2', 'S0.3'];
    expect(stageDone(withCursor(s, 'L1'), 0)).toBe(true);
  });

  it('repeats stage 2 steps for each experience', () => {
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
    // Level up only shows once a card was sorted as "did".
    expect(keys).not.toContain('S2.6#a');
  });

  it('moves next and back, and counts what is left in the stage', () => {
    const s = withCursor(defaultState(), 'S1.1');
    expect(next(s).cursor).toEqual({ stepId: 'S1.2' });
    expect(back(s)).toEqual({ stepId: 'S0.3' });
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

  it('shows the cards of the chosen role first, without adding or losing any', () => {
    const q = fullQueue(exp);
    const cashier = fullQueue({ ...exp, roleId: 'cashier' });
    expect(cashier.slice(0, 2)).toEqual(['R02', 'R03']); // cash and card payments, then counting the cash
    expect(fullQueue({ ...exp, roleId: 'cook' }).slice(0, 2)).toEqual(['R07', 'R08']); // food, then cleaning
    expect(fullQueue({ ...exp, roleId: 'warehouse-clerk' }).slice(0, 3).sort()).toEqual(['R05', 'R10', 'U04']); // deliveries and stock
    expect([...cashier].sort()).toEqual([...q].sort());
    // Cards that do not fit the role stay in "most common first" order.
    expect(cashier.slice(2)).toEqual(q.filter((id) => id !== 'R02' && id !== 'R03'));
  });

  it('keeps the usual order without a known role, and "I\'m stuck" still wins over the role', () => {
    expect(fullQueue({ ...exp, roleId: undefined })).toEqual(fullQueue(exp));
    expect(fullQueue({ ...exp, roleId: 'not-a-role' })).toEqual(fullQueue(exp));
    expect(fullQueue({ ...exp, roleId: 'cashier', stuck: ['U03'] }).slice(0, 2)).toEqual(['U03', 'R02']);
  });

  it('lets the role choose the first cards, whatever the place', async () => {
    const { cards, decks } = await import('@/content/generated/decks');
    const { roleCatalog } = await import('@/content/roles');
    const { kitForRole } = await import('@/lib/kits');
    const byId = new Map(cards.map((c) => [c.id, c]));
    for (const role of roleCatalog)
      for (const place of decks) {
        const kit = kitForRole(role.id);
        const first = nextRound({ decks: [place.id], stuck: [], cards: [], rounds: 1, roleId: role.id });
        const unrelated = first.filter((id) => {
          const card = byId.get(id)!;
          const related = kit?.cards.includes(id) || card.deck === 'universal' || role.decks.includes(card.deck) || card.skills.some((x) => role.skills.includes(x));
          return !related;
        });
        expect(unrelated, `${role.id} in ${place.id}`).toEqual([]);
      }
  });
});

describe('changing an answer of another job (R-112)', () => {
  /** On the topics of a new design job, with a finished café job before it. */
  const two = () => {
    const s = sampleAt('S2.4e', 'ux-designer', 2)!;
    return { s, from: { ...s.progress.cursor }, cafe: s.experiences[0]!.id, design: s.experiences[1]!.id };
  };

  it('asks that one question, then comes back to the same place', () => {
    for (const leave of [finish, skip, goBack]) {
      const { s, from, cafe } = two();
      changeAnswer(s, 'S2.4', cafe);
      expect(current(s).key).toBe(`S2.4#${cafe}`);
      expect(back(s)).toEqual(from);
      leave(s);
      expect(s.progress.cursor).toEqual(from);
      expect(s.progress.fix).toBeUndefined();
    }
  });

  it('goes on when a new role has its own questions, and not for the same role', () => {
    const { s, from, cafe } = two();
    changeAnswer(s, 'S2.3', cafe);
    finish(s);
    expect(s.progress.cursor).toEqual(from);
    changeAnswer(s, 'S2.3', cafe);
    s.experiences[0]!.roleId = 'support';
    finish(s);
    const asked: string[] = [];
    while (s.progress.fix && asked.length < 10) {
      asked.push(current(s).key);
      finish(s);
    }
    expect(asked).toEqual(['S2.4b', 'S2.4e', 'S2.4c', 'S2.4d'].map((id) => `${id}#${cafe}`));
    expect(s.progress.cursor).toEqual(from);
  });

  it('comes back to the same job when the question they left is not asked any more', () => {
    const { s, cafe, design } = two();
    changeAnswer(s, 'S2.3', cafe);
    s.experiences[0]!.roleId = 'ux-designer'; // asked with the first design job, so not again
    finish(s);
    while (s.progress.fix) finish(s);
    expect(s.progress.cursor).toEqual({ stepId: 'S2.5', itemId: design });
  });

  it('keeps one way back: from tab to tab, and with a reopened stage', () => {
    const { s, from, cafe, design } = two();
    changeAnswer(s, 'S2.4', cafe);
    changeAnswer(s, 'S2.6', cafe);
    expect(s.progress.fix?.from).toEqual(from);
    changeAnswer(s, from.stepId, design);
    expect([s.progress.cursor, s.progress.fix]).toEqual([from, undefined]);
    changeAnswer(s, 'S2.4', cafe);
    openStage(s, 1);
    expect([s.progress.returnTo, s.progress.fix]).toEqual([from, undefined]);
    returnToCursor(s);
    expect(s.progress.cursor).toEqual(from);
    // Stage 2 itself was reopened from later on: a changed answer comes back to stage 2 first.
    s.progress.returnTo = { stepId: 'S5.1' };
    changeAnswer(s, 'S2.4', cafe);
    finish(s);
    expect([s.progress.cursor, s.progress.returnTo]).toEqual([from, { stepId: 'S5.1' }]);
  });
});
