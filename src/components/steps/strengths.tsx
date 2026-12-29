'use client';

import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { useState } from 'react';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { SENTENCE_ICONS } from '@/components/icons/sentence-icons';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { scenarios, scenariosByDeck, toolLadder } from '@/content/generated/skills';
import { useMarketT } from '@/i18n/use-market-t';
import { kitOf } from '@/lib/kits';
import { bestOf } from '@/lib/skills/best';
import { chosenSkills, pendingSuggestions, pickedWithoutExample, skillOf } from '@/lib/skills/infer';
import { SkillArt } from '@/components/icons/skill-art';
import { SKILL_TYPES, typeOfSkill, type SkillType } from '@/lib/skills/types';
import { useSound } from '@/lib/sound/use-sound';
import type { CvState } from '@/store/schema';
import { SkillDecision, decide } from './discover';
import { ChoiceButton, ChoiceList } from './parts';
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
          <ChoiceButton icon={<ClayIcon name="star" className="size-11" />} onClick={() => save(option, true)}>
            {t('journey.yes')}
          </ChoiceButton>
          <ChoiceButton icon={<ClayIcon name="bulb" className="size-11" />} onClick={() => save(option, false)}>
            {t('journey.not_yet')}
          </ChoiceButton>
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
          <ChoiceButton
            key={o.id}
            icon={<ClayIcon name={SENTENCE_ICONS[o.skill] ?? 'star'} className="size-11" />}
            selected={saved?.optionId === o.id}
            onClick={() => setOption(o.id)}
          >
            {say(o.text)}
          </ChoiceButton>
        ))}
      </ChoiceList>
    </StepFrame>
  );
}

const LADDER = ['help', 'own', 'taught'] as const;
const LADDER_ICONS: Record<(typeof LADDER)[number], ClayIconName> = { help: 'bulb', own: 'wrench', taught: 'star' };

/** S3.5: how well, one tool at a time (R-30). "On my own" and "shown someone" go on the list as the person's own choice. */
export function ToolLadderStep({ state, nav, frame, topAt }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const play = useSound();
  const [index, setIndex] = useState(0);
  const [tools] = useState(() => bestOf(state, 'tools')); // the best ones only (R-78)
  const id = tools[index];
  const skill = id ? skillOf(state, id) : undefined;
  const current = state.tools.find((x) => x.skillId === id)?.ladder;

  const choose = (ladder: (typeof LADDER)[number]) => {
    if (!id) return;
    play('select');
    const last = index + 1 >= tools.length;
    const change = (d: CvState) => {
      d.tools = [...d.tools.filter((x) => x.skillId !== id), { skillId: id, ladder }];
      if (ladder === 'help') {
        d.skills = d.skills.filter((s) => s.skillId !== id || s.status !== 'added');
      } else {
        if (!d.skills.some((s) => s.skillId === id && s.status === 'added')) decide(d, id, 'added');
        // "Shown someone" goes first (bible 10.3).
        if (ladder === 'taught' && current !== 'taught') {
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
    <StepFrame {...frame} stepKey={`${frame.stepKey}:${index}`} question={t('questions.S3_5')} {...topAt(index / tools.length)} left={t('common.left_small', { n: tools.length - index })} onBack={index > 0 ? () => setIndex(index - 1) : frame.onBack}>
      <p className="rounded-card bg-card p-5 text-center text-2xl font-bold shadow-lift">{say(skill.name)}</p>
      <ChoiceList label={say(skill.name)}>
        {LADDER.map((ladder, i) => (
          <ChoiceButton
            key={ladder}
            icon={<ClayIcon name={LADDER_ICONS[ladder]} className="size-11" />}
            selected={current === ladder}
            onClick={() => choose(ladder)}
          >
            {say(toolLadder[i]!.choice)}
          </ChoiceButton>
        ))}
      </ChoiceList>
    </StepFrame>
  );
}

/** "Practical skills" and, beside it, "What I can do" (R-89). */
function TypeHeading({ type, as: Tag }: { type: SkillType; as: 'h2' | 'h3' }) {
  const t = useMarketT();
  return (
    <div className="flex items-center gap-3">
      <SkillArt type={type} className="size-14" />
      <div className="min-w-0">
        <Tag className="font-heading text-lg leading-tight font-semibold">{t(`journey.type_${type}`)}</Tag>
        <p className="text-base text-muted-foreground">{t(`journey.type_${type}_is`)}</p>
      </div>
    </div>
  );
}

/** S3.6: the skill list. Confirm suggestions (flip style), then keep up to 12 and order them. */
export function SkillListStep({ state, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const [pending] = useState(() => {
    const basics = state.tools.filter((x) => x.ladder === 'help' && !state.skills.some((s) => s.skillId === x.skillId)).map((x) => x.skillId);
    return [...pendingSuggestions(state), ...basics];
  });
  const groups = SKILL_TYPES.map((type) => ({ type, ids: pending.filter((id) => typeOfSkill(id) === type) })).filter((g) => g.ids.length > 0);
  const [picked] = useState(() => pickedWithoutExample(state).filter((id) => !pending.includes(id)));
  const [pickedShown, setPickedShown] = useState(4);
  const added = state.skills.filter((s) => s.status === 'added').sort((a, b) => a.order - b.order);
  const addedByType = SKILL_TYPES.map((type) => ({ type, list: added.filter((s) => typeOfSkill(s.skillId) === type) })).filter((g) => g.list.length > 0);
  const chosen = chosenSkills(state);

  // The CV has one line for each type, so a skill moves among its own type.
  const move = (skillId: string, by: -1 | 1) =>
    nav.apply((d) => {
      const list = d.skills.filter((s) => s.status === 'added' && typeOfSkill(s.skillId) === typeOfSkill(skillId)).sort((a, b) => a.order - b.order);
      const i = list.findIndex((s) => s.skillId === skillId);
      const j = i + by;
      if (i < 0 || j < 0 || j >= list.length) return;
      [list[i]!.order, list[j]!.order] = [list[j]!.order, list[i]!.order];
      if (list[i]!.order === list[j]!.order) list[j]!.order += by;
    });

  return (
    <StepFrame {...frame} question={t('questions.S3_6')} mood="proud" onContinue={() => nav.finish()}>
      {groups.map((g) => (
        <section key={g.type} className="flex flex-col gap-3">
          <TypeHeading type={g.type} as="h2" />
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
          {addedByType.map(({ type, list }) => (
            <div key={type} className="mt-2 flex flex-col gap-2">
              <TypeHeading type={type} as="h3" />
              <ol className="flex flex-col gap-2">
                {list.map((s, i) => {
                  const name = skillOf(state, s.skillId);
                  return (
                    <li key={s.skillId} className="flex items-center gap-2 rounded-control bg-card py-1 pr-1 pl-3 shadow-raise">
                      <span className={`min-w-0 flex-1 font-semibold break-words ${added.indexOf(s) >= 12 ? 'text-muted-foreground' : ''}`}>{name ? say(name.name) : s.skillId}</span>
                      <Button variant="ghost" size="icon" aria-label={`${t('common.move_up')}: ${name ? say(name.name) : ''}`} disabled={i === 0} onClick={() => move(s.skillId, -1)}>
                        <ArrowUp aria-hidden="true" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`${t('common.move_down')}: ${name ? say(name.name) : ''}`} disabled={i === list.length - 1} onClick={() => move(s.skillId, 1)}>
                        <ArrowDown aria-hidden="true" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`${t('common.not_now')}: ${name ? say(name.name) : ''}`} onClick={() => nav.apply((d) => decide(d, s.skillId, 'notNow'))}>
                        <X aria-hidden="true" />
                      </Button>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </section>
      ) : null}
    </StepFrame>
  );
}
