'use client';

import { useState } from 'react';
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
import { experienceEntry } from '@/lib/cv/view';
import type { CvState, Experience } from '@/store/schema';

/** The lines of one experience (R-23), and the title when it was typed in the other language. */
function LineControls({ id, exp, state }: { id: string; exp: Experience; state: CvState }) {
  const t = useMarketT();
  const nav = useNav();
  const { cvLocale: cv, market } = state.settings;
  const entry = experienceEntry(exp, cv, market, true);
  const [typed, setTyped] = useState('');
  return (
    <section id={id} className="flex scroll-mt-24 flex-col gap-2 rounded-card bg-card p-4 shadow-raise">
      <h2 className="font-semibold">{entry.title || entry.subtitle}</h2>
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
    </section>
  );
}

/** The intro, in the person's own words if they like (R-126). */
function IntroControls({ state }: { state: CvState }) {
  const t = useMarketT();
  const nav = useNav();
  const { cvLocale: cv, market } = state.settings;
  const text = introText(state, cv, market);
  const suggestion = introSuggestion(state, cv, market);
  if (!text) return null;
  return (
    <section id="intro-text" className="flex scroll-mt-24 flex-col gap-2 rounded-card bg-card p-4 shadow-raise">
      <h2 className="font-semibold">{t('journey.part_profile')}</h2>
      <EditText text={text} suggestion={suggestion} own={Boolean(ownWords(state.profile.own, cv))} lang={cv} onWrite={(words) => nav.apply((d) => writeOwn(d.profile, cv, words, suggestion))}>
        <p lang={cv} className="break-words">
          {text}
        </p>
      </EditText>
    </section>
  );
}

/** The full CV (SDD section 4): preview, line controls, download and copy. */
export function CvPage() {
  const t = useMarketT();
  const state = useCvState();
  return (
    <main id="main" className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-6 p-4 lg:px-8 lg:pt-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-4">
        <h1 className="display text-4xl sm:text-5xl">{t('common.your_cv')}</h1>
        <CvPreview state={state} />
        <IntroControls state={state} />
        {state.experiences
          .filter((e) => e.cards.some((c) => c.sort !== 'not'))
          .map((exp, i) => (
            <LineControls key={exp.id} id={`lines-${i + 1}`} exp={exp} state={state} />
          ))}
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
