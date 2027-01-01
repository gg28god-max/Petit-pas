'use client';

import { ChevronDown } from 'lucide-react';
import { useReducedMotionConfig } from 'motion/react';
import { useId, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ClayIcon } from '@/components/icons/clay-icon';
import { GROUP_ICONS } from '@/components/icons/group-icons';
import { SENTENCE_ICONS } from '@/components/icons/sentence-icons';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { canDo } from '@/content/generated/kits';
import { skills as allSkills } from '@/content/generated/skills';
import type { T } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { hasAdaptiveTopGroup, kitCanDoCardIds, kitCanDoGroups, kitForRole, kitGroups, kitStrengths, knowledgeOptions, picksElsewhere, toolGroups, toolsInAds } from '@/lib/kits';
import { skillById } from '@/lib/skills/infer';
import { useSound } from '@/lib/sound/use-sound';
import { cn } from '@/lib/utils';
import type { CvState } from '@/store/schema';
import { expOf } from './experience';
import { ChoiceCard } from './parts';
import { useSay } from './say';
import { SkillPicker } from './skill-picker';
import type { StepProps } from './types';
import { useDraft, useKeep } from './use-draft';

// "Your skills" (PRD R-77): short screens before the cards, for roles with a kit.
// Tools, topics, what you can do, how you are. Everything is picked; typing is only for a tool we do not have.

const PAGE = 6;
const PREVIEW = 2;
const MAX_STRENGTHS = 3;
const DEPTHS = ['tried', 'solo', 'owned'] as const;
type Depth = (typeof DEPTHS)[number];

const toggled = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

const indexOf = ({ state, entry }: Pick<StepProps, 'state' | 'entry'>) => state.experiences.findIndex((e) => e.id === entry.itemId);

/** S2.4b: the tools of this role, in groups. Auto-opens group #1 when a specialty ranked a clear top match. */
export function PickToolsStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const exp = expOf(state, entry.itemId);
  return (
    <SkillPicker
      state={state}
      nav={nav}
      frame={frame}
      groups={kitGroups(exp, 'tools')}
      inAds={toolsInAds({ experiences: state.experiences.filter((e) => e.id === entry.itemId) })}
      elsewhere={picksElsewhere(state, indexOf({ state, entry }), 'tools')}
      defaultOpen={hasAdaptiveTopGroup(exp, 'tools') ? 0 : -1}
      prefix="h."
      question={t('questions.S2_4b')}
      hint={t('journey.pick_used_hint')}
      none={t('journey.know_none')}
    />
  );
}

/** S2.4e: the topics of this role, in groups. Steered by S2.3b focus and S2.4b toolPicks. */
export function PickTopicsStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const exp = expOf(state, entry.itemId);
  const signals = { toolPicks: state.toolPicks };
  return (
    <SkillPicker
      state={state}
      nav={nav}
      frame={frame}
      groups={kitGroups(exp, 'topics', signals)}
      elsewhere={picksElsewhere(state, indexOf({ state, entry }), 'topics')}
      defaultOpen={hasAdaptiveTopGroup(exp, 'topics', signals) ? 0 : -1}
      prefix="k."
      question={t('questions.S2_4e')}
      hint={t('journey.pick_topics_hint')}
      none={t('journey.know_none')}
    />
  );
}

/** S3.4: tools used, even once, when they were not asked before the cards. Only the groups that go with the person's jobs. */
export function ToolGridStep({ state, nav, frame }: StepProps) {
  const t = useMarketT();
  const [groups] = useState(() => toolGroups(state));
  return <SkillPicker state={state} nav={nav} frame={frame} groups={groups} inAds={toolsInAds(state)} prefix="h." question={t('questions.S3_4')} none={t('journey.tools_none')} />;
}

/** S3.5b: what they needed to know (R-76), when it was not asked before the cards. Only topics linked to a task they did. */
export function KnowledgeStep({ state, nav, frame }: StepProps) {
  const t = useMarketT();
  const [groups] = useState(() => {
    const options = knowledgeOptions(state);
    return kitGroups(state.experiences.find((e) => kitForRole(e.roleId)), 'topics').map((g) => ({ ...g, skills: g.skills.filter((id) => options.includes(id)) })).filter((g) => g.skills.length > 0);
  });
  return <SkillPicker state={state} nav={nav} frame={frame} groups={groups} prefix="k." question={t('questions.S3_5b')} hint={t('journey.know_hint')} none={t('journey.know_none')} />;
}

type Line = { id: string; text: T; skill: string };

/** One sentence card, with an optional 1-tap drill-down drawer shown only when selected. */
function SentenceItem({
  line,
  selected,
  disabled,
  onToggle,
  drillDown,
}: {
  line: Line;
  selected: boolean;
  disabled?: boolean;
  onToggle: (id: string) => void;
  drillDown?: ReactNode;
}) {
  const say = useSay();
  const play = useSound();
  const icon = SENTENCE_ICONS[line.id] ?? SENTENCE_ICONS[line.skill] ?? 'star';
  return (
    <div className={cn('flex h-full flex-col gap-2.5', selected && drillDown && 'sm:col-span-2')}>
      <ChoiceCard
        selected={selected}
        flies="skills"
        disabled={disabled}
        icon={<ClayIcon name={icon} className="size-11" />}
        badge={selected ? say(skillById.get(line.skill)!.name) : undefined}
        className={cn(!(selected && drillDown) && 'flex-1')}
        onClick={() => {
          play('select');
          onToggle(line.id);
        }}
      >
        {say(line.text)}
      </ChoiceCard>
      {selected && drillDown ? (
        <div className="rounded-control bg-card/70 px-4 py-3.5 shadow-raise">{drillDown}</div>
      ) : null}
    </div>
  );
}

/** Plain sentences to tap. A tapped one shows the name recruiters use, so people learn it without having to know it first. */
function SentencePicker({
  lines,
  first,
  picked,
  max,
  onToggle,
  renderDrillDown,
}: {
  lines: Line[];
  first: number;
  picked: string[];
  max?: number;
  onToggle: (id: string) => void;
  renderDrillDown?: (line: Line) => ReactNode;
}) {
  const t = useMarketT();
  const [shown, setShown] = useState(() => {
    const last = lines.findLastIndex((l) => picked.includes(l.id));
    return Math.max(first, first + Math.ceil((last + 1 - first) / PAGE) * PAGE);
  });
  const full = max !== undefined && picked.length >= max;
  return (
    <>
      <div role="group" className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
        {lines.slice(0, shown).map((line) => {
          const on = picked.includes(line.id);
          return (
            <SentenceItem
              key={line.id}
              line={line}
              selected={on}
              disabled={full && !on}
              onToggle={onToggle}
              drillDown={on ? renderDrillDown?.(line) : undefined}
            />
          );
        })}
      </div>
      {shown < lines.length ? (
        <Button variant="outline" className="self-start" onClick={() => setShown(shown + PAGE)}>
          {t('common.show_more')}
        </Button>
      ) : null}
    </>
  );
}

/** Optional 1-tap autonomy drill-down under a selected S2.4c card. */
function DepthChips({
  cardId,
  value,
  onChange,
}: {
  cardId: string;
  value?: Depth;
  onChange: (next: Depth | undefined) => void;
}) {
  const t = useMarketT();
  const play = useSound();
  const labelId = useId();
  return (
    <div className="flex flex-col gap-2.5" role="group" aria-labelledby={labelId}>
      <p id={labelId} className="text-sm font-semibold text-muted-foreground">
        {t('journey.pick_can_depth')}
      </p>
      <div className="flex flex-wrap gap-2">
        {DEPTHS.map((d) => (
          <Chip
            key={`${cardId}-${d}`}
            selected={value === d}
            className="text-left text-sm"
            onSelectedChange={(on) => {
              play('tap');
              onChange(on ? d : undefined);
            }}
          >
            {t(`journey.depth_${d}`)}
          </Chip>
        ))}
      </div>
    </div>
  );
}

/** S2.4c: "I can sketch a screen". Uses collapsible Craft Pillars when a kit defines them, with 1-tap depth drill-down. */
export function PickCanStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const play = useSound();
  const baseId = useId();
  const reduce = useReducedMotionConfig();
  const exp = expOf(state, entry.itemId);
  const cascade = { toolPicks: state.toolPicks, knowledge: state.knowledge };
  const pillars = kitCanDoGroups(exp, cascade);
  const lineByCard = new Map(canDo.map((c) => [c.card, { id: c.card, text: c.text, skill: c.skill }] as const));
  const lines = kitCanDoCardIds(exp).flatMap((card) => {
    const line = lineByCard.get(card);
    return line ? [line] : [];
  });
  const [picked, setPicked] = useState<string[]>(state.canDo);
  const [depth, setDepth] = useState<Record<string, Depth>>(state.canDoDepth ?? {});
  const [open, setOpen] = useState(() => (pillars.length && hasAdaptiveTopGroup(exp, 'canDo', cascade) ? 0 : -1));
  const own = (id: string) => lines.some((l) => l.id === id);

  const toggleCard = (id: string) => {
    setPicked((p) => {
      const next = toggled(p, id);
      if (!next.includes(id)) {
        setDepth((prev) => {
          const copy = { ...prev };
          delete copy[id];
          return copy;
        });
      }
      return next;
    });
  };

  const setCardDepth = (id: string, next: Depth | undefined) => {
    setDepth((prev) => {
      const copy = { ...prev };
      if (next) copy[id] = next;
      else delete copy[id];
      return copy;
    });
  };

  const cleanDepth = (ids: string[]) => Object.fromEntries(Object.entries(depth).filter(([k]) => ids.includes(k))) as Record<string, Depth>;
  useDraft({ canDo: picked });
  useKeep((d) => {
    d.canDo = picked;
    d.canDoDepth = cleanDepth(picked);
  });
  const save = (ids: string[]) =>
    nav.finish((d) => {
      d.canDo = ids;
      d.canDoDepth = cleanDepth(ids);
    });

  const skillName = (cardId: string) => {
    const skillId = lineByCard.get(cardId)?.skill;
    const skill = skillId ? skillById.get(skillId) : undefined;
    return skill ? say(skill.name) : '';
  };

  return (
    <StepFrame
      {...frame}
      question={t('questions.S2_4c')}
      hint={t('journey.pick_can_hint')}
      note={picked.some(own) ? t('journey.picked_can') : undefined}
      ways={
        <Button variant="ghost" size="sm" onClick={() => save(picked.filter((id) => !own(id)))}>
          {t('common.not_sure')}
        </Button>
      }
      onContinue={() => save(picked)}
      continueDisabled={!picked.some(own)}
    >
      {pillars.length ? (
        <div className="flex flex-col gap-3">
          {pillars.map((g, i) => {
            const groupLines = g.cards.flatMap((c) => {
              const l = lineByCard.get(c);
              return l ? [l] : [];
            });
            const mine = g.cards.filter((id) => picked.includes(id));
            const isOpen = open === i;
            const panel = `${baseId}-${i}`;
            return (
              <section key={g.name.en} className={cn('rounded-control', isOpen && 'bg-card/40')}>
                <h2>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panel}
                    onClick={(e) => {
                      play('tap');
                      const section = e.currentTarget.closest('section');
                      flushSync(() => setOpen(isOpen ? -1 : i));
                      if (!isOpen) section?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
                    }}
                    className="edge flex min-h-20 w-full items-center gap-4 rounded-control bg-card px-4 py-4 text-left hover:bg-accent sm:px-5"
                  >
                    {GROUP_ICONS[g.name.en] ? <ClayIcon name={GROUP_ICONS[g.name.en]!} className="size-11" /> : null}
                    <span className="min-w-0 flex-1">
                      <span className="block font-heading text-lg leading-snug font-bold">{say(g.name)}</span>
                      {isOpen ? null : (
                        <span className="mt-1 block truncate font-sans text-sm font-normal tracking-normal text-muted-foreground">
                          {(mine.length ? mine : g.cards.slice(0, PREVIEW)).map(skillName).filter(Boolean).join(', ')}
                        </span>
                      )}
                    </span>
                    {mine.length ? (
                      <span className="shrink-0 rounded-pill bg-primary px-2.5 py-1 font-sans text-sm font-semibold tracking-normal text-primary-foreground">
                        {t('journey.pick_count', { n: mine.length })}
                      </span>
                    ) : null}
                    <ChevronDown aria-hidden="true" className={cn('size-5 shrink-0 transition-transform', isOpen && 'rotate-180')} />
                  </button>
                </h2>
                <div id={panel} hidden={!isOpen} className="px-4 pt-4 pb-5 sm:px-5">
                  {isOpen ? (
                    <div role="group" aria-label={say(g.name)} className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
                      {groupLines.map((line) => {
                        const on = picked.includes(line.id);
                        return (
                          <SentenceItem
                            key={line.id}
                            line={line}
                            selected={on}
                            onToggle={toggleCard}
                            drillDown={on ? <DepthChips cardId={line.id} value={depth[line.id]} onChange={(next) => setCardDepth(line.id, next)} /> : undefined}
                          />
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <SentencePicker
          lines={lines}
          first={PAGE}
          picked={picked}
          onToggle={toggleCard}
          renderDrillDown={(line) => <DepthChips cardId={line.id} value={depth[line.id]} onChange={(next) => setCardDepth(line.id, next)} />}
        />
      )}
    </StepFrame>
  );
}

const peopleSkills = allSkills.filter((s) => s.says);

/** Optional 1-tap behavioral proof chips under a selected S2.4d personal skill card. */
function ProofChips({
  skillId,
  selected,
  onToggle,
}: {
  skillId: string;
  selected: string[];
  onToggle: (proofId: string) => void;
}) {
  const t = useMarketT();
  const say = useSay();
  const play = useSound();
  const labelId = useId();
  const proofs = skillById.get(skillId)?.proofs ?? [];
  if (!proofs.length) return null;
  return (
    <div className="flex flex-col gap-2.5" role="group" aria-labelledby={labelId}>
      <p id={labelId} className="text-sm font-semibold text-muted-foreground">
        {t('journey.pick_strong_proof')}
      </p>
      <div className="flex flex-wrap gap-2">
        {proofs.map((p) => (
          <Chip
            key={`${skillId}-${p.id}`}
            selected={selected.includes(p.id)}
            className="text-left text-sm"
            onSelectedChange={() => {
              play('tap');
              onToggle(p.id);
            }}
          >
            {say(p.text)}
          </Chip>
        ))}
      </div>
    </div>
  );
}

/** S2.4d: what people count on them for, up to 3, with optional 1-tap behavioral proof chips. */
export function PickStrongStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const exp = expOf(state, entry.itemId);
  const first = kitStrengths(exp, state.canDo);
  const lines = [...first.map((id) => skillById.get(id)!).filter(Boolean), ...peopleSkills.filter((s) => !first.includes(s.id))].map((s) => ({ id: s.id, text: s.says!, skill: s.id }));
  const [picked, setPicked] = useState<string[]>(state.countOn);
  const [proofs, setProofs] = useState<Record<string, string[]>>(state.countOnProof ?? {});

  const toggleSkill = (id: string) => {
    setPicked((p) => {
      const next = toggled(p, id);
      if (!next.includes(id)) {
        setProofs((prev) => {
          const copy = { ...prev };
          delete copy[id];
          return copy;
        });
      }
      return next;
    });
  };

  const toggleProof = (skillId: string, proofId: string) => {
    setProofs((prev) => {
      const nextList = toggled(prev[skillId] ?? [], proofId);
      const copy = { ...prev };
      if (nextList.length) copy[skillId] = nextList;
      else delete copy[skillId];
      return copy;
    });
  };

  const cleanProofs = (ids: string[]) => Object.fromEntries(Object.entries(proofs).filter(([k, v]) => ids.includes(k) && v.length > 0));
  useDraft({ skills: picked });
  useKeep((d) => {
    d.countOn = picked;
    d.countOnProof = cleanProofs(picked);
  });
  const save = (ids: string[]) =>
    nav.finish((d: CvState) => {
      d.countOn = ids;
      d.countOnProof = cleanProofs(ids);
    });
  return (
    <StepFrame
      {...frame}
      question={t('questions.S2_4d')}
      hint={t('journey.pick_strong_hint')}
      note={picked.length > 0 ? t('journey.picked_skills') : undefined}
      ways={
        <Button variant="ghost" size="sm" onClick={() => save([])}>
          {t('common.not_sure')}
        </Button>
      }
      onContinue={() => save(picked)}
      continueDisabled={picked.length === 0}
    >
      <SentencePicker
        lines={lines}
        first={PAGE}
        picked={picked}
        max={MAX_STRENGTHS}
        onToggle={toggleSkill}
        renderDrillDown={(line) => (
          <ProofChips
            skillId={line.id}
            selected={proofs[line.id] ?? []}
            onToggle={(proofId) => toggleProof(line.id, proofId)}
          />
        )}
      />
    </StepFrame>
  );
}
