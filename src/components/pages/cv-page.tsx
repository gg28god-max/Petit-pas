'use client';

import { useLocale } from 'next-intl';
import { Fragment, type ReactNode, useEffect, useState } from 'react';
import { AddButton, ChangeRow } from '@/components/cv/change-list';
import { CvPreview } from '@/components/cv/cv-preview';
import { DownloadPanel } from '@/components/cv/download-panel';
import { SpellingPanel } from '@/components/cv/spelling';
import { EditText } from '@/components/cv/edit-text';
import { LineList } from '@/components/cv/line-list';
import { useCvState, useNav } from '@/components/journey/use-journey';
import { TextField } from '@/components/steps/parts';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { useMarketT } from '@/i18n/use-market-t';
import { introSuggestion, introText } from '@/lib/cv/intro';
import { ownWords, writeOwn } from '@/lib/cv/own-words';
import { anchorOf, PART_STAGE, type PartId } from '@/lib/cv/parts';
import { dateKey } from '@/lib/cv/role-title';
import { type CvView, experienceEntry, toCvView } from '@/lib/cv/view';
import type { Section } from '@/lib/journey/change';
import { stageReached } from '@/lib/journey/engine';
import { education as levels, languages } from '@/content/generated/lists';
import { pick } from '@/content/pick';
import type { Lang, Market } from '@/content/types';
import type { CvState, Experience } from '@/store/schema';

/** The lines of one experience (R-23), and the title when it was typed in the other language. */
function LineControls({ exp, state }: { exp: Experience; state: CvState }) {
  const t = useMarketT();
  const nav = useNav();
  const { cvLocale: cv, market } = state.settings;
  const entry = experienceEntry(exp, cv, market, true);
  const [typed, setTyped] = useState('');
  return (
    <div className="flex flex-col gap-2">
      {entry.otherLang ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <TextField
              label={`${t('journey.role_typed')} (${cv === 'en' ? 'English' : 'Français'})`}
              value={typed}
              onChange={setTyped}
              lang={cv}
              onEnter={() => {
                if (!typed.trim()) return;
                nav.apply((d) => {
                  const e = d.experiences.find((x) => x.id === exp.id);
                  if (e) e.customTitle = { ...e.customTitle, [cv]: typed.trim() };
                });
                setTyped('');
              }}
            />
          </div>
          <Button
            disabled={!typed.trim()}
            onClick={() => {
              if (!typed.trim()) return;
              nav.apply((d) => {
                const e = d.experiences.find((x) => x.id === exp.id);
                if (e) e.customTitle = { ...e.customTitle, [cv]: typed.trim() };
              });
              setTyped('');
            }}
          >
            {t('common.continue')}
          </Button>
        </div>
      ) : null}
      <LineList exp={exp} state={state} lines={entry.bullets} />
    </div>
  );
}

/** The intro, in the person's own words if they like (R-126). */
function IntroControls({ state }: { state: CvState }) {
  const nav = useNav();
  const { cvLocale: cv, market } = state.settings;
  const text = introText(state, cv, market);
  const suggestion = introSuggestion(state, cv, market);
  if (!text) return null;
  return (
    <EditText text={text} suggestion={suggestion} own={Boolean(ownWords(state.profile.own, cv))} lang={cv} onWrite={(words) => nav.apply((d) => writeOwn(d.profile, cv, words, suggestion))}>
      <p lang={cv} className="break-words">
        {text}
      </p>
    </EditText>
  );
}

const ORDER: readonly PartId[] = ['work', 'volunteer', 'other'];

/** Every section the person has reached, in the CV's order, each with what can be changed (R-128). One open at a time. */
function ChangeCv({ state, view, open, onOpen }: { state: CvState; view: CvView; open: string | null; onOpen: (anchor: string | null) => void }) {
  const t = useMarketT();
  const ui = useLocale() as Lang;
  const { market } = state.settings;
  const reached = stageReached(state);
  const onCv = (id: PartId) =>
    view.sections
      .find((s) => s.id === id)
      ?.lines.map((l) => l.text)
      .join(' · ');
  const row = (anchor: string, section: Section, name: string, now?: string, children?: ReactNode) => (
    <ChangeRow key={anchor} row={{ anchor, section, name, now }} state={state} open={open === anchor} onToggle={() => onOpen(open === anchor ? null : anchor)}>
      {children}
    </ChangeRow>
  );
  const jobs = (kinds: readonly PartId[]) =>
    state.experiences
      .map((exp, i) => ({ exp, anchor: anchorOf.job(i), part: (exp.kind === 'paid' ? 'work' : exp.kind === 'volunteer' ? 'volunteer' : 'other') as PartId }))
      .filter((x) => kinds.includes(x.part))
      // The latest first, as on the CV.
      .sort((a, b) => kinds.indexOf(a.part) - kinds.indexOf(b.part) || dateKey(b.exp) - dateKey(a.exp))
      .map(({ exp, anchor, part }) => {
        const entry = experienceEntry(exp, ui, market);
        const name = entry.title || t(`journey.part_${part}` as 'journey.part_work');
        return row(
          anchor,
          { part: 'job', id: exp.id },
          name,
          [entry.title && t(`journey.part_${part}` as 'journey.part_work'), entry.subtitle].filter(Boolean).join(' · '),
          exp.cards.some((c) => c.sort !== 'not') ? <LineControls exp={exp} state={state} /> : undefined,
        );
      });

  const parts = ['contact', ...view.outline.map((s) => s.id).filter((id) => id !== 'volunteer' && id !== 'other')] as PartId[];
  return (
    <section aria-labelledby="change" className="flex flex-col gap-2">
      <h2 id="change" tabIndex={-1} className="scroll-mt-24 text-2xl">
        {t('journey.change_title')}
      </h2>
      <p className="mb-2 text-muted-foreground">{t('journey.change_hint')}</p>
      {parts
        .filter((id) => PART_STAGE[id] <= reached)
        .map((id) => {
          if (id === 'work')
            return (
              <Fragment key={id}>
                {jobs(ORDER)}
                <AddButton what="job" anchor={anchorOf.job(state.experiences.length)} />
              </Fragment>
            );
          if (id === 'education')
            return (
              <Fragment key={id}>
                {state.education.map((e, i) => {
                  const level = levels.find((l) => l.id === e.levelId);
                  return row(
                    anchorOf.school(i),
                    { part: 'school', id: e.id },
                    level ? pick(level.name, ui, market) : e.school || t('journey.part_education'),
                    [t('journey.part_education'), e.school, e.year].filter(Boolean).join(' · '),
                  );
                })}
                <AddButton what="school" anchor={anchorOf.school(state.education.length)} />
              </Fragment>
            );
          if (id === 'volunteer' || id === 'other') return null;
          const now = id === 'contact' ? [view.name, view.contactLine].filter(Boolean).join(' · ') : id === 'languages' ? languagesNow(state, ui, market) : onCv(id);
          return row(anchorOf.part(id), { part: id }, t(`journey.part_${id}`), now || t(`journey.part_help_${id}`), id === 'profile' ? <IntroControls state={state} /> : undefined);
        })}
    </section>
  );
}

/** One language alone stays off the CV, but it can still be changed here. */
const languagesNow = (state: CvState, ui: Lang, market: Market) =>
  state.languages
    .map((l) => {
      const known = languages.find((x) => x.code === l.code);
      return known ? pick(known.name, ui, market) : l.customName;
    })
    .filter(Boolean)
    .join(', ');

/** The full CV (SDD section 4): preview, every section to change, download and copy. */
export function CvPage() {
  const t = useMarketT();
  const state = useCvState();
  const view = toCvView(state, state.settings.cvLocale, state.settings.market);
  const [open, setOpen] = useState<string | null>(null);

  /** Opens a section and goes to it. */
  const show = (anchor: string) => {
    setOpen(anchor);
    requestAnimationFrame(() => {
      const button = document.querySelector<HTMLElement>(`[data-change="${anchor}"]`) ?? document.getElementById('change');
      button?.focus({ preventScroll: true });
      (button?.closest('section[id]') ?? button)?.scrollIntoView({ block: 'start' });
    });
  };

  // Back from a question, or from a link to one section: that section is open.
  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    // Once: coming back later from the menu starts with the whole CV.
    if (anchor) requestAnimationFrame(() => show(anchor));
    return () => setOpen(null);
  }, []);

  return (
    <main id="main" className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-6 p-4 lg:px-8 lg:pt-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-4">
        <h1 className="display text-4xl sm:text-5xl">{t('common.your_cv')}</h1>
        <CvPreview state={state} view={view} onChange={show} />
        <ChangeCv state={state} view={view} open={open} onOpen={setOpen} />
      </div>
      <aside data-spell-home tabIndex={-1} className="flex flex-col gap-4 xl:sticky xl:top-8 xl:self-start">
        <SpellingPanel state={state} />
        <DownloadPanel state={state} />
        <Link href="/path" className="inline-flex min-h-12 items-center justify-center font-bold underline underline-offset-4 hover:no-underline">
          {t('journey.back_to_path')}
        </Link>
      </aside>
    </main>
  );
}
