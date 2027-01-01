'use client';

import { useState } from 'react';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { introDurations, introFields, introGoals } from '@/content/generated/lists';
import { skills as allSkills } from '@/content/generated/skills';
import { pick } from '@/content/pick';
import type { IntroFieldId } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { WORLD_ICONS } from './experience';
import { introDuration, introField, introFieldOptions } from '@/lib/cv/intro-fields';
import { introText } from '@/lib/cv/view';
import { chosenSkills, topSoftSkills } from '@/lib/skills/infer';
import type { CvState } from '@/store/schema';
import { LinePreview } from './discover';
import { ChipGroup, ChoiceButton, ChoiceList } from './parts';
import { useSay } from './say';
import type { StepProps } from './types';

const INTRO_FIELD_ICONS: Record<IntroFieldId, ClayIconName> = {
  ...WORLD_ICONS,
  school: 'backpack',
  caring: 'home',
  universal: 'briefcase',
  it: 'monitor',
  ux: 'palette',
  'ux-research': 'magnifier',
  'ui-designer': 'palette',
  'product-designer': 'bulb',
  'design-systems': 'layers',
  dev: 'code',
  android: 'phone',
  ios: 'phone',
  mobile: 'phone',
  frontend: 'globe',
  backend: 'database',
  fullstack: 'code',
  games: 'star',
  qa: 'bug',
  data: 'chart',
  pm: 'calendar',
};

function Preview({ state, cv, ui, market }: { state: CvState } & Pick<StepProps, 'cv' | 'ui' | 'market'>) {
  const text = introText(state, cv, market);
  if (!text) return null;
  return <LinePreview text={text} meaning={ui !== cv ? introText(state, ui, market) : undefined} cv={cv} />;
}

/** S6.1: sentence 1, from the worlds or role kit used and how long (R-17: built from earlier answers). */
export function Intro1Step({ state, nav, frame, cv, ui, market }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const options = introFieldOptions(state);
  const [field, setField] = useState<IntroFieldId>(introField(state) ?? options[0]!);
  const [duration, setDuration] = useState(state.profile.duration ?? introDuration(state, field));
  const chooseField = (id: IntroFieldId) => {
    if (id === field) return;
    setField(id);
    // The years belong to the jobs the sentence is about, so they change with it.
    setDuration(introDuration(state, id));
  };
  const draft: CvState = { ...state, profile: { ...state.profile, fields: [field, ...options.filter((o) => o !== field)], duration, strengths: [], variant: 0 } };
  return (
    <StepFrame
      {...frame}
      question={t('questions.S6_1')}
      onContinue={() =>
        nav.finish((d) => {
          d.profile.fields = draft.profile.fields;
          d.profile.duration = duration;
          d.profile.variant = 0;
        })
      }
    >
      {options.length > 1 ? (
        <ChoiceList>
          {options.map((o) => (
            <ChoiceButton
              key={o}
              icon={<ClayIcon name={INTRO_FIELD_ICONS[o] ?? 'briefcase'} className="size-11" />}
              selected={field === o}
              onClick={() => chooseField(o)}
            >
              {`${say(introFields[o]!.field)} ${say(introFields[o]!.where)}`.replace(/^./, (c) => c.toLocaleUpperCase(ui))}
            </ChoiceButton>
          ))}
        </ChoiceList>
      ) : null}
      <ChipGroup
        items={introDurations.map((d) => ({ id: d.id, label: say(d.label) }))}
        selected={duration ? [duration] : []}
        onToggle={(id) => setDuration(duration === id ? undefined : id)}
        label={t('questions.S6_1')}
      />
      <Preview state={draft} cv={cv} ui={ui} market={market} />
    </StepFrame>
  );
}

/** S6.2: two strengths and what the person is looking for. */
export function Intro2Step({ state, nav, frame, cv, ui, market }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const [strengths, setStrengths] = useState<string[]>(state.profile.strengths.length === 2 ? state.profile.strengths : topSoftSkills(state));
  const [goal, setGoal] = useState(state.profile.goal);
  const [all, setAll] = useState(false);
  const mine = chosenSkills(state).filter((id) => id.startsWith('s.'));
  const soft = allSkills.filter((s) => s.id.startsWith('s.')).sort((a, b) => Number(mine.includes(b.id)) - Number(mine.includes(a.id)));
  const shown = all || mine.length < 2 ? soft : soft.filter((s) => mine.includes(s.id) || strengths.includes(s.id));
  const toggle = (id: string) => setStrengths((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 2 ? [...s, id] : [s[1]!, id]));
  const draft: CvState = { ...state, profile: { ...state.profile, strengths, goal, variant: 0 } };
  return (
    <StepFrame
      {...frame}
      question={t('questions.S6_2')}
      onContinue={() =>
        nav.finish((d) => {
          d.profile.strengths = strengths;
          d.profile.goal = goal;
          d.profile.variant = 0;
        })
      }
      continueDisabled={strengths.length !== 2 || !goal}
    >
      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">{t('journey.strengths')}</h2>
        <ChipGroup items={shown.map((s) => ({ id: s.id, label: say(s.name) }))} selected={strengths} onToggle={toggle} label={t('journey.strengths')} />
        {!all && shown.length < soft.length ? (
          <Button variant="outline" className="self-start" onClick={() => setAll(true)}>
            {t('common.show_more')}
          </Button>
        ) : null}
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="font-semibold">{t('journey.goal')}</h2>
        <ChipGroup
          items={introGoals.map((g) => {
            const text = pick(g.text, ui, market).replace(/^(a |an |d’un |d’une )/, '');
            return { id: g.id, label: say({ en: text, fr: text }).replace(/^./, (c) => c.toLocaleUpperCase(ui)) };
          })}
          selected={goal ? [goal] : []}
          onToggle={(id) => setGoal(goal === id ? undefined : id)}
          label={t('journey.goal')}
        />
      </section>
      <Preview state={draft} cv={cv} ui={ui} market={market} />
    </StepFrame>
  );
}

/** S6.3: the intro. "Good for now" or "Try another wording". */
export function IntroReviewStep({ state, nav, frame, cv, ui, market }: StepProps) {
  const t = useMarketT();
  const text = introText(state, cv, market);
  return (
    <StepFrame
      {...frame}
      question={t('questions.S6_3')}
      mood="eager-ready"
      ways={
        text ? (
          <Button variant="ghost" size="sm" onClick={() => nav.apply((d) => void (d.profile.variant += 1))}>
            {t('common.another_wording')}
          </Button>
        ) : undefined
      }
      onContinue={() => nav.finish()}
      continueLabel={t('common.good_for_now')}
    >
      {text ? <Preview state={state} cv={cv} ui={ui} market={market} /> : <p className="text-muted-foreground">{t('journey.example_line')}</p>}
    </StepFrame>
  );
}
