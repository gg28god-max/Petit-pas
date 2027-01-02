import type { Lang, Market } from '@/content/types';
import { cardFor } from '@/lib/cards';
import { timeline, visibleCards, type Entry } from '@/lib/journey/engine';
import { choiceOf, type Choice } from '@/lib/journey/kinds';
import { nextRound } from '@/lib/journey/rounds';
import { decksOf, isWorld, pickedWorlds, type WorldId } from '@/lib/journey/worlds';
import { ALL_STEPS, type StepKind } from '@/lib/journey/steps';
import type { CvState } from '@/store/schema';
import type { Draft } from '@/store/ui-store';
import { asksStrengths, kitCanDoCardIds, picksHere } from '@/lib/kits';
import { bestMax, bestOf, chooseStep, picksOf, tooMany } from '@/lib/skills/best';
import type { SkillType } from '@/lib/skills/types';
import { formatRange } from '@/lib/dates';
import { rowsForState } from './dynamic-rows';
import { cardLine } from './line';
import { experienceEntry, skillNames, skillsHeading } from './view';

// The live panel (R-110): the job being built, beside its questions. What was picked is the tab of the paper, the words
// already on the CV are on the paper, and one spot is lit: where the next answer goes.

/** The lit spot. */
export type Spot = 'pick' | 'title' | 'where' | 'task' | 'line' | 'skills' | null;

/** One of the CV's skill lines, as it will print, with what is picked so far (R-113). */
export type SkillLine = {
  id: 'tools' | 'topics' | 'strong';
  /** The type of skill (R-89): its name in the app. */
  type: SkillType;
  /** In the language of the CV. */
  label: string;
  names: Array<{ id: string; text: string }>;
  /** Asked about on this screen. */
  here: boolean;
  /** How many of the picks are in the line, how many the CV has room for, and how many were picked. */
  shown: number;
  max: number;
  picked: number;
  /** More picks than room. The line shows a mix, or the ones chosen. */
  over: 'mix' | 'kept' | null;
  /** The question that chooses the best ones, while its picks are being made. */
  choose?: string;
};

export type JobPanel = {
  paid: boolean;
  /** The tab: the types of work, or the kind of experience until one is picked. */
  tab: { worlds: WorldId[]; volunteer?: boolean } | { choice: Choice } | null;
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
  /** The CV's Skills section, from the first question about skills to the end of the job. */
  skills: { heading: string; lines: SkillLine[]; all: boolean; /** They choose what goes on the CV later, not here. */ later: boolean } | null;
  /** What the "I can…" picks can become: CV lines, once the person says they really did them. */
  may: { lines: Array<{ id: string; text: string }>; more: number; here: boolean } | null;
  /** The picks of this screen, to tell which one is new. Null while the screen opens. */
  picked: string[] | null;
  /** Stage 3 is about the person, not about one job: only the Skills section. */
  skillsOnly: boolean;
  /** Lines the CV still has room for after the lit one. */
  room: number;
};

/** The questions about one job. */
export const JOB_STEPS: ReadonlySet<StepKind> = new Set(['kind', 'world', 'role', 'roleFocus', 'links', 'placeDates', 'pickTools', 'pickTopics', 'bestTools', 'bestTopics', 'pickCan', 'pickStrong', 'sort', 'roleAfter', 'levelUp', 'flip', 'another']);

const LINES = 4;
const LEADS = 3;

const SPOTS: Partial<Record<StepKind, Spot>> = {
  kind: 'pick',
  world: 'title',
  role: 'title',
  roleFocus: 'title',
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

/** While the job title and the place are asked, the panel says which tasks they lead to. */
const LEADING = new Set<StepKind>(['world', 'role', 'roleFocus', 'links', 'placeDates']);
const BEFORE_WHERE = new Set<StepKind>(['kind', 'world', 'role', 'roleFocus', 'links']);

const LINE_HERE: Partial<Record<StepKind, SkillLine['id']>> = {
  pickTools: 'tools',
  bestTools: 'tools',
  pickTopics: 'topics',
  bestTopics: 'topics',
  pickStrong: 'strong',
};
const STRONG = 3;
const LINE_KIND = { tools: 'hard', topics: 'knowledge', strong: 'soft' } as const;
const LINE_TYPE = { tools: 'practical', topics: 'knowledge', strong: 'personal' } as const;

/** The state as it will be once what is on the screen is saved. */
function withDraft(state: CvState, kind: StepKind, draft?: Draft | null): CvState {
  const ids = draft?.skills;
  if (!ids) return state;
  if (kind === 'pickStrong') return { ...state, countOn: ids };
  if (LINE_HERE[kind] && !kind.startsWith('best')) return { ...state, toolPicks: ids.filter((id) => !id.startsWith('k.')), knowledge: ids.filter((id) => id.startsWith('k.')), ownTools: draft.own ?? state.ownTools };
  return state;
}

/**
 * The Skills section as the CV will print it: the picks, and what is on the CV already. It is the same section for every
 * job, so the places left are counted for the whole CV. Nothing here is saved: the person still says yes in stage 3.
 */
function skillsPart(state: CvState, entry: Entry, lang: Lang, market: Market, draft?: Draft | null): JobPanel['skills'] {
  const { kind, stage } = entry.def;
  const index = state.experiences.findIndex((e) => e.id === entry.itemId);
  const s = withDraft(state, kind, draft);
  const mine = picksHere(s, index, 'tools').length + picksHere(s, index, 'topics').length + (asksStrengths(s, index) ? s.countOn.length : 0);
  if (stage !== 3 && !LINE_HERE[kind] && kind !== 'flip' && !mine) return null;

  const added = [...s.skills].sort((a, b) => a.order - b.order).filter((x) => x.status === 'added').map((x) => x.skillId);
  const declined = new Set(s.skills.filter((x) => x.status !== 'added').map((x) => x.skillId));
  const line = (id: SkillLine['id']) => {
    const here = LINE_HERE[kind] === id;
    if (id === 'strong') return { id, here, picks: s.countOn, shown: s.countOn, max: STRONG, over: null };
    const picks = picksOf(s, id);
    const choosing = here && kind.startsWith('best');
    const over = !choosing && tooMany(s, id) ? (picks.some((x) => s.best.includes(x)) ? ('kept' as const) : ('mix' as const)) : null;
    const choose = over && here && stage === 2 && !s.progress.fix ? chooseStep(id) : undefined;
    return { id, here, picks, shown: choosing ? (draft?.skills ?? []) : bestOf(s, id), max: bestMax(s, id), over, choose };
  };
  const lines = (['tools', 'topics', 'strong'] as const).map(line).map(({ picks, shown, ...rest }) => {
    const prefix = rest.id === 'tools' ? 'h.' : rest.id === 'topics' ? 'k.' : 's.';
    const ids = [...shown.filter((id) => !declined.has(id) || rest.here), ...added.filter((id) => id.startsWith(prefix) && !picks.includes(id))];
    const { label, names } = skillNames(s, ids, lang, market).find((x) => x.kind === LINE_KIND[rest.id])!;
    return { ...rest, type: LINE_TYPE[rest.id], label, names, shown: shown.length, picked: picks.length };
  });
  return { heading: skillsHeading(lang, market), lines: lines.filter((l) => l.here || l.names.length > 0), all: kind === 'flip', later: stage !== 3 && kind !== 'flip' && !kind.startsWith('best') };
}

const MAY = 3;

/** "I can sketch a screen" → "Sketched screen layouts before development": where those picks lead, before the cards ask about them. */
function mayPart(state: CvState, entry: Entry, lang: Lang, market: Market, draft?: Draft | null): JobPanel['may'] {
  const { kind } = entry.def;
  const here = kind === 'pickCan';
  const exp = state.experiences.find((e) => e.id === entry.itemId);
  if (!exp || !(here || kind === 'pickStrong')) return null;
  const cards = new Set(kitCanDoCardIds(exp));
  const lines = (draft?.canDo ?? state.canDo)
    .filter((id) => cards.has(id) && !exp.cards.some((c) => c.cardId === id))
    .flatMap((id) => {
      const card = cardFor(exp, id);
      return card ? [{ id, text: cardLine(card, { lang, market, picks: {}, present: exp.current }) }] : [];
    });
  if (!here && !lines.length) return null;
  const show = here ? lines.length : MAY;
  return { lines: lines.slice(0, show), more: Math.max(0, lines.length - show), here };
}

export function jobPanel(state: CvState, entry: Entry, lang: Lang, market: Market, draft?: Draft | null): JobPanel {
  const kind = entry.def.kind;
  const saved = state.experiences.find((e) => e.id === entry.itemId);
  // The title being typed is on the paper at once, and the closest job shows the tasks it leads to (R-114).
  const exp = saved && draft?.role ? { ...saved, roleId: undefined, focus: undefined, customTitle: undefined, ...draft.role } : saved;
  const worlds = draft?.worlds?.filter(isWorld) ?? pickedWorlds(exp);
  const choice = choiceOf(exp);
  const view = exp && experienceEntry(exp, lang, market, false, rowsForState(state));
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
      ? nextRound({ ...exp, ...(draft?.worlds ? { worlds, decks: decksOf(worlds) } : {}), stuck: [], cards: [], rounds: 1, canDo: draft?.canDo ?? state.canDo, canDoDepth: state.canDoDepth }).slice(0, LEADS)
      : [];

  return {
    paid: !exp?.kind || exp.kind === 'paid',
    tab: worlds.length ? { worlds, ...(exp?.kind === 'volunteer' ? { volunteer: true } : {}) } : choice ? { choice } : null,
    title,
    place,
    dates,
    lines,
    spot,
    thenWhere: BEFORE_WHERE.has(kind) && !place && !dates,
    lineHere: kind === 'levelUp' ? draft?.card : undefined,
    leads: leads.filter((id) => cardFor(exp, id)),
    skills: skillsPart(state, entry, lang, market, draft),
    may: mayPart(state, entry, lang, market, draft),
    picked: kind === 'flip' ? state.skills.filter((x) => x.status === 'added').map((x) => x.skillId) : (draft?.canDo ?? draft?.skills ?? null),
    skillsOnly: entry.def.stage === 3,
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
export type JobEdits = Partial<Record<'title' | 'where' | 'lines' | 'more' | SkillLine['id'], string>>;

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
    strong: step('S2.4d'),
  };
}
