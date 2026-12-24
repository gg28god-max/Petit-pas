'use client';

import { useState } from 'react';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { canDo } from '@/content/generated/kits';
import { skills as allSkills } from '@/content/generated/skills';
import type { T } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { kitForRole } from '@/lib/kits';
import { skillById } from '@/lib/skills/infer';
import { useSound } from '@/lib/sound/use-sound';
import type { CvState } from '@/store/schema';
import { expOf } from './experience';
import { ChipGroup, ChoiceButton } from './parts';
import { useSay } from './say';
import { everyHardSkill } from './strengths';
import type { StepProps } from './types';

// "Your skills" (PRD R-77): three short screens before the cards, for roles with a kit.
// What you know, what you can do, how you are. Everything is picked from a list, nothing is typed.

const PAGE = 6;
const FIRST_TOOLS = 4;
const FIRST_TOPICS = 3;
const MAX_STRENGTHS = 3;

const toggled = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

const kitHere = ({ state, entry }: Pick<StepProps, 'state' | 'entry'>) => kitForRole(expOf(state, entry.itemId)?.roleId);

/** S2.4b: tools and topics. The kit's best known first; "Show me more" opens the rest of the kit, then every other tool. */
export function PickKnowStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const kit = kitHere({ state, entry });
  const kitTools = kit?.tools ?? [];
  const kitTopics = kit?.knowledge.map((k) => k.skill) ?? [];
  const others = everyHardSkill.filter((s) => !kitTools.includes(s.id));
  const [picked, setPicked] = useState<string[]>([...state.toolPicks, ...state.knowledge]);
  // 0: a short list. 1: the whole kit. 2 and up: other tools, 6 more each time. Opens far enough to show earlier picks.
  const [open, setOpen] = useState(() => {
    const last = others.findLastIndex((s) => state.toolPicks.includes(s.id));
    if (last !== -1) return 1 + Math.ceil((last + 1) / PAGE);
    return [...kitTools.slice(FIRST_TOOLS), ...kitTopics.slice(FIRST_TOPICS)].some((id) => picked.includes(id)) ? 1 : 0;
  });
  const tools = open === 0 ? kitTools.slice(0, FIRST_TOOLS) : kitTools;
  const topics = open === 0 ? kitTopics.slice(0, FIRST_TOPICS) : kitTopics;
  const more = others.slice(0, Math.max(0, open - 1) * PAGE);
  const groups = [
    { id: 'tools', label: t('journey.pick_tools'), ids: tools },
    { id: 'topics', label: t('journey.pick_topics'), ids: topics },
    ...[...new Set(more.map((s) => s.group))].map((group) => {
      const items = more.filter((s) => s.group === group);
      return { id: group!, label: say(items[0]!.groupName), ids: items.map((s) => s.id) };
    }),
  ];
  const visible = groups.flatMap((g) => g.ids);

  const save = (ids: string[]) =>
    nav.finish((d) => {
      d.toolPicks = ids.filter((id) => !id.startsWith('k.'));
      d.tools = d.tools.filter((tool) => ids.includes(tool.skillId));
      d.knowledge = ids.filter((id) => id.startsWith('k.'));
      // Taken back here means taken off the CV too.
      d.skills = d.skills.filter((s) => !s.skillId.startsWith('k.') || ids.includes(s.skillId));
    });

  return (
    <StepFrame
      {...frame}
      question={t('questions.S2_4b')}
      hint={t('journey.pick_used_hint')}
      ways={
        // Only takes back what is on this screen: picks from another job stay.
        <Button variant="ghost" size="sm" onClick={() => save(picked.filter((id) => !visible.includes(id)))}>
          {t('journey.know_none')}
        </Button>
      }
      onContinue={() => save(picked)}
      continueDisabled={!visible.some((id) => picked.includes(id))}
    >
      {groups.map((g) => (
        <section key={g.id} className="flex flex-col gap-2">
          <h2 className="font-heading text-base font-semibold">{g.label}</h2>
          <ChipGroup items={g.ids.map((id) => ({ id, label: say(skillById.get(id)!.name) }))} selected={picked} onToggle={(id) => setPicked((p) => toggled(p, id))} label={g.label} />
        </section>
      ))}
      {more.length < others.length ? (
        <Button variant="outline" className="self-start" onClick={() => setOpen(open + 1)}>
          {t('common.show_more')}
        </Button>
      ) : null}
    </StepFrame>
  );
}

type Line = { id: string; text: T; skill: string };

/** Plain sentences to tap. A tapped one shows the name recruiters use, so people learn it without having to know it first. */
function SentencePicker({ lines, first, picked, max, onToggle }: { lines: Line[]; first: number; picked: string[]; max?: number; onToggle: (id: string) => void }) {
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
      <div role="group" className="grid gap-3 sm:grid-cols-2">
        {lines.slice(0, shown).map((line) => {
          const on = picked.includes(line.id);
          return (
            <ChoiceButton
              key={line.id}
              compact
              selected={on}
              disabled={full && !on}
              hint={on ? say(skillById.get(line.skill)!.name) : undefined}
              onClick={() => {
                play('select');
                onToggle(line.id);
              }}
            >
              {say(line.text)}
            </ChoiceButton>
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
  const save = (ids: string[]) => nav.finish((d) => void (d.canDo = ids));
  return (
    <StepFrame
      {...frame}
      question={t('questions.S2_4c')}
      hint={t('journey.pick_can_hint')}
      ways={
        <Button variant="ghost" size="sm" onClick={() => save(picked.filter((id) => !own(id)))}>
          {t('common.not_sure')}
        </Button>
      }
      onContinue={() => save(picked)}
      continueDisabled={!picked.some(own)}
    >
      <SentencePicker lines={lines} first={PAGE} picked={picked} onToggle={(id) => setPicked((p) => toggled(p, id))} />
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
  const save = (ids: string[]) =>
    nav.finish((d: CvState) => {
      d.countOn = ids;
    });
  return (
    <StepFrame
      {...frame}
      question={t('questions.S2_4d')}
      hint={t('journey.pick_strong_hint')}
      ways={
        <Button variant="ghost" size="sm" onClick={() => save([])}>
          {t('common.not_sure')}
        </Button>
      }
      onContinue={() => save(picked)}
      continueDisabled={picked.length === 0}
    >
      <SentencePicker lines={lines} first={PAGE} picked={picked} max={MAX_STRENGTHS} onToggle={(id) => setPicked((p) => toggled(p, id))} />
    </StepFrame>
  );
}
