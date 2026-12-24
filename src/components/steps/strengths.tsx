'use client';

import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { useState } from 'react';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { scenarios, scenariosByDeck, skillGroups, skills as allSkills, toolLadder } from '@/content/generated/skills';
import { useMarketT } from '@/i18n/use-market-t';
import { kitOf, knowledgeOptions } from '@/lib/kits';
import { chosenSkills, pendingSuggestions, pickedWithoutExample, skillById } from '@/lib/skills/infer';
import { useSound } from '@/lib/sound/use-sound';
import type { CvState } from '@/store/schema';
import { SkillDecision, decide } from './discover';
import { ChipGroup, ChoiceButton, ChoiceList } from './parts';
import { useSay } from './say';
import type { StepProps } from './types';

/** The scenarios for this person: the two of their role kit (R-76), or three from their first world (bible 9.1). */
export function scenarioIds(state: CvState): string[] {
  const kit = kitOf(state);
  if (kit) return kit.scenarios;
  const first = state.experiences.find((e) => e.decks.length)?.decks[0];
  return scenariosByDeck[first ?? 'universal'] ?? scenariosByDeck.universal ?? [];
}

/** S3.1 to S3.3, S3.5c and S3.5d: superpower tiles. No wrong answer; then "Has this happened to you for real?" (R-24). */
export function ScenarioStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const id = scenarioIds(state)[entry.def.scenario ?? 0];
  const scenario = scenarios.find((s) => s.id === id);
  const saved = state.scenarioAnswers.find((a) => a.scenarioId === id);
  const [option, setOption] = useState<string | null>(null);
  if (!scenario) return null;

  const save = (optionId: string | null, real?: boolean) =>
    nav.finish((d) => {
      d.scenarioAnswers = d.scenarioAnswers.filter((a) => a.scenarioId !== scenario.id);
      d.scenarioAnswers.push({ scenarioId: scenario.id, optionId, real });
    });

  if (option) {
    return (
      <StepFrame {...frame} stepKey={`${frame.stepKey}:real`} question={t('journey.for_real')} mood="thinking" onBack={() => setOption(null)}>
        <ChoiceList>
          <ChoiceButton onClick={() => save(option, true)}>{t('journey.yes')}</ChoiceButton>
          <ChoiceButton onClick={() => save(option, false)}>{t('journey.not_yet')}</ChoiceButton>
        </ChoiceList>
      </StepFrame>
    );
  }

  return (
    <StepFrame
      {...frame}
      question={say(scenario.prompt)}
      hint={t('journey.no_wrong')}
      ways={
        <Button variant="ghost" size="sm" onClick={() => save(null)}>
          {t('common.not_sure')}
        </Button>
      }
    >
      <ChoiceList>
        {scenario.options.map((o) => (
          <ChoiceButton key={o.id} selected={saved?.optionId === o.id} onClick={() => setOption(o.id)}>
            {say(o.text)}
          </ChoiceButton>
        ))}
      </ChoiceList>
    </StepFrame>
  );
}

export const everyHardSkill = skillGroups.flatMap((g) => allSkills.filter((s) => s.group === g.id).map((s) => ({ ...s, groupName: g.name })));
const PAGE = 6;

/** S3.4: tools used, even once. Grouped, 6 at a time, then "Show me more". A role kit's own tools come first (R-76). */
export function ToolGridStep({ state, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const [picked, setPicked] = useState<string[]>(state.toolPicks);
  const kit = kitOf(state);
  const hardSkills = kit
    ? [
        ...kit.tools.map((id) => ({ ...skillById.get(id)!, group: 'kit', groupName: kit.name })),
        ...everyHardSkill.filter((s) => !kit.tools.includes(s.id)),
      ]
    : everyHardSkill;
  const [shown, setShown] = useState(Math.max(PAGE, Math.ceil((hardSkills.findLastIndex((s) => state.toolPicks.includes(s.id)) + 1) / PAGE) * PAGE));
  const visible = hardSkills.slice(0, shown);
  const groups = [...new Set(visible.map((s) => s.group))];
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const save = (ids: string[]) =>
    nav.finish((d) => {
      d.toolPicks = ids;
      d.tools = d.tools.filter((tool) => ids.includes(tool.skillId));
    });
  return (
    <StepFrame
      {...frame}
      question={t('questions.S3_4')}
      ways={
        <Button variant="ghost" size="sm" onClick={() => save([])}>
          {t('journey.tools_none')}
        </Button>
      }
      onContinue={() => save(picked)}
      continueDisabled={picked.length === 0}
    >
      {groups.map((g) => {
        const items = visible.filter((s) => s.group === g);
        return (
          <section key={g} className="flex flex-col gap-2">
            <h2 className="font-heading text-base font-semibold">{say(items[0]!.groupName)}</h2>
            <ChipGroup items={items.map((s) => ({ id: s.id, label: say(s.name) }))} selected={picked} onToggle={toggle} label={say(items[0]!.groupName)} />
          </section>
        );
      })}
      {shown < hardSkills.length ? (
        <Button variant="outline" className="self-start" onClick={() => setShown(shown + PAGE)}>
          {t('common.show_more')}
        </Button>
      ) : null}
    </StepFrame>
  );
}

const LADDER = ['help', 'own', 'taught'] as const;

/** S3.5: how well, one tool at a time (R-30). "On my own" and "shown someone" go on the list as the person's own choice. */
export function ToolLadderStep({ state, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const play = useSound();
  const [index, setIndex] = useState(0);
  const tools = state.toolPicks;
  const id = tools[index];
  const skill = id ? skillById.get(id) : undefined;
  const current = state.tools.find((x) => x.skillId === id)?.ladder;

  const choose = (ladder: (typeof LADDER)[number]) => {
    if (!id) return;
    play('select');
    const last = index + 1 >= tools.length;
    const change = (d: CvState) => {
      d.tools = [...d.tools.filter((x) => x.skillId !== id), { skillId: id, ladder }];
      if (ladder === 'help') {
        d.skills = d.skills.filter((s) => s.skillId !== id || s.status !== 'added');
      } else if (!d.skills.some((s) => s.skillId === id && s.status === 'added')) {
        decide(d, id, 'added');
        // "Shown someone" goes first (bible 10.3).
        if (ladder === 'taught') {
          const me = d.skills.find((s) => s.skillId === id)!;
          me.order = Math.min(0, ...d.skills.map((s) => s.order)) - 1;
        }
      }
    };
    if (last) nav.finish(change);
    else {
      nav.apply(change);
      setIndex(index + 1);
    }
  };

  if (!skill) return null;
  return (
    <StepFrame {...frame} stepKey={`${frame.stepKey}:${index}`} question={t('questions.S3_5')} left={tools.length - index} onBack={index > 0 ? () => setIndex(index - 1) : frame.onBack}>
      <p className="rounded-card bg-card p-5 text-center text-2xl font-bold shadow-lift">{say(skill.name)}</p>
      <ChoiceList label={say(skill.name)}>
        {LADDER.map((ladder, i) => (
          <ChoiceButton key={ladder} selected={current === ladder} onClick={() => choose(ladder)}>
            {say(toolLadder[i]!.choice)}
          </ChoiceButton>
        ))}
      </ChoiceList>
    </StepFrame>
  );
}

/** S3.5b: what they needed to know, from the role kit (R-76). Only items linked to a task they did. */
export function KnowledgeStep({ state, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const [options] = useState(() => knowledgeOptions(state));
  const [picked, setPicked] = useState<string[]>(state.knowledge.filter((id) => options.includes(id)));
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const save = (ids: string[]) =>
    nav.finish((d) => {
      d.knowledge = ids;
      // Taken back here means taken off the CV too.
      d.skills = d.skills.filter((s) => !s.skillId.startsWith('k.') || ids.includes(s.skillId));
    });
  return (
    <StepFrame
      {...frame}
      question={t('questions.S3_5b')}
      hint={t('journey.know_hint')}
      ways={
        <Button variant="ghost" size="sm" onClick={() => save([])}>
          {t('journey.know_none')}
        </Button>
      }
      onContinue={() => save(picked)}
      continueDisabled={picked.length === 0}
    >
      <ChipGroup items={options.map((id) => ({ id, label: say(skillById.get(id)!.name) }))} selected={picked} onToggle={toggle} label={t('questions.S3_5b')} />
    </StepFrame>
  );
}

/** With a role kit, suggestions are grouped in three kinds: can do, know, how you work. */
const KINDS = [
  { prefix: 'h.', label: 'journey.skills_can' },
  { prefix: 'k.', label: 'journey.skills_know' },
  { prefix: 's.', label: 'journey.skills_how' },
] as const;

/** S3.6: the skill list. Confirm suggestions (flip style), then keep up to 12 and order them. */
export function SkillListStep({ state, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const [pending] = useState(() => {
    const basics = state.tools.filter((x) => x.ladder === 'help' && !state.skills.some((s) => s.skillId === x.skillId)).map((x) => x.skillId);
    return [...pendingSuggestions(state), ...basics];
  });
  const groups = (kitOf(state) ? KINDS.map((k) => ({ label: k.label, ids: pending.filter((id) => id.startsWith(k.prefix)) })) : [{ label: undefined, ids: pending }]).filter(
    (g) => g.ids.length > 0,
  );
  const [picked] = useState(() => pickedWithoutExample(state).filter((id) => !pending.includes(id)));
  const [pickedShown, setPickedShown] = useState(4);
  const added = state.skills.filter((s) => s.status === 'added').sort((a, b) => a.order - b.order);
  const chosen = chosenSkills(state);

  const move = (skillId: string, by: -1 | 1) =>
    nav.apply((d) => {
      const list = d.skills.filter((s) => s.status === 'added').sort((a, b) => a.order - b.order);
      const i = list.findIndex((s) => s.skillId === skillId);
      const j = i + by;
      if (i < 0 || j < 0 || j >= list.length) return;
      [list[i]!.order, list[j]!.order] = [list[j]!.order, list[i]!.order];
      if (list[i]!.order === list[j]!.order) list[j]!.order += by;
    });

  return (
    <StepFrame {...frame} question={t('questions.S3_6')} mood="proud" onContinue={() => nav.finish()}>
      {groups.map((g) => (
        <section key={g.label ?? 'all'} className="flex flex-col gap-3">
          {g.label ? <h2 className="font-heading text-lg font-semibold">{t(g.label)}</h2> : null}
          <ul className="flex flex-col gap-3">
            {g.ids.map((id) => (
              <SkillDecision key={id} skillId={id} state={state} nav={nav} />
            ))}
          </ul>
        </section>
      ))}
      {picked.length ? (
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="font-heading text-lg font-semibold">{t('journey.pick_left')}</h2>
            <p className="text-sm text-muted-foreground">{t('journey.pick_left_hint')}</p>
          </div>
          <ul className="flex flex-col gap-3">
            {picked.slice(0, pickedShown).map((id) => (
              <SkillDecision key={id} skillId={id} state={state} nav={nav} />
            ))}
          </ul>
          {pickedShown < picked.length ? (
            <Button variant="outline" className="self-start" onClick={() => setPickedShown(picked.length)}>
              {t('common.show_more')}
            </Button>
          ) : null}
        </section>
      ) : null}
      {added.length ? (
        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold">{t('common.your_cv')}</h2>
          <p className="text-sm text-muted-foreground">{t('journey.skills_count', { n: Math.min(12, chosen.length) })}</p>
          <ol className="flex flex-col gap-2">
            {added.map((s, i) => {
              const name = skillById.get(s.skillId);
              return (
                <li key={s.skillId} className="flex items-center gap-2 rounded-control bg-card py-1 pr-1 pl-3 shadow-raise">
                  <span className={`min-w-0 flex-1 font-semibold break-words ${i >= 12 ? 'text-muted-foreground' : ''}`}>{name ? say(name.name) : s.skillId}</span>
                  <Button variant="ghost" size="icon" aria-label={`${t('common.move_up')}: ${name ? say(name.name) : ''}`} disabled={i === 0} onClick={() => move(s.skillId, -1)}>
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={`${t('common.move_down')}: ${name ? say(name.name) : ''}`} disabled={i === added.length - 1} onClick={() => move(s.skillId, 1)}>
                    <ArrowDown aria-hidden="true" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={`${t('common.not_now')}: ${name ? say(name.name) : ''}`} onClick={() => nav.apply((d) => decide(d, s.skillId, 'notNow'))}>
                    <X aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}
    </StepFrame>
  );
}
