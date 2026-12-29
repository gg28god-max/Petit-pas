import type { Lang, Market } from '@/content/types';
import { cardFor } from '@/lib/cards';
import { visibleCards, type Entry } from '@/lib/journey/engine';
import { choiceOf, type Choice } from '@/lib/journey/kinds';
import { nextRound } from '@/lib/journey/rounds';
import { decksOf, isWorld, pickedWorlds, type WorldId } from '@/lib/journey/worlds';
import type { StepKind } from '@/lib/journey/steps';
import type { CvState } from '@/store/schema';
import type { Draft } from '@/store/ui-store';
import { formatRange } from '@/lib/dates';
import { experienceEntry } from './view';

// The live panel (R-110): the job being built, beside its questions. What was picked is the tab of the paper, the words
// already on the CV are on the paper, and one spot is lit: where the next answer goes.

/** The lit spot. */
export type Spot = 'pick' | 'title' | 'where' | 'task' | 'line' | 'skills' | null;

export type JobPanel = {
  paid: boolean;
  /** The tab: the types of work, or the kind of experience until one is picked. */
  tab: { worlds: WorldId[] } | { choice: Choice } | null;
  title: string;
  place: string;
  dates: string;
  lines: Array<{ key: string; cardId: string; text: string }>;
  spot: Spot;
  /** The place and dates come after the job title. */
  thenWhere: boolean;
  /** The task whose details are asked now (S2.6). */
  lineHere?: string;
  /** Tasks this job will be asked about first, as card IDs. */
  leads: string[];
  /** Lines the CV still has room for after the lit one. */
  room: number;
};

/** The questions about one job. */
export const JOB_STEPS: ReadonlySet<StepKind> = new Set(['kind', 'world', 'role', 'placeDates', 'pickTools', 'pickTopics', 'bestTools', 'bestTopics', 'pickCan', 'pickStrong', 'sort', 'roleAfter', 'levelUp', 'flip', 'another']);

const LINES = 4;
const LEADS = 3;

const SPOTS: Partial<Record<StepKind, Spot>> = {
  kind: 'pick',
  world: 'title',
  role: 'title',
  roleAfter: 'title',
  placeDates: 'where',
  pickTools: 'skills',
  pickTopics: 'skills',
  bestTools: 'skills',
  bestTopics: 'skills',
  pickStrong: 'skills',
  flip: 'skills',
  sort: 'task',
  levelUp: 'line',
};

/** While the job title, the place and the "I can…" sentences are asked, the panel says which tasks they lead to. */
const LEADING = new Set<StepKind>(['world', 'role', 'placeDates', 'pickCan']);
const BEFORE_WHERE = new Set<StepKind>(['kind', 'world', 'role']);

export function jobPanel(state: CvState, entry: Entry, lang: Lang, market: Market, draft?: Draft | null): JobPanel {
  const kind = entry.def.kind;
  const exp = state.experiences.find((e) => e.id === entry.itemId);
  const worlds = draft?.worlds?.filter(isWorld) ?? pickedWorlds(exp);
  const choice = choiceOf(exp);
  const view = exp && experienceEntry(exp, lang, market);
  const lines = exp && view ? visibleCards(exp).flatMap((a) => view.bullets.filter((b) => b.key === `${exp.id}:${a.cardId}`).map((b) => ({ key: b.key, cardId: a.cardId, text: b.text }))) : [];
  const title = view?.title ?? '';
  const place = exp?.place.trim() ?? '';
  const dates = exp ? formatRange(exp.start, exp.end, exp.current, lang, market) : '';

  let spot = SPOTS[kind] ?? null;
  if ((spot === 'title' && title) || (spot === 'where' && (place || dates)) || (spot === 'task' && lines.length >= LINES)) spot = null;
  // Nothing leads anywhere until a type of work or a role is known.
  const known = worlds.length > 0 || Boolean(exp?.roleId) || Boolean(exp?.decks.length);
  const leads =
    exp && known && lines.length === 0 && LEADING.has(kind)
      ? nextRound({ ...exp, ...(draft?.worlds ? { worlds, decks: decksOf(worlds) } : {}), stuck: [], cards: [], rounds: 1, canDo: draft?.canDo ?? state.canDo }).slice(0, LEADS)
      : [];

  return {
    paid: !exp?.kind || exp.kind === 'paid',
    tab: worlds.length ? { worlds } : choice ? { choice } : null,
    title,
    place,
    dates,
    lines,
    spot,
    thenWhere: BEFORE_WHERE.has(kind) && !place && !dates,
    lineHere: kind === 'levelUp' ? draft?.card : undefined,
    leads: leads.filter((id) => cardFor(exp, id)),
    room: Math.max(0, LINES - lines.length - 1),
  };
}
