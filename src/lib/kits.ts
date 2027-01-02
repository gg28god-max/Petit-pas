import { cards } from '@/content/generated/decks';
import { kits } from '@/content/generated/kits';
import { skillGroups, skills, worldGroups } from '@/content/generated/skills';
import type { CanDoGroup, Chip, ChipRow, Kit, PickGroup, Specialty } from '@/content/types';
import { splitPick } from '@/lib/pattern/amount';
import { closestJob, sameJob } from '@/lib/roles/match';
import type { CvState, Experience } from '@/store/schema';

// Role kits (R-76, SDD 9.5): cards, tools, knowledge and situations written for one role.

const byRole = new Map(kits.flatMap((k) => k.roles.map((role) => [role, k] as const)));
const cardById = new Map(cards.map((c) => [c.id, c] as const));

export const kitForRole = (roleId: string | undefined): Kit | undefined => (roleId ? byRole.get(roleId) : undefined);

/** True when a specialty belongs to this role (either as its primary role or an additional shared role like frontend under software-dev). */
const specMatchesRole = (spec: Specialty, roleId: string | undefined): boolean =>
  Boolean(roleId && (spec.role === roleId || spec.alsoRoles?.includes(roleId)));

/** The specialty of this job (R-115): "Android developer" inside "Software developer". */
export const specialtyOf = (exp: Pick<Experience, 'roleId' | 'focus'> | undefined): Specialty | undefined =>
  exp?.focus ? kitForRole(exp.roleId)?.specialties.find((x) => x.id === exp.focus && specMatchesRole(x, exp.roleId)) : undefined;

/** All specialties written for this exact role (used on S2.3b). */
export const roleSpecialties = (exp: Pick<Experience, 'roleId'> | undefined): Specialty[] =>
  exp?.roleId ? (kitForRole(exp.roleId)?.specialties.filter((x) => specMatchesRole(x, exp.roleId)) ?? []) : [];

export type CrossBridge = {
  id: string;
  kitId: string;
  key: 'also_ux' | 'also_dev' | 'also_qa' | 'also_data' | 'also_pm';
  pillar?: string;
  toolGroup: string;
  topicGroup: string;
};

/** Cross-role areas offered as optional T-shape bridges on S2.3b, by kit. */
export const CROSS_BRIDGES: Partial<Record<string, CrossBridge[]>> = {
  dev: [
    { id: 'kit:ux', kitId: 'ux', key: 'also_ux', pillar: 'Design and systems', toolGroup: 'Design and prototypes', topicGroup: 'Design principles' },
    { id: 'kit:qa', kitId: 'qa', key: 'also_qa', toolGroup: 'Test cases and bugs', topicGroup: 'Ways to test' },
    { id: 'kit:data', kitId: 'data', key: 'also_data', toolGroup: 'Charts and dashboards', topicGroup: 'Showing results' },
    { id: 'kit:pm', kitId: 'pm', key: 'also_pm', toolGroup: 'Planning and tracking', topicGroup: 'Planning' },
  ],
  ux: [
    { id: 'kit:dev', kitId: 'dev', key: 'also_dev', pillar: 'Build and connect', toolGroup: 'Frameworks and libraries', topicGroup: 'Web and apps' },
    { id: 'kit:pm', kitId: 'pm', key: 'also_pm', toolGroup: 'Planning and tracking', topicGroup: 'Planning' },
    { id: 'kit:data', kitId: 'data', key: 'also_data', toolGroup: 'Charts and dashboards', topicGroup: 'Showing results' },
  ],
};

/** High-signal tool → topic hints so S2.4b tool choices automatically steer S2.4e topics (especially for all-around roles). */
const TOOL_TO_TOPICS: Record<string, readonly string[]> = {
  // UX research & testing
  'h.maze': ['k.usability-tests', 'k.interviews', 'k.user-flows'],
  'h.usertesting': ['k.usability-tests', 'k.interviews'],
  'h.dovetail': ['k.interviews', 'k.personas', 'k.journey-maps'],
  'h.lookback': ['k.interviews', 'k.usability-tests'],
  'h.optimal-workshop': ['k.card-sorting', 'k.info-architecture'],
  'h.hotjar': ['k.usability-tests', 'k.ab-tests', 'k.journey-maps'],
  'h.ms-clarity': ['k.usability-tests', 'k.ab-tests'],
  'h.google-forms': ['k.surveys'],
  'h.typeform': ['k.surveys'],
  'h.surveymonkey': ['k.surveys'],
  // UX accessibility & systems & visual
  'h.stark': ['k.accessibility', 'k.colour'],
  'h.axe-devtools': ['k.accessibility', 'k.heuristics'],
  'h.wave': ['k.accessibility'],
  'h.lighthouse': ['k.accessibility', 'k.web-performance'],
  'h.nvda': ['k.accessibility'],
  'h.voiceover': ['k.accessibility'],
  'h.storybook': ['k.design-systems', 'k.handoff'],
  'h.zeplin': ['k.handoff', 'k.design-systems'],
  'h.framer': ['k.interaction', 'k.responsive'],
  'h.webflow': ['k.responsive', 'k.layout'],
  'h.photoshop': ['k.visual', 'k.colour'],
  'h.illustrator': ['k.visual', 'k.typography'],
  // Dev mobile & Android
  'h.kotlin': ['k.mobile-guidelines', 'k.oop', 'k.apis'],
  'h.android-studio': ['k.mobile-guidelines', 'k.debugging'],
  'h.jetpack-compose': ['k.mobile-guidelines', 'k.responsive'],
  'h.swift': ['k.mobile-guidelines', 'k.oop'],
  'h.xcode': ['k.mobile-guidelines'],
  'h.swiftui': ['k.mobile-guidelines'],
  'h.react-native': ['k.mobile-guidelines', 'k.apis'],
  'h.flutter': ['k.mobile-guidelines', 'k.oop'],
  'h.dart': ['k.mobile-guidelines', 'k.oop'],
  // Dev front-end
  'h.html-css': ['k.responsive', 'k.accessibility'],
  'h.react': ['k.responsive', 'k.web-performance', 'k.apis'],
  'h.nextjs': ['k.responsive', 'k.web-performance', 'k.seo'],
  'h.vue': ['k.responsive', 'k.web-performance'],
  'h.angular': ['k.responsive', 'k.architecture'],
  'h.svelte': ['k.responsive', 'k.web-performance'],
  'h.tailwind': ['k.responsive', 'k.accessibility'],
  // Dev back-end & APIs
  'h.nodejs': ['k.apis', 'k.http', 'k.architecture'],
  'h.express': ['k.apis', 'k.http'],
  'h.nestjs': ['k.apis', 'k.architecture'],
  'h.django': ['k.apis', 'k.databases', 'k.security'],
  'h.flask': ['k.apis', 'k.http'],
  'h.fastapi': ['k.apis', 'k.http'],
  'h.spring-boot': ['k.apis', 'k.architecture', 'k.oop'],
  'h.dotnet': ['k.apis', 'k.oop', 'k.architecture'],
  'h.postman': ['k.apis', 'k.http', 'k.graphql'],
  // Dev databases
  'h.sql': ['k.databases', 'k.data-modelling'],
  'h.postgresql': ['k.databases', 'k.data-modelling'],
  'h.mysql': ['k.databases', 'k.data-modelling'],
  'h.sqlite': ['k.databases', 'k.mobile-guidelines'],
  'h.mongodb': ['k.databases', 'k.data-modelling'],
  'h.redis': ['k.databases', 'k.web-performance'],
  'h.firebase': ['k.databases', 'k.apis', 'k.mobile-guidelines'],
  'h.supabase': ['k.databases', 'k.apis'],
  // Dev testing & cloud
  'h.jest': ['k.tests', 'k.tdd'],
  'h.vitest': ['k.tests', 'k.tdd'],
  'h.cypress': ['k.tests'],
  'h.playwright': ['k.tests'],
  'h.junit': ['k.tests', 'k.tdd'],
  'h.pytest': ['k.tests', 'k.tdd'],
  'h.docker': ['k.cloud', 'k.cicd', 'k.microservices'],
  'h.kubernetes': ['k.cloud', 'k.microservices', 'k.architecture'],
  'h.aws': ['k.cloud', 'k.architecture'],
  'h.azure': ['k.cloud', 'k.architecture'],
  'h.google-cloud': ['k.cloud', 'k.architecture'],
  'h.github-actions': ['k.cicd', 'k.tests'],
  'h.jenkins': ['k.cicd'],
  'h.terraform': ['k.infra-code', 'k.cloud'],
  'h.ansible': ['k.infra-code'],
  'h.helm': ['k.infra-code', 'k.cloud'],
  'h.prometheus': ['k.monitoring'],
  'h.grafana': ['k.monitoring'],
  'h.datadog': ['k.monitoring'],
  'h.sentry': ['k.monitoring', 'k.debugging'],
  'h.airflow': ['k.etl'],
  'h.spark': ['k.etl', 'k.data-warehouse'],
  'h.dbt': ['k.etl', 'k.data-modelling'],
  'h.kafka': ['k.etl'],
  'h.pytorch': ['k.machine-learning'],
  'h.tensorflow': ['k.machine-learning'],
  'h.scikit-learn': ['k.machine-learning', 'k.statistics'],
  'h.vercel': ['k.cloud', 'k.web-performance'],
  'h.netlify': ['k.cloud'],
};

/** High-signal tool → practical card hints so S2.4b choices help lift matching S2.4c Craft Pillars. */
const TOOL_TO_CARDS: Record<string, readonly string[]> = {
  // UX
  'h.maze': ['UX3', 'UX6'],
  'h.usertesting': ['UX3', 'UX6'],
  'h.dovetail': ['UX6', 'UX3'],
  'h.lookback': ['UX6', 'UX3'],
  'h.optimal-workshop': ['UX7'],
  'h.stark': ['UX9'],
  'h.axe-devtools': ['UX9'],
  'h.wave': ['UX9'],
  'h.voiceover': ['UX9'],
  'h.nvda': ['UX9'],
  'h.storybook': ['UX8', 'UX10'],
  'h.zeplin': ['UX10'],
  'h.framer': ['UX2', 'UX4'],
  // Dev & Android
  'h.kotlin': ['AD1', 'AD2', 'AD4'],
  'h.android-studio': ['AD1', 'AD2', 'AD4'],
  'h.jetpack-compose': ['AD1'],
  'h.sqlite': ['AD3', 'DV7'],
  'h.firebase': ['AD3', 'DV7', 'DV6'],
  'h.postgresql': ['DV7'],
  'h.mysql': ['DV7'],
  'h.sql': ['DV7'],
  'h.mongodb': ['DV7'],
  'h.supabase': ['DV7', 'DV6'],
  'h.postman': ['DV6'],
  'h.nodejs': ['DV6'],
  'h.express': ['DV6'],
  'h.fastapi': ['DV6'],
  'h.spring-boot': ['DV6'],
  'h.jest': ['DV8'],
  'h.vitest': ['DV8'],
  'h.cypress': ['DV8'],
  'h.playwright': ['DV8'],
  'h.junit': ['DV8'],
  'h.pytest': ['DV8'],
  'h.docker': ['DV10', 'DV16'],
  'h.kubernetes': ['DV16', 'DV10'],
  'h.terraform': ['DV16'],
  'h.ansible': ['DV16'],
  'h.helm': ['DV16'],
  'h.prometheus': ['DV12', 'DV16'],
  'h.grafana': ['DV12', 'DV16'],
  'h.datadog': ['DV12', 'DV13'],
  'h.sentry': ['DV12'],
  'h.airflow': ['DV17'],
  'h.spark': ['DV17'],
  'h.dbt': ['DV17'],
  'h.kafka': ['DV17'],
  'h.pytorch': ['DV18'],
  'h.tensorflow': ['DV18'],
  'h.scikit-learn': ['DV18'],
  'h.hugging-face': ['DV18'],
  'h.mlflow': ['DV18'],
  'h.github-actions': ['DV10', 'DV8'],
  'h.aws': ['DV10'],
  'h.vercel': ['DV10'],
  'h.netlify': ['DV10'],
  'h.github': ['DV4', 'DV9'],
  'h.gitlab': ['DV4', 'DV9'],
};

/** Secondary specialties picked on S2.3b (same kit, excluding the primary focus). */
export function alsoSpecialties(exp: Pick<Experience, 'roleId' | 'focus' | 'alsoFocus'> | undefined): Specialty[] {
  const kit = kitForRole(exp?.roleId);
  const also = exp?.alsoFocus ?? [];
  if (!kit || !also.length) return [];
  return also.filter((id) => id !== exp?.focus).flatMap((id) => {
    const found = kit.specialties.find((x) => x.id === id);
    return found ? [found] : [];
  });
}

/** Active cross-role bridges chosen as outside-role hats on S2.3b. */
export function crossBridges(exp: Pick<Experience, 'roleId' | 'alsoFocus'> | undefined): Array<{ bridge: CrossBridge; kit: Kit }> {
  const kit = kitForRole(exp?.roleId);
  const bridges = kit ? (CROSS_BRIDGES[kit.id] ?? []) : [];
  const also = exp?.alsoFocus ?? [];
  const out: Array<{ bridge: CrossBridge; kit: Kit }> = [];
  for (const id of also) {
    const bridge = bridges.find((x) => x.id === id);
    if (!bridge) continue;
    const other = kits.find((k) => k.id === bridge.kitId);
    if (other) out.push({ bridge, kit: other });
  }
  return out;
}

/** Bonus Craft Pillars pulled in when a T-shaped user adds a cross-role area (e.g. a dev who also does UI/UX). */
function crossPillars(exp: Pick<Experience, 'roleId' | 'alsoFocus'> | undefined): CanDoGroup[] {
  return crossBridges(exp).map(({ bridge, kit: other }) => {
    const pillar = bridge.pillar ? other.canDoGroups?.find((g) => g.name.en === bridge.pillar) : other.canDoGroups?.[0];
    return pillar ?? { name: other.name, cards: other.cards.slice(0, 4) };
  });
}

/** Bonus tool or topic groups pulled in from outside-role hats on S2.3b, deduplicated against the main kit. */
export function crossSkillGroups(exp: Pick<Experience, 'roleId' | 'alsoFocus'> | undefined, kind: 'tools' | 'topics', exclude: ReadonlySet<string> = new Set()): PickGroup[] {
  const seen = new Set(exclude);
  const out: PickGroup[] = [];
  for (const { bridge, kit: other } of crossBridges(exp)) {
    const targetName = kind === 'tools' ? bridge.toolGroup : bridge.topicGroup;
    const group = other[kind].find((g) => g.name.en === targetName) ?? other[kind][0];
    if (!group) continue;
    const fresh = group.skills.filter((id) => !seen.has(id));
    fresh.forEach((id) => seen.add(id));
    if (fresh.length) out.push({ name: group.name, skills: fresh });
  }
  return out;
}

/** Tally items by frequency and return IDs ordered strongest-first. */
function rankedByScore(scores: Map<string, number>): string[] {
  return [...scores.entries()]
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);
}

/** Topic IDs boosted by the user's S2.4b tool picks. */
function toolBoostedTopics(toolPicks: readonly string[] | undefined): string[] {
  if (!toolPicks?.length) return [];
  const scores = new Map<string, number>();
  for (const toolId of toolPicks) {
    for (const topicId of TOOL_TO_TOPICS[toolId] ?? []) {
      scores.set(topicId, (scores.get(topicId) ?? 0) + 1);
    }
  }
  return rankedByScore(scores);
}

/** All card IDs offered on S2.4c for this job (the kit's own cards plus any T-shape cross-role cards). */
export function kitCanDoCardIds(exp: Pick<Experience, 'roleId' | 'alsoFocus'> | undefined): string[] {
  const kit = kitForRole(exp?.roleId);
  if (!kit) return [];
  return [...new Set([...kit.cards, ...kit.more, ...crossPillars(exp).flatMap((g) => g.cards)])];
}

/** The choices of a question that fit the task: some results are only for design, others only for software (R-120). One already picked stays. */
export function chipsFor(row: ChipRow, cardId: string, picked: readonly string[] = []): Chip[] {
  const kitId = kits.find((k) => k.cards.includes(cardId) || k.more.includes(cardId))?.id;
  return row.chips.filter((c) => !c.onlyFor || c.onlyFor.includes(cardId) || (kitId && c.onlyFor.includes(kitId)) || picked.some((p) => splitPick(p).id === c.id));
}

const groupCards = (name: string): ReadonlySet<string> => new Set(kits.flatMap((k) => k.canDoGroups?.find((g) => g.name.en === name)?.cards ?? []));
/** Tasks written for one platform or one line of work: only for the tracks that name them. A back-end developer never built "Android screens". */
const ANDROID_CARDS = groupCards('Android apps');
const TRACK_CARDS: ReadonlySet<string> = new Set([...ANDROID_CARDS, ...groupCards('Cloud, data and AI'), 'SA16', 'SA17']);
/** Tracks with no screens to check (R-121). */
const NO_SCREENS = new Set(['devops', 'data-engineer', 'ml-engineer']);

export function outOfTrack(exp: Pick<Experience, 'roleId' | 'focus' | 'alsoFocus'> | undefined, cardId: string): boolean {
  const tracks = [specialtyOf(exp), ...alsoSpecialties(exp)].flatMap((x) => x ?? []);
  if (cardId === 'DV5') return tracks.length > 0 && tracks.every((x) => NO_SCREENS.has(x.id));
  return TRACK_CARDS.has(cardId) && !tracks.some((x) => x.cards?.includes(cardId) || (x.id === 'mobile' && ANDROID_CARDS.has(cardId)));
}

export type CascadeSignals = {
  toolPicks?: readonly string[];
  knowledge?: readonly string[];
};

/** The kit's tools or topics for this job. Primary focus ranks #1, secondary T-shape tracks #2, upstream S2.4b tool signals #3, plus cross-role groups. */
export function kitGroups(
  exp: Pick<Experience, 'roleId' | 'focus' | 'alsoFocus'> | undefined,
  kind: 'tools' | 'topics',
  signals?: CascadeSignals,
): PickGroup[] {
  const groups = kitForRole(exp?.roleId)?.[kind] ?? [];
  const primary = specialtyOf(exp)?.[kind] ?? [];
  const secondary = alsoSpecialties(exp).flatMap((x) => x[kind]).filter((id) => !primary.includes(id));
  const boosted = kind === 'topics' ? toolBoostedTopics(signals?.toolPicks).filter((id) => !primary.includes(id) && !secondary.includes(id)) : [];
  const ordered = [...primary, ...new Set(secondary), ...boosted];
  const sorted = !ordered.length
    ? groups
    : (() => {
        const rank = (id: string) => (ordered.includes(id) ? ordered.indexOf(id) : ordered.length);
        const best = (g: PickGroup) => Math.min(...g.skills.map(rank));
        return groups.map((g) => ({ ...g, skills: [...g.skills].sort((a, b) => rank(a) - rank(b)) })).sort((a, b) => best(a) - best(b));
      })();
  const seen = new Set(sorted.flatMap((g) => g.skills));
  const cross = crossSkillGroups(exp, kind, seen);
  return cross.length ? [...sorted, ...cross] : sorted;
}

/** S2.4c Craft pillars for this job: primary focus #1, secondary track #2, upstream S2.4b/S2.4e signals #3, plus any cross-role pillar. */
export function kitCanDoGroups(
  exp: Pick<Experience, 'roleId' | 'focus' | 'alsoFocus'> | undefined,
  signals?: CascadeSignals,
): CanDoGroup[] {
  const kit = kitForRole(exp?.roleId);
  // With a track picked, tasks of another track are left out. An all-around developer can still open them.
  const all = kit?.canDoGroups ?? [];
  const groups = specialtyOf(exp) ? all.map((g) => ({ ...g, cards: g.cards.filter((id) => !outOfTrack(exp, id)) })).filter((g) => g.cards.length) : all;
  const bonus = crossPillars(exp);
  const primary = specialtyOf(exp)?.cards ?? [];
  const secondary = alsoSpecialties(exp).flatMap((x) => x.cards ?? []).filter((id) => !primary.includes(id));

  // Score cards from S2.4b tools and S2.4e topics so even all-around users get adaptive Craft Pillar ordering.
  const cardScores = new Map<string, number>();
  for (const toolId of signals?.toolPicks ?? []) {
    for (const cardId of TOOL_TO_CARDS[toolId] ?? []) {
      cardScores.set(cardId, (cardScores.get(cardId) ?? 0) + 2);
    }
  }
  if (kit && signals?.knowledge?.length) {
    for (const k of kit.knowledge) {
      if (!signals.knowledge.includes(k.skill)) continue;
      for (const cardId of k.usedIn) {
        // Weight specific cards (UX6-11, DV6-10, AD1-4) slightly higher than broad starter cards so pillars differentiate cleanly.
        const weight = kit.more.includes(cardId) ? 2 : 1;
        cardScores.set(cardId, (cardScores.get(cardId) ?? 0) + weight);
      }
    }
  }
  const boosted = rankedByScore(cardScores).filter((id) => !primary.includes(id) && !secondary.includes(id));
  const ordered = [...primary, ...new Set(secondary), ...boosted];

  const sorted =
    !ordered.length || !groups.length
      ? groups
      : (() => {
          const rank = (id: string) => (ordered.includes(id) ? ordered.indexOf(id) : ordered.length);
          const best = (g: CanDoGroup) => Math.min(...g.cards.map(rank));
          return groups.map((g) => ({ ...g, cards: [...g.cards].sort((a, b) => rank(a) - rank(b)) })).sort((a, b) => best(a) - best(b));
        })();
  return [...sorted, ...bonus];
}

/** S2.4d Personal skills ranked first: dynamically boosted by tapped S2.4c practical cards and S2.3b specialty cards, then kit defaults. */
export function kitStrengths(exp: Pick<Experience, 'roleId' | 'focus' | 'alsoFocus'> | undefined, canDoIds: readonly string[] = []): string[] {
  const kit = kitForRole(exp?.roleId);
  if (!kit) return [];
  const scores = new Map<string, number>();
  const addFromCards = (ids: readonly string[], weight: number) => {
    for (const cardId of ids) {
      const card = cardById.get(cardId);
      if (!card) continue;
      for (const s of card.skills) {
        if (s.startsWith('s.')) scores.set(s, (scores.get(s) ?? 0) + weight);
      }
    }
  };
  const kitAllowed = new Set(kitCanDoCardIds(exp));
  addFromCards(canDoIds.filter((id) => kitAllowed.has(id)), 3);
  addFromCards(specialtyOf(exp)?.cards ?? [], 2);
  addFromCards(alsoSpecialties(exp).flatMap((x) => x.cards ?? []), 1);
  if (!scores.size) return kit.strengths;
  const boosted = rankedByScore(scores);
  return [...new Set([...boosted, ...kit.strengths])];
}

/** The kit used in stage 3: the first experience whose role has one. */
export function kitOf(state: Pick<CvState, 'experiences'>): Kit | undefined {
  for (const exp of state.experiences) {
    const kit = kitForRole(exp.roleId);
    if (kit) return kit;
  }
  return undefined;
}

type Jobs = Pick<CvState, 'experiences'>;

/** "Your skills" (R-77, S2.4b to S2.4d) comes before the cards, when the role is known by then and has a kit. */
const asksSkills = (state: Jobs, index: number): boolean => {
  const exp = state.experiences[index];
  return Boolean(exp && !exp.nameLater && kitForRole(exp.roleId));
};

/** S2.3b: ask about Generalist / Specialist / T-shape focus right after S2.3 when the role has specialties. */
export const asksRoleFocus = (state: Jobs, index: number): boolean => {
  const exp = state.experiences[index];
  return Boolean(exp && !exp.nameLater && roleSpecialties(exp).length > 0);
};
const earlier = (state: Jobs, index: number) => state.experiences.slice(0, index).filter((_, i) => asksSkills(state, i));

/** What they know and can do: once for each kit, so two similar jobs never ask twice. */
export const asksKitSkills = (state: Jobs, index: number): boolean =>
  asksSkills(state, index) && !earlier(state, index).some((e) => kitForRole(e.roleId) === kitForRole(state.experiences[index]?.roleId));

/** What people count on them for: about the person, so once. */
export const asksStrengths = (state: Jobs, index: number): boolean => asksSkills(state, index) && earlier(state, index).length === 0;

/** Answered before the cards, so stage 3 doesn't ask again. Skipped is not answered. */
export const stepAnswered = (state: Pick<CvState, 'experiences' | 'progress'>, stepId: string): boolean =>
  state.experiences.some((e, i) => asksKitSkills(state, i) && state.progress.completed.includes(`${stepId}#${e.id}`));
export const toolsAnswered = (state: Pick<CvState, 'experiences' | 'progress'>): boolean => stepAnswered(state, 'S2.4b');
/** Topics used to be picked on the tools screen: a CV saved then has them, but no S2.4e. */
export const topicsAnswered = (state: Pick<CvState, 'experiences' | 'progress' | 'knowledge'>): boolean =>
  stepAnswered(state, 'S2.4e') || (stepAnswered(state, 'S2.4b') && state.knowledge.length > 0);

type Picks = Jobs & Pick<CvState, 'toolPicks' | 'knowledge' | 'progress'>;

/** Picks from another job. On the first job asked, what its other jobs list; on a later one, everything this kit doesn't list. */
export function picksElsewhere(state: Picks, index: number, kind: 'tools' | 'topics'): string[] {
  const here = kitForRole(state.experiences[index]?.roleId);
  if (!asksStrengths(state, index)) return [...state.toolPicks, ...state.knowledge];
  const others = state.experiences.filter((e, i) => i !== index && kitForRole(e.roleId) !== here);
  // A job without a kit has its tools picked at S3.4 only: before that, a till or a pan can only come from this screen's search box.
  const asked = others.filter((e) => kitForRole(e.roleId) || state.progress.completed.includes('S3.4'));
  return asked.length ? (kind === 'tools' ? toolGroups : topicGroups)({ experiences: asked }).flatMap((g) => g.skills) : [];
}

/** The tools or topics picked for this job, in the order of its screen: found or typed ones first, then the groups. */
export function picksHere(state: Picks, index: number, kind: 'tools' | 'topics'): string[] {
  if (!asksKitSkills(state, index)) return [];
  const picks = kind === 'tools' ? state.toolPicks : state.knowledge;
  const listed = kitGroups(state.experiences[index], kind).flatMap((g) => g.skills);
  const other = picksElsewhere(state, index, kind);
  return [...picks.filter((id) => !listed.includes(id) && !other.includes(id)), ...listed.filter((id) => picks.includes(id))];
}

/** Groups with no skill shown twice, and none left empty. Two groups with the same name become one. */
function mergeGroups(groups: PickGroup[]): PickGroup[] {
  const seen = new Set<string>();
  const out: PickGroup[] = [];
  for (const g of groups) {
    const fresh = g.skills.filter((id) => !seen.has(id));
    fresh.forEach((id) => seen.add(id));
    const same = out.find((o) => o.name.en === g.name.en);
    if (same) same.skills.push(...fresh);
    else if (fresh.length) out.push({ name: g.name, skills: fresh });
  }
  return out;
}

/** S3.4: only the tools that go with this person's jobs. A role's kit, or the groups of the place when it has none. */
export function toolGroups(state: Jobs): PickGroup[] {
  const jobs = state.experiences.length ? state.experiences : [undefined];
  const ofWorld = (deck: string): PickGroup[] =>
    (worldGroups[deck] ?? worldGroups.universal ?? []).map((id) => ({
      name: skillGroups.find((g) => g.id === id)!.name,
      skills: skills.filter((s) => s.group === id).map((s) => s.id),
    }));
  return mergeGroups(jobs.flatMap((e) => (kitForRole(e?.roleId) ? kitGroups(e, 'tools') : (e?.decks.length ? e.decks : ['universal']).flatMap(ofWorld))));
}

/** The job is the role itself, or a longer title for it ("Senior software developer"): then the role's numbers are true for it. */
const isRole = (e: Experience): boolean => {
  const typed = e.customTitle?.en?.trim() || e.customTitle?.fr?.trim();
  return !specialtyOf(e) && (!typed || sameJob(closestJob(typed), { roleId: e.roleId! }));
};

/** The tools job ads ask for most, for these roles (R-101). Empty when we have no numbers: a specialty or another title has none of its own, and its role's would mislead. */
export const toolsInAds = (state: Jobs): string[] => [...new Set(state.experiences.flatMap((e) => (isRole(e) ? (kitForRole(e.roleId)?.inAds[e.roleId!] ?? []) : [])))];

/** Every topic group of this person's roles. */
export const topicGroups = (state: Jobs): PickGroup[] => mergeGroups(state.experiences.flatMap((e) => kitGroups(e, 'topics')));

/** True when the person said yes to a task that uses this knowledge. */
export function knowledgeBacked(state: Pick<CvState, 'experiences'>, skillId: string): boolean {
  const usedIn = kits.flatMap((k) => k.knowledge.filter((x) => x.skill === skillId).flatMap((x) => x.usedIn));
  return state.experiences.some((e) => e.cards.some((c) => c.sort !== 'not' && usedIn.includes(c.cardId)));
}

/** The knowledge to ask about: only what can count, so nobody taps something that is then ignored. */
export const knowledgeOptions = (state: Pick<CvState, 'experiences'>): string[] =>
  (kitOf(state)?.knowledge ?? []).map((x) => x.skill).filter((id) => knowledgeBacked(state, id));
