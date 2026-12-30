import { canDo as sentences } from '@/content/generated/kits';
import type { Lang, Market, T } from '@/content/types';
import { cardFor } from '@/lib/cards';
import { timeline, visibleCards, type Entry } from '@/lib/journey/engine';
import { choiceOf, type Choice } from '@/lib/journey/kinds';
import { nextRound } from '@/lib/journey/rounds';
import { decksOf, isWorld, pickedWorlds, type WorldId } from '@/lib/journey/worlds';
import { ALL_STEPS, type StepKind } from '@/lib/journey/steps';
import type { CvState } from '@/store/schema';
import type { Draft } from '@/store/ui-store';
import { asksStrengths, kitForRole, picksHere } from '@/lib/kits';
import { foundSkills, skillOf } from '@/lib/skills/infer';
import type { SkillType } from '@/lib/skills/types';
import { formatRange } from '@/lib/dates';
import { experienceEntry } from './view';

// The live panel (R-110): the job being built, beside its questions. What was picked is the tab of the paper, the words
// already on the CV are on the paper, and one spot is lit: where the next answer goes.

/** The lit spot. */
export type Spot = 'pick' | 'title' | 'where' | 'task' | 'line' | 'skills' | null;

/** One list of picks: what the person said they used, know or can do, under a name that says which. */
export type PickList = {
  id: 'tools' | 'topics' | 'can' | 'strong' | 'cv';
  heading: 'panel_tools' | 'panel_topics' | 'panel_can' | 'panel_strong' | 'panel_best_tools' | 'panel_best_topics' | 'panel_cv';
  /** The type of skill (R-89), for its small drawing. The skills for the CV can be of any type. */
  type?: SkillType;
  /** Names in the app's language, or texts to say in it. */
  names: Array<string | T>;
  /** Asked about on this screen. */
  here: boolean;
};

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
  /** Every pick made for this job, from the first question about skills to the end of the job. */
  picks: PickList[];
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
  pickCan: 'skills',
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

const LIST_HERE: Partial<Record<StepKind, PickList['id']>> = {
  pickTools: 'tools',
  bestTools: 'tools',
  pickTopics: 'topics',
  bestTopics: 'topics',
  pickCan: 'can',
  pickStrong: 'strong',
  flip: 'cv',
};

/** What was picked stays in the panel, each list under its own name. The list asked about now is there even when it is empty. */
function pickLists(state: CvState, entry: Entry, draft?: Draft | null): PickList[] {
  const kind = entry.def.kind;
  const index = state.experiences.findIndex((e) => e.id === entry.itemId);
  const exp = state.experiences[index];
  /** A skill has a name; an "I can…" pick is a card, and shows as its sentence. */
  const nameOf = (id: string) => skillOf(state, id)?.name ?? sentences.find((c) => c.card === id)?.text;
  const kitCards = [...(kitForRole(exp?.roleId)?.cards ?? []), ...(kitForRole(exp?.roleId)?.more ?? [])];
  const added = new Set(state.skills.filter((s) => s.status === 'added').map((s) => s.skillId));
  const lists: Array<Pick<PickList, 'id' | 'heading' | 'type'> & { ids: string[] }> = [
    { id: 'cv', heading: 'panel_cv', ids: kind === 'flip' && exp ? foundSkills(state, exp.id).filter((id) => added.has(id)) : [] },
    { id: 'tools', heading: kind === 'bestTools' ? 'panel_best_tools' : 'panel_tools', type: 'practical', ids: picksHere(state, index, 'tools') },
    { id: 'topics', heading: kind === 'bestTopics' ? 'panel_best_topics' : 'panel_topics', type: 'knowledge', ids: picksHere(state, index, 'topics') },
    { id: 'can', heading: 'panel_can', type: 'practical', ids: kitCards.filter((id) => state.canDo.includes(id)) },
    { id: 'strong', heading: 'panel_strong', type: 'personal', ids: asksStrengths(state, index) ? state.countOn : [] },
  ];
  return lists
    .map(({ ids, ...list }) => {
      const here = LIST_HERE[kind] === list.id;
      const names: Array<string | T> = here && draft?.skills ? draft.skills : [...new Set(ids)].flatMap((id) => nameOf(id) ?? []);
      return { ...list, here, names: [...new Set(names)] };
    })
    .filter((l) => l.here || l.names.length > 0);
}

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
    picks: pickLists(state, entry, draft),
    room: Math.max(0, LINES - lines.length - 1),
  };
}

/** One tab for each experience (R-112), named by its job title. Until there is one, by what was picked. */
export type JobTab = { id: string; tab: JobPanel['tab']; title: string; place: string };

export const jobTabs = (state: CvState, lang: Lang, market: Market): JobTab[] =>
  state.experiences.map((exp) => {
    const { tab, title, place } = jobCard(state, exp.id, lang, market);
    return { id: exp.id, tab, title, place };
  });

/** A job looked at from its tab, while the question on screen is about another one: no lit spot, nothing to come. */
export function jobCard(state: CvState, itemId: string, lang: Lang, market: Market): JobPanel {
  const def = ALL_STEPS.find((d) => d.kind === 'another')!;
  return jobPanel(state, { def, itemId, key: '' }, lang, market);
}

/** The question behind each part of a job, so one answer can be changed from its tab. Only questions this job has. */
export type JobEdits = Partial<Record<'title' | 'where' | 'lines' | 'more' | Exclude<PickList['id'], 'cv'>, string>>;

export function jobEdits(state: CvState, itemId: string): JobEdits {
  const exp = state.experiences.find((e) => e.id === itemId);
  const has = new Set(timeline(state).filter((e) => e.itemId === itemId).map((e) => e.def.id));
  const step = (id: string) => (has.has(id) ? id : undefined);
  // Nothing answered yet: start with its first question, and the others follow.
  if (!choiceOf(exp)) return { title: step('S2.1') };
  return {
    title: exp?.nameLater ? (step('S2.5b') ?? step('S2.3')) : step('S2.3'),
    where: step('S2.4'),
    lines: step('S2.6'),
    more: step('S2.5'),
    tools: step('S2.4b'),
    topics: step('S2.4e'),
    can: step('S2.4c'),
    strong: step('S2.4d'),
  };
}
