'use client';

import { YearPicker } from '@/components/ui/year-picker';
import { useState } from 'react';
import { flyToCv } from '@/components/cv/fly-to-cv';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { decks } from '@/content/generated/decks';
import { cvWords } from '@/content/generated/lists';
import { pick } from '@/content/pick';
import type { DeckId } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { blankExperience, experienceHere } from '@/lib/journey/actions';
import { CHOICE_IDS, choiceOf, choose, rolesForChoice, type Choice } from '@/lib/journey/kinds';
import { findExactRole, suggestRolesFromCards } from '@/lib/roles/match';
import { cn } from '@/lib/utils';
import type { Experience, YearMonth } from '@/store/schema';
import { ChoiceButton, ChoiceCard, ChoiceList, TextField } from './parts';
import { RolePicker } from './role-picker';
import { useSay } from './say';
import type { StepProps } from './types';

export const expOf = (state: StepProps['state'], itemId?: string): Experience | undefined => state.experiences.find((e) => e.id === itemId);

/** The same question in the words of the answer to S2.1, so it makes sense on its own (R-84): "Where did you volunteer?" */
export const kindSuffix = (exp?: Experience) =>
  exp?.choice === 'internship' ? 'i' : exp?.choice === 'family' ? 'h' : exp?.kind === 'paid' ? '' : exp?.kind === 'volunteer' ? 'v' : 'o';

const CHOICE_ICONS: Record<Choice, ClayIconName> = {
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
            small
            icon={<ClayIcon name={CHOICE_ICONS[id]} className="size-11" />}
            selected={picked === id}
            toCv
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

type WorldMessageKey =
  | 'journey.world_warehouse'
  | 'journey.world_trades'
  | 'journey.world_health'
  | 'journey.world_outdoors'
  | 'journey.world_events';
type WorldOption = { id: string; deck: DeckId; icon: ClayIconName; messageKey?: WorldMessageKey };

const WORLD_OPTIONS: WorldOption[] = [
  { id: 'shops', deck: 'shops', icon: 'cup' },
  { id: 'office', deck: 'office', icon: 'clipboard' },
  { id: 'digital', deck: 'digital', icon: 'palette' },
  { id: 'school', deck: 'school', icon: 'backpack' },
  { id: 'caring', deck: 'caring', icon: 'home' },
  { id: 'warehouse', deck: 'shops', icon: 'box', messageKey: 'journey.world_warehouse' },
  { id: 'trades', deck: 'universal', icon: 'wrench', messageKey: 'journey.world_trades' },
  { id: 'health', deck: 'caring', icon: 'medical', messageKey: 'journey.world_health' },
  { id: 'outdoors', deck: 'universal', icon: 'leaf', messageKey: 'journey.world_outdoors' },
  { id: 'events', deck: 'school', icon: 'star', messageKey: 'journey.world_events' },
];

/** S2.2: pick one or two worlds. "Not sure" uses the universal deck. */
export function WorldStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const exp = expOf(state, entry.itemId);
  const suffix = kindSuffix(exp);
  const question = t(`questions.S2_2${suffix === 'h' ? 'o' : suffix}`); // not asked for family (R-94)
  const [chosen, setChosen] = useState<string[]>(exp?.worlds ?? exp?.decks.filter((d) => d !== 'universal') ?? []);
  const toggle = (id: string) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < 2 ? [...c, id] : c));

  const labelOf = (w: WorldOption) => {
    if (w.messageKey) return t(w.messageKey);
    const deck = decks.find((d) => d.id === w.id);
    return deck ? say(deck.tile) : w.id;
  };

  const save = (worldIds: string[]) =>
    nav.finish((d) => {
      const e = experienceHere(d);
      e.worlds = worldIds.length ? worldIds : undefined;
      const mapped = worldIds
        .map((id) => WORLD_OPTIONS.find((w) => w.id === id)?.deck)
        .filter((x): x is DeckId => Boolean(x));
      const unique = [...new Set(mapped)].slice(0, 2);
      e.decks = unique.length ? unique : ['universal'];
    });

  return (
    <StepFrame
      {...frame}
      question={question}
      hint={t('journey.world_hint')}
      ways={
        <Button variant="ghost" size="sm" onClick={() => save([])}>
          {t('common.not_sure')}
        </Button>
      }
      onContinue={() => save(chosen)}
      continueDisabled={chosen.length === 0}
    >
      <div role="group" aria-label={question} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
        {WORLD_OPTIONS.map((w) => {
          const on = chosen.includes(w.id);
          return (
            <ChoiceCard
              key={w.id}
              selected={on}
              toCv
              disabled={!on && chosen.length >= 2}
              icon={<ClayIcon name={w.icon} className="size-11" />}
              onClick={() => toggle(w.id)}
            >
              {labelOf(w)}
            </ChoiceCard>
          );
        })}
      </div>
    </StepFrame>
  );
}

/** S2.3 (and S2.5b after sorting tasks): instant bilingual role search + custom wording (R-06, R-40). */
export function RoleStep({ entry, state, nav, frame, ui, cv, market }: StepProps) {
  const t = useMarketT();
  const exp = expOf(state, entry.itemId);
  const afterTasks = entry.def.kind === 'roleAfter';
  const suggestions = afterTasks ? suggestRolesFromCards(exp, 5) : rolesForChoice(exp);
  const [roleId, setRoleId] = useState<string | undefined>(exp?.roleId);
  const [customText, setCustomText] = useState(exp?.customTitle?.[cv] ?? '');
  const [form, setForm] = useState<'f' | 'm'>(exp?.titleForm ?? 'f');

  const canSave = Boolean(roleId || customText.trim());
  const question = afterTasks ? t('journey.role_after_question') : t(`questions.S2_3${kindSuffix(exp)}`);

  const save = () => {
    if (!canSave) return;
    // The title lands in the CV now, so this is when it flies there.
    flyToCv(document.querySelector('#step [data-title-pick]'));
    const resolvedId = roleId ?? findExactRole(customText)?.id;
    nav.finish((d) => {
      const e = experienceHere(d);
      if (resolvedId) {
        e.roleId = resolvedId;
        e.customTitle = undefined;
        e.titleForm = form;
      } else {
        e.roleId = undefined;
        e.customTitle = { ...e.customTitle, [cv]: customText.trim() };
      }
      if (!afterTasks) e.nameLater = false;
    });
  };

  const deferRole = () =>
    nav.finish((d) => {
      const e = experienceHere(d);
      e.nameLater = true;
      e.roleId = undefined;
      e.customTitle = undefined;
    });

  return (
    <StepFrame
      {...frame}
      question={question}
      hint={afterTasks ? t('journey.role_after_hint') : undefined}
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
        ui={ui}
        cv={cv}
        market={market}
        roleId={roleId}
        customText={customText}
        form={form}
        onSelectRole={(id) => {
          setRoleId(id);
          setCustomText('');
        }}
        onClearRole={() => setRoleId(undefined)}
        onCustomChange={(text) => {
          setCustomText(text);
          setRoleId(undefined);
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
      onContinue={() =>
        nav.finish((d) => {
          const e = experienceHere(d);
          e.place = place.trim();
          e.start = strip(start);
          e.end = current ? undefined : strip(end);
          e.current = current;
        })
      }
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

