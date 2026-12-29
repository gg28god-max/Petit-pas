'use client';

import { ArrowDown, ArrowUp, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { CvPreview } from '@/components/cv/cv-preview';
import { DownloadPanel } from '@/components/cv/download-panel';
import { useCvState, useNav } from '@/components/journey/use-journey';
import { TextField } from '@/components/steps/parts';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { useMarketT } from '@/i18n/use-market-t';
import { experienceEntry } from '@/lib/cv/view';
import type { CvState, Experience } from '@/store/schema';

/** Line controls (R-23): hide a line, or move it up or down. "A lot" lines stay first. */
function LineControls({ exp, state }: { exp: Experience; state: CvState }) {
  const t = useMarketT();
  const nav = useNav();
  const { cvLocale: cv, market } = state.settings;
  const entry = experienceEntry(exp, cv, market, true);
  const [typed, setTyped] = useState('');
  const sorted = exp.cards
    .filter((c) => c.sort !== 'not')
    .sort((a, b) => (a.sort === b.sort ? a.order - b.order : a.sort === 'lots' ? -1 : 1));

  const swap = (i: number, j: number) =>
    nav.apply((d) => {
      const e = d.experiences.find((x) => x.id === exp.id);
      const a = e?.cards.find((c) => c.cardId === sorted[i]?.cardId);
      const b = e?.cards.find((c) => c.cardId === sorted[j]?.cardId);
      if (!a || !b) return;
      [a.order, b.order] = [b.order, a.order];
    });

  return (
    <section className="flex flex-col gap-2 rounded-card bg-card p-4 shadow-raise">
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
      <ul className="flex flex-col gap-2">
        {sorted.map((answer, i) => {
          const line = entry.bullets.find((b) => b.key === `${exp.id}:${answer.cardId}`);
          if (!line) return null;
          const sameGroup = (j: number) => sorted[j] && sorted[j]!.sort === answer.sort;
          return (
            <li key={answer.cardId} className="flex items-center gap-1 rounded-control bg-white/5 py-1 pl-3">
              <span lang={cv} className={`min-w-0 flex-1 break-words ${answer.hidden ? 'text-muted-foreground line-through' : ''}`}>
                {line.text}
              </span>
              <Button variant="ghost" size="icon" aria-label={`${t('common.move_up')}: ${line.text}`} disabled={!sameGroup(i - 1)} onClick={() => swap(i, i - 1)}>
                <ArrowUp aria-hidden="true" />
              </Button>
              <Button variant="ghost" size="icon" aria-label={`${t('common.move_down')}: ${line.text}`} disabled={!sameGroup(i + 1)} onClick={() => swap(i, i + 1)}>
                <ArrowDown aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-pressed={answer.hidden}
                aria-label={`${t('common.hide_line')}: ${line.text}`}
                onClick={() =>
                  nav.apply((d) => {
                    const c = d.experiences.find((x) => x.id === exp.id)?.cards.find((x) => x.cardId === answer.cardId);
                    if (c) c.hidden = !c.hidden;
                  })
                }
              >
                {answer.hidden ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              </Button>
            </li>
          );
        })}
      </ul>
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
        {state.experiences.filter((e) => e.cards.some((c) => c.sort !== 'not')).map((exp) => (
          <LineControls key={exp.id} exp={exp} state={state} />
        ))}
      </div>
      <aside className="flex flex-col gap-4 xl:sticky xl:top-8 xl:self-start">
        <DownloadPanel state={state} />
        <Link href="/path" className="inline-flex min-h-12 items-center justify-center font-bold underline underline-offset-4 hover:no-underline">
          {t('journey.back_to_path')}
        </Link>
      </aside>
    </main>
  );
}
