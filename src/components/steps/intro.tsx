'use client';

import { useState } from 'react';
import { EditText } from '@/components/cv/edit-text';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { introDurations, introFields, introGoals } from '@/content/generated/lists';
import { pick } from '@/content/pick';
import type { IntroFieldId } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { WORLD_ICONS } from './experience';
import { introDuration, introField } from '@/lib/cv/intro-fields';
import { asksGoal, INTRO_SKILLS_MAX, introExample, introExamples, introFieldChoices, introSkillOptions, introSkills, introSuggestion, introText, introWho } from '@/lib/cv/intro';
import { ownWords, writeOwn } from '@/lib/cv/own-words';
import { skillOf } from '@/lib/skills/infer';
import type { CvState } from '@/store/schema';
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

type Words = Pick<StepProps, 'cv' | 'ui' | 'market'>;

/** The words as they will be on the CV, with their meaning when the app is in the other language. */
function Preview({ state, write = introSuggestion, cv, ui, market }: { state: CvState; write?: typeof introText } & Words) {
  const text = write(state, cv, market);
  if (!text) return null;
  // A text they wrote has no translation, unless they wrote that one too.
  const meaning = ui !== cv && !(write === introText && ownWords(state.profile.own, cv) && !ownWords(state.profile.own, ui)) ? write(state, ui, market) : undefined;
  return (
    <div id="intro-preview" className="w-full rounded-card bg-card p-4 shadow-raise">
      <p lang={cv} className="text-lg font-semibold">
        {text}
      </p>
      {meaning && meaning !== text ? <p className="mt-1 text-sm text-muted-foreground">{meaning}</p> : null}
    </div>
  );
}

/** S6.1: who the person is, from the jobs and how long (R-17: built from earlier answers). */
export function Intro1Step({ state, nav, frame, cv, ui, market }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const options = introFieldChoices(state, cv, market);
  const [field, setField] = useState<IntroFieldId>(introField(state) ?? options[0]!);
  const [duration, setDuration] = useState(state.profile.duration ?? introDuration(state, field));
  const chooseField = (id: IntroFieldId) => {
    if (id === field) return;
    setField(id);
    // The years belong to the jobs the sentence is about, so they change with it.
    setDuration(introDuration(state, id));
  };
  const draft: CvState = { ...state, profile: { ...state.profile, fields: [field, ...options.filter((o) => o !== field)], duration } };
  return (
    <StepFrame
      {...frame}
      question={t('questions.S6_1')}
      onContinue={() =>
        nav.finish((d) => {
          d.profile.fields = draft.profile.fields;
          d.profile.duration = duration;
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
        items={introDurations.filter((d) => d.id !== 'lt1').map((d) => ({ id: d.id, label: say(d.label) }))}
        selected={duration ? [duration] : []}
        onToggle={(id) => setDuration(duration === id ? undefined : id)}
        label={t('questions.S6_1')}
      />
      <p className="text-sm text-muted-foreground">{t('journey.lt1_note')}</p>
      <Preview state={draft} write={introWho} cv={cv} ui={ui} market={market} />
    </StepFrame>
  );
}

/** S6.2: the example that shows the work best, the skills to name, and the goal for a first CV (R-123). All are filled in already. */
export function Intro2Step({ state, nav, frame, cv, ui, market }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const examples = introExamples(state, cv, market);
  const meanings = introExamples(state, ui, market);
  const options = introSkillOptions(state);
  const [example, setExample] = useState(introExample(state, cv, market)?.id);
  const [skills, setSkills] = useState(introSkills(state));
  const [goal, setGoal] = useState(state.profile.goal);
  const draft: CvState = { ...state, profile: { ...state.profile, example, skills, goal } };
  return (
    <StepFrame
      {...frame}
      question={t('questions.S6_2')}
      onContinue={() =>
        nav.finish((d) => {
          d.profile.example = example;
          d.profile.skills = skills;
          d.profile.goal = goal;
        })
      }
    >
      {examples.length ? (
        <ChoiceList label={t('journey.intro_example')}>
          {examples.map((x, i) => (
            <ChoiceButton key={x.id} compact lang={cv} selected={example === x.id} onClick={() => setExample(x.id)} hint={ui !== cv ? <span lang={ui}>{meanings[i]?.text}</span> : undefined}>
              {x.text}
            </ChoiceButton>
          ))}
        </ChoiceList>
      ) : (
        <p className="text-muted-foreground">{t('journey.example_line')}</p>
      )}
      {options.length ? (
        <section className="flex flex-col gap-2">
          <h2 className="font-semibold">{t('journey.intro_skills_pick')}</h2>
          <ChipGroup
            items={options.map((id) => ({ id, label: say(skillOf(state, id)!.name) }))}
            selected={skills}
            max={INTRO_SKILLS_MAX}
            onToggle={(id) => setSkills((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))}
            label={t('journey.intro_skills_pick')}
          />
        </section>
      ) : null}
      {asksGoal(state) ? (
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
      ) : null}
      <Preview state={draft} cv={cv} ui={ui} market={market} />
    </StepFrame>
  );
}

/** S6.3: the intro. "Good for now", "Try another example", or their own words (R-126). */
export function IntroReviewStep({ state, nav, frame, cv, ui, market }: StepProps) {
  const t = useMarketT();
  const text = introText(state, cv, market);
  const own = Boolean(ownWords(state.profile.own, cv));
  const suggestion = introSuggestion(state, cv, market);
  const examples = introExamples(state, cv, market);
  const now = examples.findIndex((x) => x.id === introExample(state, cv, market)?.id);
  return (
    <StepFrame
      {...frame}
      question={t('questions.S6_3')}
      mood="eager-ready"
      ways={
        text && !own && examples.length > 1 ? (
          <Button variant="ghost" size="sm" onClick={() => nav.apply((d) => void (d.profile.example = examples[(now + 1) % examples.length]!.id))}>
            {t('journey.another_example')}
          </Button>
        ) : undefined
      }
      onContinue={() => nav.finish()}
      continueLabel={t('common.good_for_now')}
    >
      <EditText text={text} suggestion={suggestion} own={own} lang={cv} onWrite={(words) => nav.apply((d) => writeOwn(d.profile, cv, words, suggestion))}>
        {text ? <Preview state={state} write={introText} cv={cv} ui={ui} market={market} /> : <p className="text-muted-foreground">{t('journey.example_line')}</p>}
      </EditText>
    </StepFrame>
  );
}
