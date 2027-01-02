'use client';

import { YearPicker } from '@/components/ui/year-picker';
import { useState } from 'react';
import { flyToCv } from '@/components/cv/fly-to-cv';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { cvWords } from '@/content/generated/lists';
import { pick } from '@/content/pick';
import { useMarketT } from '@/i18n/use-market-t';
import { blankExperience, experienceHere } from '@/lib/journey/actions';
import { CHOICE_IDS, choiceOf, choose, rolesForChoice, type Choice } from '@/lib/journey/kinds';
import { decksOf, pickedWorlds, worldName, worldsToShow, type WorldId } from '@/lib/journey/worlds';
import { closestJob, findExactJob, jobByIds, jobOf, keepsTyped, namesAPlace, sameJob, suggestRolesFromCards, type JobMatch } from '@/lib/roles/match';
import { cn } from '@/lib/utils';
import type { Experience, YearMonth } from '@/store/schema';
import { ChoiceButton, ChoiceCard, ChoiceList, TextField } from './parts';
import { RolePicker } from './role-picker';
import type { StepProps } from './types';
import { useDraft, useKeep } from './use-draft';

export const expOf = (state: StepProps['state'], itemId?: string): Experience | undefined => state.experiences.find((e) => e.id === itemId);

/** The same question in the words of the answer to S2.1, so it makes sense on its own (R-84): "What type of volunteer work was it?" */
export const kindSuffix = (exp?: Experience) =>
  exp?.choice === 'internship' ? 'i' : exp?.choice === 'family' ? 'h' : exp?.choice === 'project' || exp?.choice === 'school' ? 'p' : exp?.kind === 'paid' ? '' : exp?.kind === 'volunteer' ? 'v' : 'o';

export const CHOICE_ICONS: Record<Choice, ClayIconName> = {
  paid: 'briefcase',
  internship: 'badge',
  odd: 'coin',
  volunteer: 'heart',
  family: 'home',
  school: 'backpack',
  team: 'people',
  project: 'bulb',
};

/** S2.1: what kind of experience, in eight choices (R-94). Decides the CV section (PRD 6.2). */
export function KindStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const picked = choiceOf(expOf(state, entry.itemId));
  return (
    <StepFrame
      {...frame}
      question={t('questions.S2_1')}
      hint={t('journey.kind_hint')}
      ways={
        <Button variant="ghost" size="sm" onClick={() => nav.finish((d) => void experienceHere(d))}>
          {t('common.not_sure')}
        </Button>
      }
    >
      <div role="group" aria-label={t('questions.S2_1')} className="@container">
        <div className="grid grid-cols-2 gap-2.5 @lg:gap-3.5">
          {CHOICE_IDS.map((id) => (
          <ChoiceCard
            key={id}
            small="row"
            flies="tab"
            icon={<ClayIcon name={CHOICE_ICONS[id]} className="size-11" />}
            selected={picked === id}
            onClick={() => nav.finish((d) => choose(experienceHere(d), id))}
          >
            {t(`journey.kind_${id}`)}
          </ChoiceCard>
        ))}
        </div>
      </div>
    </StepFrame>
  );
}

export const WORLD_ICONS: Record<WorldId, ClayIconName> = {
  stores: 'bag',
  food: 'cup',
  shops: 'cup',
  hotels: 'globe',
  office: 'clipboard',
  tech: 'monitor',
  digital: 'palette',
  teaching: 'backpack',
  childcare: 'home',
  health: 'medical',
  warehouse: 'box',
  driving: 'truck',
  trades: 'wrench',
  cleaning: 'broom',
  nature: 'leaf',
  animals: 'paw',
  beauty: 'scissors',
  security: 'shield',
  events: 'star',
  other: 'puzzle',
};

/** S2.2: the type of work, one or two (R-95). "Not sure" uses the universal deck. */
export function WorldStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const exp = expOf(state, entry.itemId);
  const suffix = kindSuffix(exp);
  const question = t(`questions.S2_2${suffix === 'h' ? 'o' : suffix}`); // not asked for family (R-94)
  const [chosen, setChosen] = useState(() => pickedWorlds(exp));
  useDraft({ worlds: chosen });
  const toggle = (id: WorldId) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < 2 ? [...c, id] : c));

  const write = (e: Experience, ids: WorldId[]) => {
    e.worlds = ids.length ? ids : undefined;
    e.decks = decksOf(ids);
  };
  useKeep((d) => write(experienceHere(d), chosen));
  const save = (ids: WorldId[]) => nav.finish((d) => write(experienceHere(d), ids));

  return (
    <StepFrame
      {...frame}
      question={question}
      hint={t('journey.world_hint')}
      note={chosen.length > 0 ? t('journey.picked_world') : undefined}
      ways={
        <Button variant="ghost" size="sm" onClick={() => save([])}>
          {t('common.not_sure')}
        </Button>
      }
      onContinue={() => save(chosen)}
      continueDisabled={chosen.length === 0}
    >
      <div role="group" aria-label={question} className="@container">
        <div className="grid grid-cols-2 gap-2.5 @lg:grid-cols-3 @lg:gap-3.5">
          {worldsToShow(exp).map((id) => (
            <ChoiceCard
              key={id}
              small="tile"
              flies="tab"
              selected={chosen.includes(id)}
              disabled={!chosen.includes(id) && chosen.length >= 2}
              icon={<ClayIcon name={WORLD_ICONS[id]} className="size-11" />}
              onClick={() => toggle(id)}
            >
              {t(worldName(id, exp?.kind === 'volunteer'))}
            </ChoiceCard>
          ))}
        </div>
      </div>
    </StepFrame>
  );
}

/** S2.3 (and S2.5b after sorting tasks): instant bilingual role search + custom wording (R-06, R-40). */
export function RoleStep({ entry, state, nav, frame, ui, cv, market }: StepProps) {
  const t = useMarketT();
  const exp = expOf(state, entry.itemId);
  const afterTasks = entry.def.kind === 'roleAfter';
  const suggestions = (afterTasks ? suggestRolesFromCards(exp, 5) : rolesForChoice(exp))?.map(jobOf);
  // The typed title and the closest job are two answers (R-114): one is for the CV, the other for the questions.
  const own = exp?.customTitle;
  const [saved] = useState(own?.[cv]?.trim() || own?.[cv === 'en' ? 'fr' : 'en']?.trim() || '');
  const [text, setText] = useState(saved);
  // undefined: not chosen, so the clear one is picked for them. null: "None of these".
  const [chosen, setChosen] = useState<JobMatch | null | undefined>(() => jobByIds(exp ?? {}) ?? (saved ? null : undefined));
  const [wants, setWants] = useState<boolean | undefined>(saved ? true : undefined);
  const [form, setForm] = useState<'f' | 'm'>(exp?.titleForm ?? 'f');
  const job = chosen === undefined ? closestJob(text) : chosen;
  // "Dollarama" is where they worked, not a title: nothing goes on the CV until a job, or "None of these", is picked.
  const undecided = job === undefined && namesAPlace(text);
  const typed = Boolean(text.trim()) && !undecided && (job ? (wants ?? keepsTyped(text, job)) : true);

  const canSave = Boolean(job || (text.trim() && !undecided));
  const question = afterTasks ? t('journey.role_after_question') : t(`questions.S2_3${kindSuffix(exp)}`);

  const write = (e: Experience) => {
    const prevRole = e.roleId;
    e.roleId = job?.roleId;
    e.focus = job?.focus;
    if (prevRole !== e.roleId) e.alsoFocus = [];
    e.titleForm = findExactJob(text)?.form ?? form;
    // The other language's version goes with the same words only.
    if (!typed) e.customTitle = undefined;
    else if (text.trim() !== saved) e.customTitle = { [cv]: text.trim() };
    if (!afterTasks) e.nameLater = false;
  };
  const now = { customTitle: exp?.customTitle, titleForm: form } as Experience;
  write(now);
  useDraft({ role: canSave ? { roleId: now.roleId, focus: now.focus, customTitle: now.customTitle, titleForm: now.titleForm } : {} });
  useKeep((d) => canSave && write(experienceHere(d)));

  const save = () => {
    if (!canSave) return;
    // The title lands in the CV now, so this is when it flies there.
    flyToCv(document.querySelector('#step [data-title-pick]'));
    nav.finish((d) => write(experienceHere(d)));
  };

  const deferRole = () =>
    nav.finish((d) => {
      const e = experienceHere(d);
      e.nameLater = true;
      e.roleId = undefined;
      e.focus = undefined;
      e.alsoFocus = [];
      e.customTitle = undefined;
    });

  return (
    <StepFrame
      {...frame}
      question={question}
      hint={t(afterTasks ? 'journey.role_after_hint' : 'journey.role_search_hint')}
      ways={
        !afterTasks ? (
          <Button variant="ghost" size="sm" onClick={deferRole}>
            {t('journey.role_name_later')}
          </Button>
        ) : undefined
      }
      onContinue={save}
      continueDisabled={!canSave}
    >
      <RolePicker
        suggestions={suggestions}
        decks={exp?.decks ?? []}
        kind={exp?.kind}
        world={pickedWorlds(exp)[0]}
        ui={ui}
        cv={cv}
        market={market}
        text={text}
        job={job}
        typed={typed}
        form={form}
        onText={(value) => {
          setText(value);
          setChosen(undefined);
          setWants(undefined);
        }}
        onJob={(next) => {
          // Tapping the picked one again keeps it; another job starts from the usual title.
          if (!next || !sameJob(next, job ?? undefined)) setWants(undefined);
          setChosen(next);
        }}
        onTyped={setWants}
        onClear={() => {
          setText('');
          setChosen(undefined);
          setWants(undefined);
        }}
        onFormChange={setForm}
        onSubmit={save}
      />
    </StepFrame>
  );
}

function monthNames(ui: 'en' | 'fr'): string[] {
  const names = pick(cvWords.months!, ui, 'CA').split(', ');
  return names.map((n) => n.charAt(0).toLocaleUpperCase(ui) + n.slice(1));
}

/** Month and year buttons (R-06: dates use pickers). The year opens a grid of 12 years at a time. */
function MonthYear({
  label,
  value,
  onChange,
  noMonth,
  ui,
  minYear = 1960,
  minMonth,
}: {
  label: string;
  value?: YearMonth;
  onChange: (v: YearMonth | undefined) => void;
  noMonth: boolean;
  ui: 'en' | 'fr';
  minYear?: number;
  minMonth?: number;
}) {
  const t = useMarketT();
  const now = new Date().getFullYear();
  const months = monthNames(ui);
  return (
    <fieldset className="flex flex-col gap-2 border-0 p-0">
      <legend className="mb-1.5 block font-semibold">{label}</legend>
      <YearPicker
        label={`${label}, ${t('journey.year')}`}
        value={value?.year}
        min={minYear}
        max={now}
        onChange={(y) => onChange(y ? { year: y, month: noMonth ? undefined : value?.month } : undefined)}
      />
      {!noMonth && value?.year ? (
        <div
          role="group"
          aria-label={`${label}, ${t('journey.month')}`}
          className="grid grid-cols-3 gap-1.5 rounded-card bg-black/25 p-2 shadow-[inset_0_2px_6px_rgb(0_0_0/0.45)] sm:grid-cols-4"
        >
          {months.map((m, i) => {
            const monthNum = i + 1;
            const tooEarly = Boolean(minMonth && monthNum < minMonth);
            return (
              <button
                key={m}
                type="button"
                disabled={tooEarly}
                aria-pressed={value.month === monthNum}
                onClick={() => onChange({ year: value.year, month: value.month === monthNum ? undefined : monthNum })}
                className={cn(
                  'min-h-12 rounded-control px-1 text-sm font-semibold shadow-raise transition-colors disabled:opacity-40',
                  value.month === monthNum ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent',
                )}
              >
                {m}
              </button>
            );
          })}
        </div>
      ) : null}
    </fieldset>
  );
}

/** S2.4: place and dates, both optional. "I still do this" and "I don't remember the month". */
export function PlaceDatesStep({ entry, state, nav, frame, ui }: StepProps) {
  const t = useMarketT();
  const exp = expOf(state, entry.itemId);
  const [place, setPlace] = useState(exp?.place ?? '');
  const [start, setStart] = useState<YearMonth | undefined>(exp?.start);
  const [end, setEnd] = useState<YearMonth | undefined>(exp?.end);
  const [current, setCurrent] = useState(exp?.current ?? false);
  const [noMonth, setNoMonth] = useState(Boolean(exp?.start && !exp.start.month));
  const strip = (v?: YearMonth) => (v && noMonth ? { year: v.year } : v);

  const write = (e: Experience) => {
    e.place = place.trim();
    e.start = strip(start);
    e.end = current ? undefined : strip(end);
    e.current = current;
  };
  useKeep((d) => write(experienceHere(d)));

  const handleStart = (next: YearMonth | undefined) => {
    setStart(next);
    if (next && end) {
      if (end.year < next.year) setEnd(undefined);
      else if (end.year === next.year && next.month && end.month && end.month < next.month) setEnd({ year: end.year });
    }
  };

  return (
    <StepFrame
      {...frame}
      question={t(`questions.S2_4${kindSuffix(exp)}`)}
      hint={t('journey.both_optional')}
      onContinue={() => nav.finish((d) => write(experienceHere(d)))}
    >
      <div className="flex flex-col gap-5">
        <TextField label={t('journey.place_label')} value={place} onChange={setPlace} placeholder={t('journey.place_example')} />
        <MonthYear label={t('journey.start_label')} value={start} onChange={handleStart} noMonth={noMonth} ui={ui} />
        {!current ? (
          <MonthYear
            label={t('journey.end_label')}
            value={end}
            onChange={setEnd}
            noMonth={noMonth}
            ui={ui}
            minYear={start?.year ?? 1960}
            minMonth={start?.year && end?.year === start.year ? start.month : undefined}
          />
        ) : null}
        <div className="flex flex-wrap gap-2 pt-1">
          <Chip selected={current} onSelectedChange={setCurrent}>
            {t('journey.still_here')}
          </Chip>
          <Chip selected={noMonth} onSelectedChange={setNoMonth}>
            {t('journey.no_month')}
          </Chip>
        </div>
      </div>
    </StepFrame>
  );
}

/** S2.8: another experience? A yes starts the stage-2 steps again for a new one. */
export function AnotherStep({ nav, frame }: StepProps) {
  const t = useMarketT();
  return (
    <StepFrame {...frame} question={t('questions.S2_8')} mood="eager-ready">
      <ChoiceList>
        <ChoiceButton
          icon={<ClayIcon name="briefcase" className="size-11" />}
          onClick={() =>
            nav.finish((d) => {
              d.experiences.push(blankExperience());
            })
          }
        >
          {t('journey.another_yes')}
        </ChoiceButton>
        <ChoiceButton icon={<ClayIcon name="plane" className="size-11" />} onClick={() => nav.finish()}>
          {t('common.not_now')}
        </ChoiceButton>
      </ChoiceList>
    </StepFrame>
  );
}

