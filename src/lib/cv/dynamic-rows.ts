import { rows as baseRows } from '@/content/generated/decks';
import { kits } from '@/content/generated/kits';
import { skills as allSkills } from '@/content/generated/skills';
import type { Chip, ChipRow, Fr, Skill } from '@/content/types';
import type { CvState } from '@/store/schema';

// Dynamic S2.6 Level Up tool rows: reorders existing chips by S2.4b toolPicks and injects
// compatible picked languages/tools (e.g., TypeScript, React, Kotlin, Framer, MySQL) directly
// into S2.6 so users never see only HTML/CSS/JS/Python after telling us their real stack.

const MAX_DYNAMIC_CHIPS = 6;

const skillById = new Map<string, Skill>(allSkills.map((s) => [s.id, s] as const));
const skillByDynId = new Map<string, Skill>(allSkills.map((s) => [`dyn${s.id.slice(2).replace(/-/g, '')}`, s] as const));

const devKit = kits.find((k) => k.id === 'dev');
const uxKit = kits.find((k) => k.id === 'ux');

const groupSkills = (kit: (typeof kits)[number] | undefined, nameEn: string): string[] =>
  kit?.tools.find((g) => g.name.en === nameEn)?.skills ?? [];

const DEV_LANGUAGES = new Set(groupSkills(devKit, 'Programming languages'));
const DEV_CODE_TOOLS = new Set([
  ...DEV_LANGUAGES,
  ...groupSkills(devKit, 'Frameworks and libraries'),
  ...groupSkills(devKit, 'Mobile apps and games'),
]);
const DEV_DATABASES = new Set(groupSkills(devKit, 'Databases'));
const UX_DESIGN_TOOLS = new Set([
  ...groupSkills(uxKit, 'Design and prototypes'),
  'h.figjam',
  'h.storybook',
  'h.mural',
]);

type DynamicSpec = {
  allowed: ReadonlySet<string>;
  build: (skill: Skill) => Chip;
};

const frWith = (prefix: string, name: Fr): Fr =>
  typeof name === 'string' ? `${prefix} ${name}` : { CA: `${prefix} ${name.CA}`, FR: `${prefix} ${name.FR}` };

export const dynChipId = (skillId: string): string => `dyn${skillId.slice(2).replace(/-/g, '')}`;

const codeChip = (skill: Skill): Chip => ({
  id: dynChipId(skill.id),
  en: `with ${skill.name.en}`,
  fr: frWith(DEV_LANGUAGES.has(skill.id) ? 'en' : 'avec', skill.name.fr),
  label: skill.name,
  skills: [skill.id],
});

const designChip = (skill: Skill): Chip => ({
  id: dynChipId(skill.id),
  en: `in ${skill.name.en}`,
  fr: frWith('dans', skill.name.fr),
  label: skill.name,
  skills: [skill.id],
});

const dbChip = (skill: Skill): Chip => ({
  id: dynChipId(skill.id),
  en: `with ${skill.name.en}`,
  fr: frWith('avec', skill.name.fr),
  label: skill.name,
  skills: [skill.id],
});

const DYNAMIC_ROWS: Record<string, DynamicSpec> = {
  'tool.code': { allowed: DEV_CODE_TOOLS, build: codeChip },
  'UX1.how': { allowed: UX_DESIGN_TOOLS, build: designChip },
  'UX2.how': { allowed: UX_DESIGN_TOOLS, build: designChip },
  'DV7.tool': { allowed: DEV_DATABASES, build: dbChip },
};

/** Rows whose existing static chips are reordered when matching skills were tapped on S2.4b. */
const SORTABLE_TOOL_ROWS = new Set(['tool.code', 'UX1.how', 'UX2.how', 'DV4.tool', 'DV6.how', 'DV7.tool', 'DV10.how', 'AD1.how', 'AD3.how', 'AD4.where']);

/**
 * Returns the enriched row map for rendering CV lines or S2.6 Level Up choices.
 * - Any saved dynamic chip ID always resolves (even if the user later unchecked the tool on S2.4b).
 * - Compatible tools picked on S2.4b float to the front and inject as clean bilingual chips (capped at 6 per row).
 */
export function rowsForState(
  state?: Pick<CvState, 'toolPicks' | 'experiences'>,
  activePicks?: Record<string, readonly string[]>,
): Record<string, ChipRow> {
  const toolPicks = state?.toolPicks ?? [];
  const savedByRow = new Map<string, Set<string>>();
  const record = (picks?: Record<string, readonly string[]>) => {
    if (!picks) return;
    for (const [rowId, ids] of Object.entries(picks)) {
      let set = savedByRow.get(rowId);
      if (!set) {
        set = new Set();
        savedByRow.set(rowId, set);
      }
      for (const id of ids) set.add(id);
    }
  };
  for (const exp of state?.experiences ?? []) {
    for (const c of exp.cards) record(c.picks);
  }
  record(activePicks);

  if (!toolPicks.length && ![...savedByRow.values()].some((s) => [...s].some((id) => id.startsWith('dyn')))) {
    return baseRows;
  }

  const pickedSet = new Set(toolPicks);
  const out: Record<string, ChipRow> = { ...baseRows };

  for (const rowId of SORTABLE_TOOL_ROWS) {
    const base = baseRows[rowId];
    if (!base) continue;
    const spec = DYNAMIC_ROWS[rowId];
    const savedIds = savedByRow.get(rowId) ?? new Set<string>();
    const coveredSkills = new Set(base.chips.flatMap((c) => c.skills ?? []));

    // 1. Existing static chips matched by S2.4b toolPicks or already chosen on this card
    const matchedStatic = base.chips.filter((c) => savedIds.has(c.id) || (c.skills ?? []).some((s) => pickedSet.has(s)));
    const otherStatic = base.chips.filter((c) => !matchedStatic.includes(c));

    // 2. Dynamic chips injected from S2.4b toolPicks (not already covered by a static chip)
    const injected: Chip[] = [];
    const injectedIds = new Set<string>();
    if (spec) {
      // Saved dynamic chips always resolve first so a CV bullet never loses a chosen chip.
      for (const id of savedIds) {
        if (!id.startsWith('dyn') || injectedIds.has(id)) continue;
        const skill = skillByDynId.get(id);
        if (skill) {
          injected.push(spec.build(skill));
          injectedIds.add(id);
        }
      }
      // Compatible tools picked on S2.4b
      for (const skillId of toolPicks) {
        if (!spec.allowed.has(skillId) || coveredSkills.has(skillId)) continue;
        const id = dynChipId(skillId);
        if (injectedIds.has(id)) continue;
        const skill = skillById.get(skillId);
        if (skill) {
          injected.push(spec.build(skill));
          injectedIds.add(id);
        }
      }
    }

    // Keep S2.6 calm (up to 6 visible chips), while guaranteeing every saved chip is always present.
    const priority = [...matchedStatic, ...injected];
    const combined = [...priority, ...otherStatic];
    const limit = Math.max(MAX_DYNAMIC_CHIPS, savedIds.size, matchedStatic.length);
    const trimmed = combined.slice(0, limit);
    // Ensure any saved chip outside the cap is still included for faithful CV rendering.
    for (const c of combined) {
      if (savedIds.has(c.id) && !trimmed.some((x) => x.id === c.id)) trimmed.push(c);
    }

    out[rowId] = { ...base, chips: trimmed };
  }

  return out;
}
