'use client';

import { X } from 'lucide-react';
import { useState } from 'react';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { SENTENCE_ICONS } from '@/components/icons/sentence-icons';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { SwapList } from '@/components/ui/swap-list';
import { scenarios, scenariosByDeck, toolLadder } from '@/content/generated/skills';
import { useMarketT } from '@/i18n/use-market-t';
import { kitForRole, specialtyOf } from '@/lib/kits';
import { bestOf, skillsMax } from '@/lib/skills/best';
import { arrangeSkills, decide } from '@/lib/skills/decide';
import { chosenSkills, pendingSuggestions, pickedWithoutExample, skillOf } from '@/lib/skills/infer';
import { SkillArt } from '@/components/icons/skill-art';
import { skillReasons } from '@/lib/skills/reasons';
import { SKILL_TYPES, typeOfSkill, type SkillType } from '@/lib/skills/types';
import { cn } from '@/lib/utils';
import { useSound } from '@/lib/sound/use-sound';
import type { CvState } from '@/store/schema';
import { ChoiceButton, ChoiceList } from './parts';
import { useSay } from './say';
import { SkillTicks } from './skill-ticks';
import type { StepProps } from './types';

/** The scenarios for this person: the specialty's two situations when defined, else the kit's two (R-76), or three from their first world (bible 9.1). */
export function scenarioIds(state: CvState): string[] {
  const exp = state.experiences.find((e) => kitForRole(e.roleId));
  const kit = kitForRole(exp?.roleId);
  if (kit) return specialtyOf(exp)?.scenarios ?? kit.scenarios;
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

/** A small drawing and "Practical skills" (R-89, R-98). */
function TypeHeading({ type, as: Tag }: { type: SkillType; as: 'h2' | 'h3' }) {
  const t = useMarketT();
  return (
    <div className="flex items-center gap-2.5">
      <SkillArt type={type} className="size-7" />
      <Tag className="min-w-0 text-lg leading-tight font-semibold">{t(`journey.type_${type}`)}</Tag>
    </div>
  );
}

/** S3.6: the skill list. Tick the skills found (R-102), then order them. The CV shows as many as it has room for. */
export function SkillListStep({ state, nav, frame, ui }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const [pending] = useState(() => {
    const basics = state.tools.filter((x) => x.ladder === 'help' && !state.skills.some((s) => s.skillId === x.skillId)).map((x) => x.skillId);
    // "Skip for now" on the ladder (S3.5): the tools picked are still here to tick, so none is lost.
    const unrated = bestOf(state, 'tools').filter((id) => !state.tools.some((x) => x.skillId === id) && !state.skills.some((s) => s.skillId === id));
    return [...new Set([...unrated, ...pendingSuggestions(state), ...basics])];
  });
  const groups = SKILL_TYPES.map((type) => ({ type, ids: pending.filter((id) => typeOfSkill(id) === type) })).filter((g) => g.ids.length > 0);
  const [picked] = useState(() => pickedWithoutExample(state).filter((id) => !pending.includes(id)));
  const [reasons] = useState(() => skillReasons(state, [...pending, ...picked], ui));
  const [pickedShown, setPickedShown] = useState(4);
  const added = state.skills.filter((s) => s.status === 'added').sort((a, b) => a.order - b.order);
  const addedByType = SKILL_TYPES.map((type) => ({ type, list: added.filter((s) => typeOfSkill(s.skillId) === type) })).filter((g) => g.list.length > 0);
  const chosen = chosenSkills(state);

  const nameOf = (id: string) => {
    const name = skillOf(state, id);
    return name ? say(name.name) : id;
  };

  return (
    <StepFrame {...frame} question={t('questions.S3_6')} mood="proud" onContinue={() => nav.finish()}>
      {groups.map((g) => (
        <section key={g.type} className="flex flex-col gap-3">
          <TypeHeading type={g.type} as="h2" />
          <SkillTicks ids={g.ids} reasons={reasons} state={state} nav={nav} label={t(`journey.type_${g.type}`)} />
        </section>
      ))}
      {picked.length ? (
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="font-heading text-lg font-semibold">{t('journey.pick_left')}</h2>
            <p className="text-sm text-muted-foreground">{t('journey.pick_left_hint')}</p>
          </div>
          <SkillTicks ids={picked.slice(0, pickedShown)} reasons={reasons} state={state} nav={nav} label={t('journey.pick_left')} />
          {pickedShown < picked.length ? (
            <Button variant="outline" className="self-start" onClick={() => setPickedShown(picked.length)}>
              {t('common.show_more')}
            </Button>
          ) : null}
        </section>
      ) : null}
      {added.length ? (
        <section id="skill-list" className="flex scroll-mt-24 flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold">{t('common.your_cv')}</h2>
          <p className="text-sm text-muted-foreground">{t('journey.skills_count', { n: chosen.length, max: skillsMax(state) })}</p>
          {addedByType.map(({ type, list }) => (
            <div key={type} className="mt-2 flex flex-col gap-2">
              <TypeHeading type={type} as="h3" />
              {/* The CV has one line for each type, so a skill moves among its own type. */}
              <SwapList
                as="ol"
                ids={list.map((s) => s.skillId)}
                nameOf={nameOf}
                onSave={(order) => nav.apply((d) => arrangeSkills(d, order))}
                className="bg-card shadow-raise"
                words={(id) => <span className={cn('min-w-min flex-1 basis-34 py-2 font-semibold', !chosen.includes(id) && 'text-muted-foreground')}>{nameOf(id)}</span>}
                buttons={(id) => (
                  <Button variant="ghost" size="icon" aria-label={`${t('common.not_now')}: ${nameOf(id)}`} onClick={() => nav.apply((d) => decide(d, id, 'notNow'))}>
                    <X aria-hidden="true" />
                  </Button>
                )}
              />
            </div>
          ))}
        </section>
      ) : null}
    </StepFrame>
  );
}
