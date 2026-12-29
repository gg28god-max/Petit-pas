'use client';

import { useState } from 'react';
import type { Place } from '@/components/cv/fly-to-cv';
import { ClayIcon } from '@/components/icons/clay-icon';
import { SENTENCE_ICONS } from '@/components/icons/sentence-icons';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { canDo } from '@/content/generated/kits';
import { skills as allSkills } from '@/content/generated/skills';
import type { T } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { asksStrengths, kitForRole, kitOf, knowledgeOptions, toolGroups, toolsInAds } from '@/lib/kits';
import { skillById } from '@/lib/skills/infer';
import { useSound } from '@/lib/sound/use-sound';
import type { CvState } from '@/store/schema';
import { expOf } from './experience';
import { ChoiceCard } from './parts';
import { useSay } from './say';
import { SkillPicker } from './skill-picker';
import type { StepProps } from './types';
import { useDraft } from './use-draft';

// "Your skills" (PRD R-77): short screens before the cards, for roles with a kit.
// Tools, topics, what you can do, how you are. Everything is picked; typing is only for a tool we do not have.

const PAGE = 6;
const MAX_STRENGTHS = 3;

const toggled = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

const kitHere = ({ state, entry }: Pick<StepProps, 'state' | 'entry'>) => kitForRole(expOf(state, entry.itemId)?.roleId);

/** Picks from another job. On the first job asked, what its other kits list; on a later one, everything this kit doesn't list. */
function elsewhere({ state, entry }: Pick<StepProps, 'state' | 'entry'>, kind: 'tools' | 'topics'): string[] {
  const here = kitHere({ state, entry });
  const index = state.experiences.findIndex((e) => e.id === entry.itemId);
  if (!asksStrengths(state, index)) return [...state.toolPicks, ...state.knowledge];
  return state.experiences.flatMap((e) => kitForRole(e.roleId) ?? []).filter((k) => k !== here).flatMap((k) => k[kind].flatMap((g) => g.skills));
}

/** S2.4b: the tools of this role, in groups. */
export function PickToolsStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const kit = kitHere({ state, entry });
  return <SkillPicker state={state} nav={nav} frame={frame} groups={kit?.tools ?? []} inAds={toolsInAds({ experiences: state.experiences.filter((e) => e.id === entry.itemId) })} elsewhere={elsewhere({ state, entry }, 'tools')} prefix="h." question={t('questions.S2_4b')} hint={t('journey.pick_used_hint')} none={t('journey.know_none')} />;
}

/** S2.4e: the topics of this role, in groups. */
export function PickTopicsStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const kit = kitHere({ state, entry });
  return <SkillPicker state={state} nav={nav} frame={frame} groups={kit?.topics ?? []} elsewhere={elsewhere({ state, entry }, 'topics')} prefix="k." question={t('questions.S2_4e')} hint={t('journey.pick_topics_hint')} none={t('journey.know_none')} />;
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
    return (kitOf(state)?.topics ?? []).map((g) => ({ ...g, skills: g.skills.filter((id) => options.includes(id)) })).filter((g) => g.skills.length > 0);
  });
  return <SkillPicker state={state} nav={nav} frame={frame} groups={groups} prefix="k." question={t('questions.S3_5b')} hint={t('journey.know_hint')} none={t('journey.know_none')} />;
}

type Line = { id: string; text: T; skill: string };

/** Plain sentences to tap. A tapped one shows the name recruiters use, so people learn it without having to know it first. */
function SentencePicker({ lines, first, picked, max, flies, onToggle }: { flies: Place; lines: Line[]; first: number; picked: string[]; max?: number; onToggle: (id: string) => void }) {
  const t = useMarketT();
  const say = useSay();
  const play = useSound();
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
          const icon = SENTENCE_ICONS[line.id] ?? SENTENCE_ICONS[line.skill] ?? 'star';
          return (
            <ChoiceCard
              key={line.id}
              selected={on}
              flies={flies}
              disabled={full && !on}
              icon={<ClayIcon name={icon} className="size-11" />}
              badge={on ? say(skillById.get(line.skill)!.name) : undefined}
              onClick={() => {
                play('select');
                onToggle(line.id);
              }}
            >
              {say(line.text)}
            </ChoiceCard>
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

/** S2.4c: "I can sketch a screen". Each sentence leads to a card at S2.5. */
export function PickCanStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const kit = kitHere({ state, entry });
  const lines = [...(kit?.cards ?? []), ...(kit?.more ?? [])].flatMap((card) => {
    const line = canDo.find((c) => c.card === card);
    return line ? [{ id: card, text: line.text, skill: line.skill }] : [];
  });
  const [picked, setPicked] = useState<string[]>(state.canDo);
  const own = (id: string) => lines.some((l) => l.id === id);
  useDraft({ canDo: picked });
  const save = (ids: string[]) => nav.finish((d) => void (d.canDo = ids));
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
      <SentencePicker flies="leads" lines={lines} first={PAGE} picked={picked} onToggle={(id) => setPicked((p) => toggled(p, id))} />
    </StepFrame>
  );
}

const peopleSkills = allSkills.filter((s) => s.says);

/** S2.4d: what people count on them for, up to 3. */
export function PickStrongStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const kit = kitHere({ state, entry });
  const first = kit?.strengths ?? [];
  const lines = [...first.map((id) => skillById.get(id)!), ...peopleSkills.filter((s) => !first.includes(s.id))].map((s) => ({ id: s.id, text: s.says!, skill: s.id }));
  const [picked, setPicked] = useState<string[]>(state.countOn);
  const say = useSay();
  useDraft({ skills: picked.map((id) => say(skillById.get(id)!.name)) });
  const save = (ids: string[]) =>
    nav.finish((d: CvState) => {
      d.countOn = ids;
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
      <SentencePicker flies="skills" lines={lines} first={PAGE} picked={picked} max={MAX_STRENGTHS} onToggle={(id) => setPicked((p) => toggled(p, id))} />
    </StepFrame>
  );
}
