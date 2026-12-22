'use client';

import { useState } from 'react';
import { StepFrame } from '@/components/shell/step-frame';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { certificates, education as levels, languageLadder, languages } from '@/content/generated/lists';
import { useMarketT } from '@/i18n/use-market-t';
import { LANGUAGE_LEVELS } from '@/lib/cv/levels';
import { blankEducation, educationHere } from '@/lib/journey/actions';
import { useSound } from '@/lib/sound/use-sound';
import type { Market } from '@/store/schema';
import { ChipGroup, ChoiceButton, ChoiceList, TextField } from './parts';
import { useSay } from './say';
import type { StepProps } from './types';

const forMarket = <T extends { market: Market }>(items: T[], market: Market) => items.filter((i) => i.market === market);

const eduOf = (state: StepProps['state'], itemId?: string) => state.education.find((e) => e.id === itemId);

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
  return (
    <StepFrame
      {...frame}
      question={t('questions.S4_2')}
      mood="cosy"
      onContinue={() =>
        nav.finish((d) => {
          const e = educationHere(d);
          e.school = school.trim();
          e.program = program.trim();
        })
      }
      continueDisabled={!school.trim()}
    >
      <TextField label={t('journey.school_label')} value={school} onChange={setSchool} />
      <TextField label={t('journey.program_label')} value={program} onChange={setProgram} />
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
  const years = status === 'studying' ? Array.from({ length: 8 }, (_, i) => now + i) : Array.from({ length: now - 1959 }, (_, i) => now - i);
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
        <label className="flex flex-col gap-1.5">
          <span className="font-semibold">{status === 'studying' ? t('journey.year_expected') : t('journey.year_finished')}</span>
          <select
            value={year ?? ''}
            onChange={(e) => setYear(e.target.value ? Number(e.target.value) : undefined)}
            className="field min-h-12 rounded-control px-3 text-lg"
          >
            <option value="">{t('journey.year')}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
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
        <ChoiceButton onClick={() => nav.finish((d) => void d.education.push(blankEducation()))}>{t('journey.yes')}</ChoiceButton>
        <ChoiceButton onClick={() => nav.finish()}>{t('common.not_now')}</ChoiceButton>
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
  return (
    <StepFrame
      {...frame}
      question={t('questions.S5_1')}
      mood="happy"
      onContinue={() =>
        nav.finish((d) => {
          const keep = (code: string) => d.languages.find((l) => l.code === code);
          d.languages = [
            ...codes.map((code) => keep(code) ?? { code }),
            ...(typing && other.trim() ? [{ ...(keep('other') ?? {}), code: 'other', customName: other.trim() }] : []),
          ];
        })
      }
      continueDisabled={codes.length === 0 && !(typing && other.trim())}
    >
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
      {typing ? <TextField label={t('journey.other_language')} value={other} onChange={setOther} /> : null}
    </StepFrame>
  );
}

/** S5.2: how well, one language at a time. */
export function LanguageLadderStep({ state, nav, frame }: StepProps) {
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
    <StepFrame {...frame} stepKey={`${frame.stepKey}:${index}`} question={t('questions.S5_2')} left={state.languages.length - index} mood="happy">
      <p className="rounded-card bg-card p-5 text-center text-2xl font-bold shadow-lift">{name}</p>
      <ChoiceList label={name}>
        {languageLadder.map((rung, i) => (
          <ChoiceButton key={i} selected={lang.level === LANGUAGE_LEVELS[i]} onClick={() => choose(i)}>
            {say(rung.choice)}
          </ChoiceButton>
        ))}
      </ChoiceList>
    </StepFrame>
  );
}

/** S5.3: certificates by market, optional year, or "None for now". */
export function CertificatesStep({ state, nav, frame, market }: StepProps) {
  const t = useMarketT();
  const say = useSay();
  const [chosen, setChosen] = useState(state.certificates);
  const now = new Date().getFullYear();
  const toggle = (id: string) => setChosen((c) => (c.some((x) => x.certId === id) ? c.filter((x) => x.certId !== id) : [...c, { certId: id }]));
  const list = forMarket(certificates, market);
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
      {chosen.map((c) => {
        const cert = list.find((x) => x.id === c.certId);
        if (!cert) return null;
        return (
          <label key={c.certId} className="flex flex-wrap items-center gap-2">
            <span className="flex-1 font-semibold">{say(cert.name)}</span>
            <select
              value={c.year ?? ''}
              aria-label={`${say(cert.name)}, ${t('journey.year')}`}
              onChange={(e) => setChosen((all) => all.map((x) => (x.certId === c.certId ? { ...x, year: e.target.value ? Number(e.target.value) : undefined } : x)))}
              className="field min-h-12 rounded-control px-3"
            >
              <option value="">{t('journey.year')}</option>
              {Array.from({ length: 30 }, (_, i) => now - i).map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        );
      })}
    </StepFrame>
  );
}
