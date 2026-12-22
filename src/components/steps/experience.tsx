'use client';

import { YearPicker } from '@/components/ui/year-picker';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { decks } from '@/content/generated/decks';
import { cvWords } from '@/content/generated/lists';
import { pick, pickFr } from '@/content/pick';
import type { DeckId, Role } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import { blankExperience, experienceHere } from '@/lib/journey/actions';
import { cn } from '@/lib/utils';
import type { Experience, YearMonth } from '@/store/schema';
import { ChoiceButton, ChoiceList, TextField } from './parts';
import { useSay } from './say';
import type { StepProps } from './types';

export const expOf = (state: StepProps['state'], itemId?: string): Experience | undefined => state.experiences.find((e) => e.id === itemId);

/** S2.1: paid job, volunteering or something else. Decides the CV section (PRD 6.2). */
export function KindStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const exp = expOf(state, entry.itemId);
  const kinds = [
    { id: 'paid', key: 'journey.kind_paid', icon: 'briefcase' },
    { id: 'volunteer', key: 'journey.kind_volunteer', icon: 'heart' },
    { id: 'other', key: 'journey.kind_other', icon: 'puzzle' },
  ] as const;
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
      <ChoiceList>
        {kinds.map((k) => (
          <ChoiceButton
            key={k.id}
            icon={<ClayIcon name={k.icon} />}
            selected={exp?.kind === k.id}
            onClick={() =>
              nav.finish((d) => {
                experienceHere(d).kind = k.id;
              })
            }
          >
            {t(k.key)}
          </ChoiceButton>
        ))}
      </ChoiceList>
    </StepFrame>
  );
}

const WORLD_ICONS: Record<Exclude<DeckId, 'universal'>, ClayIconName> = {
  shops: 'cup',
  office: 'clipboard',
  digital: 'palette',
  school: 'backpack',
  caring: 'home',
};

/** S2.2: pick one or two worlds. "Not sure" uses the universal deck. */
export function WorldStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const exp = expOf(state, entry.itemId);
  const [chosen, setChosen] = useState<DeckId[]>(exp?.decks.filter((d) => d !== 'universal') ?? []);
  const toggle = (id: DeckId) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < 2 ? [...c, id] : c));
  const save = (ids: DeckId[]) =>
    nav.finish((d) => {
      const e = experienceHere(d);
      e.decks = ids;
    });
  return (
    <StepFrame
      {...frame}
      question={t('questions.S2_2')}
      ways={
        <Button variant="ghost" size="sm" onClick={() => save(['universal'])}>
          {t('common.not_sure')}
        </Button>
      }
      onContinue={() => save(chosen)}
      continueDisabled={chosen.length === 0}
    >
      <div role="group" aria-label={t('questions.S2_2')} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {decks
          .filter((d) => d.id !== 'universal')
          .map((d) => {
            const on = chosen.includes(d.id);
            return (
              <button
                key={d.id}
                type="button"
                aria-pressed={on}
                disabled={!on && chosen.length >= 2}
                onClick={() => toggle(d.id)}
                className={cn(
                  'edge flex min-h-24 items-center gap-4 rounded-card bg-card px-4 py-3 text-left text-lg font-semibold hover:bg-accent disabled:opacity-50',
                  on && 'bg-primary text-primary-foreground shadow-glow hover:bg-blurple-dark',
                )}
              >
                {d.id !== 'universal' ? <ClayIcon name={WORLD_ICONS[d.id]} className="size-14" /> : null}
                <span className="flex-1">{say(d.tile)}</span>
                {on ? <Check aria-hidden="true" className="size-6 shrink-0" strokeWidth={3} /> : null}
              </button>
            );
          })}
      </div>
    </StepFrame>
  );
}

const rolesFor = (deckIds: DeckId[]): Role[] => {
  const ids = deckIds.length ? deckIds : (['universal'] as DeckId[]);
  return ids.flatMap((id) => decks.find((d) => d.id === id)?.roles ?? []);
};

/** S2.3: the role, as chips from the deck. "Something else" opens a typed field (R-06). French CV: pick the form (R-40). */
export function RoleStep({ entry, state, nav, frame, ui, cv, market }: StepProps) {
  const t = useMarketT();
  const exp = expOf(state, entry.itemId);
  const roles = rolesFor(exp?.decks ?? []);
  const [roleId, setRoleId] = useState<string | undefined>(exp?.roleId);
  const [typing, setTyping] = useState(Boolean(exp?.customTitle?.[cv]) || (roles.length === 0 && !exp?.roleId));
  const [typed, setTyped] = useState(exp?.customTitle?.[cv] ?? '');
  const [form, setForm] = useState<'f' | 'm'>(exp?.titleForm ?? 'f');
  const role = roles.find((r) => r.id === roleId);
  const forms = role ? { f: pickFr(role.fr.f, market), m: pickFr(role.fr.m, market) } : null;
  const askForm = cv === 'fr' && forms && forms.f !== forms.m;

  const label = (r: Role) => {
    if (ui === 'en') return r.en;
    const f = pickFr(r.fr.f, market);
    const m = pickFr(r.fr.m, market);
    return f === m ? f : `${f} · ${m}`;
  };

  const save = () =>
    nav.finish((d) => {
      const e = experienceHere(d);
      if (typing) {
        e.roleId = undefined;
        e.customTitle = { ...e.customTitle, [cv]: typed.trim() };
      } else {
        e.roleId = roleId;
        e.titleForm = form;
      }
    });

  return (
    <StepFrame
      {...frame}
      question={t('questions.S2_3')}
      onContinue={save}
      continueDisabled={typing ? !typed.trim() : !roleId}
    >
      <div role="group" aria-label={t('questions.S2_3')} className="flex flex-wrap gap-2">
        {roles.map((r) => (
          <Chip
            key={r.id}
            selected={!typing && roleId === r.id}
            onSelectedChange={() => {
              setTyping(false);
              setRoleId(r.id);
            }}
          >
            {label(r)}
          </Chip>
        ))}
        <Chip selected={typing} onSelectedChange={() => setTyping(true)}>
          {t('journey.role_other')}
        </Chip>
      </div>
      {typing ? <TextField label={t('journey.role_typed')} value={typed} onChange={setTyped} lang={cv} onEnter={typed.trim() ? save : undefined} /> : null}
      {askForm && !typing && forms ? (
        <div role="group" aria-label={t('journey.title_form')} className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{t('journey.title_form')}</span>
          {(['f', 'm'] as const).map((k) => (
            <Chip key={k} lang="fr" selected={form === k} onSelectedChange={() => setForm(k)}>
              {forms[k]}
            </Chip>
          ))}
        </div>
      ) : null}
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
}: {
  label: string;
  value?: YearMonth;
  onChange: (v: YearMonth | undefined) => void;
  noMonth: boolean;
  ui: 'en' | 'fr';
}) {
  const t = useMarketT();
  const now = new Date().getFullYear();
  const months = monthNames(ui);
  return (
    <fieldset className="flex flex-col gap-2 rounded-card bg-card p-3 shadow-raise">
      <legend className="px-1 font-semibold">{label}</legend>
      <YearPicker
        label={`${label}, ${t('journey.year')}`}
        value={value?.year}
        min={1960}
        max={now}
        onChange={(y) => onChange(y ? { year: y, month: noMonth ? undefined : value?.month } : undefined)}
      />
      {!noMonth && value?.year ? (
        <div role="group" aria-label={`${label}, ${t('journey.month')}`} className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
          {months.map((m, i) => (
            <button
              key={m}
              type="button"
              aria-pressed={value.month === i + 1}
              onClick={() => onChange({ year: value.year, month: value.month === i + 1 ? undefined : i + 1 })}
              className={cn('min-h-12 rounded-control px-1 text-sm font-semibold hover:bg-accent', value.month === i + 1 ? 'bg-primary text-primary-foreground shadow-glow' : 'bg-accent shadow-raise')}
            >
              {m}
            </button>
          ))}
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
  return (
    <StepFrame
      {...frame}
      question={t('questions.S2_4')}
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
      <TextField label={t('journey.place_label')} value={place} onChange={setPlace} placeholder={t('journey.place_example')} />
      <MonthYear label={t('journey.start_label')} value={start} onChange={setStart} noMonth={noMonth} ui={ui} />
      <div className="flex flex-wrap gap-2">
        <Chip selected={current} onSelectedChange={setCurrent}>
          {t('journey.still_here')}
        </Chip>
        <Chip selected={noMonth} onSelectedChange={setNoMonth}>
          {t('journey.no_month')}
        </Chip>
      </div>
      {!current ? <MonthYear label={t('journey.end_label')} value={end} onChange={setEnd} noMonth={noMonth} ui={ui} /> : null}
    </StepFrame>
  );
}

/** S2.8: another experience? A yes starts the stage-2 steps again for a new one. */
export function AnotherStep({ nav, frame }: StepProps) {
  const t = useMarketT();
  return (
    <StepFrame {...frame} question={t('questions.S2_8')} mood="happy">
      <ChoiceList>
        <ChoiceButton
          onClick={() =>
            nav.finish((d) => {
              d.experiences.push(blankExperience());
            })
          }
        >
          {t('journey.another_yes')}
        </ChoiceButton>
        <ChoiceButton onClick={() => nav.finish()}>{t('common.not_now')}</ChoiceButton>
      </ChoiceList>
    </StepFrame>
  );
}

