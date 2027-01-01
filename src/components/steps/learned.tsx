'use client';

import { YearPicker } from '@/components/ui/year-picker';
import { useState } from 'react';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { education as levels, languageLadder, languages } from '@/content/generated/lists';
import { useMarketT } from '@/i18n/use-market-t';
import { certificateChoices } from '@/lib/certificates';
import { LANGUAGE_LEVELS } from '@/lib/cv/levels';
import { blankEducation, educationHere } from '@/lib/journey/actions';
import { useSound } from '@/lib/sound/use-sound';
import type { Market } from '@/store/schema';
import { ChipGroup, ChoiceButton, ChoiceList, TextField } from './parts';
import { useSay } from './say';
import type { StepProps } from './types';

const forMarket = <T extends { market: Market }>(items: T[], market: Market) => items.filter((i) => i.market === market);

const eduOf = (state: StepProps['state'], itemId?: string) => state.education.find((e) => e.id === itemId);

const EDU_ICONS: Record<string, ClayIconName> = {
  'ca.hs': 'backpack',
  'ca.dep': 'wrench',
  'ca.dec': 'clipboard',
  'ca.aec': 'badge',
  'ca.trade': 'gear',
  'ca.ucert': 'bulb',
  'ca.bachelor': 'cap',
  'ca.master': 'star',
  'ca.foreign': 'globe',
  'us.hs': 'backpack',
  'us.ged': 'clipboard',
  'us.trade': 'gear',
  'us.ccert': 'badge',
  'us.associate': 'bulb',
  'us.bachelor': 'cap',
  'us.master': 'star',
  'us.foreign': 'globe',
  'fr.brevet': 'backpack',
  'fr.cap': 'wrench',
  'fr.bac': 'clipboard',
  'fr.bacpro': 'gear',
  'fr.bts': 'badge',
  'fr.but': 'bulb',
  'fr.licence': 'cap',
  'fr.master': 'star',
  'fr.foreign': 'globe',
  'ot.secondary': 'backpack',
  'ot.vocational': 'wrench',
  'ot.college': 'clipboard',
  'ot.bachelor': 'cap',
  'ot.master': 'star',
  'ot.other': 'globe',
};

const LANGUAGE_ICONS: readonly ClayIconName[] = ['star', 'briefcase', 'chat', 'wave'];

/** S4.1: highest level reached or in progress, by market (bible 11). */
export function EduLevelStep({ entry, state, nav, frame, market }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const edu = eduOf(state, entry.itemId);
  return (
    <StepFrame
      {...frame}
      question={t('questions.S4_1')}
      mood="cosy"
      ways={
        <Button variant="ghost" size="sm" onClick={nav.skip}>
          {t('common.none_of_these')}
        </Button>
      }
    >
      <ChoiceList>
        {forMarket(levels, market).map((level) => (
          <ChoiceButton
            key={level.id}
            icon={<ClayIcon name={EDU_ICONS[level.id] ?? 'cap'} className="size-11" />}
            selected={edu?.levelId === level.id}
            onClick={() =>
              nav.finish((d) => {
                educationHere(d).levelId = level.id;
              })
            }
          >
            {say(level.name)}
          </ChoiceButton>
        ))}
      </ChoiceList>
    </StepFrame>
  );
}

/** S4.2: school and program (optional). */
export function EduSchoolStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const edu = eduOf(state, entry.itemId);
  const [school, setSchool] = useState(edu?.school ?? '');
  const [program, setProgram] = useState(edu?.program ?? '');
  const save = () =>
    nav.finish((d) => {
      const e = educationHere(d);
      e.school = school.trim();
      e.program = program.trim();
    });
  return (
    <StepFrame {...frame} question={t('questions.S4_2')} mood="cosy" onContinue={save} continueDisabled={!school.trim()}>
      <TextField label={t('journey.school_label')} value={school} onChange={setSchool} onEnter={school.trim() ? save : undefined} />
      <TextField label={t('journey.program_label')} value={program} onChange={setProgram} onEnter={school.trim() ? save : undefined} />
    </StepFrame>
  );
}

/** S4.3: finished, still studying, or some courses; then the year. */
export function EduStatusStep({ entry, state, nav, frame }: StepProps) {
  const t = useMarketT();
  const edu = eduOf(state, entry.itemId);
  const [status, setStatus] = useState(edu?.status);
  const [year, setYear] = useState<number | undefined>(edu?.year);
  const now = new Date().getFullYear();
  const options = [
    { id: 'done', key: 'journey.edu_done' },
    { id: 'studying', key: 'journey.edu_studying' },
    { id: 'partial', key: 'journey.edu_partial' },
  ] as const;
  return (
    <StepFrame
      {...frame}
      question={t('questions.S4_3')}
      mood="cosy"
      onContinue={() =>
        nav.finish((d) => {
          const e = educationHere(d);
          e.status = status;
          e.year = year;
        })
      }
      continueDisabled={!status}
    >
      <div role="group" aria-label={t('questions.S4_3')} className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip
            key={o.id}
            selected={status === o.id}
            onSelectedChange={() => {
              setStatus(o.id);
              if (o.id === 'studying' && year && year < now) setYear(undefined);
            }}
          >
            {t(o.key)}
          </Chip>
        ))}
      </div>
      {status ? (
        <div className="flex flex-col gap-1.5">
          <span className="font-semibold">{status === 'studying' ? t('journey.year_expected') : t('journey.year_finished')}</span>
          <YearPicker
            key={status === 'studying' ? 'ahead' : 'past'}
            label={status === 'studying' ? t('journey.year_expected') : t('journey.year_finished')}
            value={year}
            min={status === 'studying' ? now : 1960}
            max={status === 'studying' ? now + 7 : now}
            onChange={setYear}
          />
        </div>
      ) : null}
    </StepFrame>
  );
}

/** S4.4: another school? */
export function EduAnotherStep({ nav, frame }: StepProps) {
  const t = useMarketT();
  return (
    <StepFrame {...frame} question={t('questions.S4_4')} mood="cosy">
      <ChoiceList>
        <ChoiceButton icon={<ClayIcon name="cap" className="size-11" />} onClick={() => nav.finish((d) => void d.education.push(blankEducation()))}>
          {t('journey.yes')}
        </ChoiceButton>
        <ChoiceButton icon={<ClayIcon name="plane" className="size-11" />} onClick={() => nav.finish()}>
          {t('common.not_now')}
        </ChoiceButton>
      </ChoiceList>
    </StepFrame>
  );
}

/** S5.1: languages spoken (bible 12). "Another language" opens a typed field. */
export function LanguagesStep({ state, nav, frame }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const [codes, setCodes] = useState(state.languages.filter((l) => l.code !== 'other').map((l) => l.code));
  const [other, setOther] = useState(state.languages.find((l) => l.code === 'other')?.customName ?? '');
  const [typing, setTyping] = useState(Boolean(other));
  const [all, setAll] = useState(false);
  const list = all ? languages : languages.slice(0, 12);
  const toggle = (code: string) => setCodes((c) => (c.includes(code) ? c.filter((x) => x !== code) : [...c, code]));
  const save = () =>
    nav.finish((d) => {
      const keep = (code: string) => d.languages.find((l) => l.code === code);
      d.languages = [
        ...codes.map((code) => keep(code) ?? { code }),
        ...(typing && other.trim() ? [{ ...(keep('other') ?? {}), code: 'other', customName: other.trim() }] : []),
      ];
    });
  const count = codes.length + (typing && other.trim() ? 1 : 0);
  const canSave = count > 0;
  return (
    <StepFrame {...frame} question={t('questions.S5_1')} note={count === 1 ? t('journey.map_one_language') : undefined} mood="happy" onContinue={save} continueDisabled={!canSave}>
      <ChipGroup items={list.map((l) => ({ id: l.code, label: say(l.name) }))} selected={codes} onToggle={toggle} label={t('questions.S5_1')} />
      <div className="flex flex-wrap gap-2">
        {!all ? (
          <Button variant="outline" onClick={() => setAll(true)}>
            {t('common.show_more')}
          </Button>
        ) : null}
        <Chip selected={typing} onSelectedChange={setTyping}>
          {t('journey.other_language')}
        </Chip>
      </div>
      {typing ? <TextField label={t('journey.other_language')} value={other} onChange={setOther} onEnter={canSave ? save : undefined} /> : null}
    </StepFrame>
  );
}

/** S5.2: how well, one language at a time. */
export function LanguageLadderStep({ state, nav, frame, topAt }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const play = useSound();
  const [index, setIndex] = useState(0);
  const lang = state.languages[index];
  if (!lang) return null;
  const known = languages.find((l) => l.code === lang.code);
  const name = known ? say(known.name) : (lang.customName ?? '');
  const choose = (i: number) => {
    play('select');
    const level = LANGUAGE_LEVELS[i];
    const change = (d: StepProps['state']) => {
      const l = d.languages[index];
      if (l) l.level = level;
    };
    if (index + 1 >= state.languages.length) nav.finish(change);
    else {
      nav.apply(change);
      setIndex(index + 1);
    }
  };
  return (
    <StepFrame
      {...frame}
      stepKey={`${frame.stepKey}:${index}`}
      question={t('questions.S5_2')}
      {...topAt(index / state.languages.length)}
      left={t('common.left_small', { n: state.languages.length - index })}
      mood="happy"
      onBack={index > 0 ? () => setIndex(index - 1) : frame.onBack}
    >
      <p className="rounded-card bg-card p-5 text-center text-2xl font-bold shadow-lift">{name}</p>
      <ChoiceList label={name}>
        {languageLadder.map((rung, i) => (
          <ChoiceButton
            key={i}
            icon={<ClayIcon name={LANGUAGE_ICONS[i] ?? 'chat'} className="size-11" />}
            selected={lang.level === LANGUAGE_LEVELS[i]}
            onClick={() => choose(i)}
          >
            {say(rung.choice)}
          </ChoiceButton>
        ))}
      </ChoiceList>
    </StepFrame>
  );
}

/** How many each "Show me more" adds. */
const MORE_CERTIFICATES = 10;

/** S5.3: the certificates that go with the person's jobs (R-103), optional year, or "None for now". */
export function CertificatesStep({ state, nav, frame, market }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const [chosen, setChosen] = useState(state.certificates);
  const now = new Date().getFullYear();
  const toggle = (id: string) => setChosen((c) => (c.some((x) => x.certId === id) ? c.filter((x) => x.certId !== id) : [...c, { certId: id }]));
  // Worked out once, so nothing moves while the person taps.
  const [{ first, more }] = useState(() => certificateChoices(state, market));
  const [extra, setExtra] = useState(0);
  const list = [...first, ...more.slice(0, extra)];
  return (
    <StepFrame
      {...frame}
      question={t('questions.S5_3')}
      mood="happy"
      ways={
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            nav.finish((d) => {
              d.certificates = [];
              d.noCertificates = true;
            })
          }
        >
          {t('journey.no_certs')}
        </Button>
      }
      onContinue={() =>
        nav.finish((d) => {
          d.certificates = chosen;
          d.noCertificates = false;
        })
      }
      continueDisabled={chosen.length === 0}
    >
      <ChipGroup items={list.map((c) => ({ id: c.id, label: say(c.name) }))} selected={chosen.map((c) => c.certId)} onToggle={toggle} label={t('questions.S5_3')} />
      {extra < more.length ? (
        <Button variant="outline" className="self-start" onClick={() => setExtra(extra + MORE_CERTIFICATES)}>
          {t('common.show_more')}
        </Button>
      ) : null}
      {chosen.map((c) => {
        const cert = list.find((x) => x.id === c.certId);
        if (!cert) return null;
        return (
          <div key={c.certId} className="flex flex-col gap-1.5">
            <span className="font-semibold">{say(cert.name)}</span>
            <YearPicker
              label={`${say(cert.name)}, ${t('journey.year')}`}
              value={c.year}
              min={now - 29}
              max={now}
              onChange={(y) => setChosen((all) => all.map((x) => (x.certId === c.certId ? { ...x, year: y } : x)))}
            />
          </div>
        );
      })}
    </StepFrame>
  );
}
