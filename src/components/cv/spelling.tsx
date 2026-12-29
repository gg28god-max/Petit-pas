'use client';

import { type MouseEvent, useEffect, useMemo, useState } from 'react';
import { useNav } from '@/components/journey/use-journey';
import { Button } from '@/components/ui/button';
import { useMarketT } from '@/i18n/use-market-t';
import type { Slip } from '@/lib/spelling';
import { correct, typedText } from '@/lib/typed-text';
import type { CvState } from '@/store/schema';

type Check = typeof import('@/lib/spelling');

/** The words that look misspelled (R-104). The word lists load only here, and only when something was typed. */
export function useSpelling(state: CvState): { typed: boolean; slips: Slip[] } {
  const [check, setCheck] = useState<Check | null>(null);
  const typed = useMemo(() => typedText(state), [state]);
  const any = typed.length > 0;
  useEffect(() => {
    if (!any) return;
    let live = true;
    // Without the lists (no connection), there is simply no check.
    import('@/lib/spelling').then((m) => live && setCheck(m)).catch(() => {});
    return () => {
      live = false;
    };
  }, [any]);
  const slips = useMemo(() => check?.findSlips(typed, state.keptWords, state.settings.market) ?? [], [check, typed, state.keptWords, state.settings.market]);
  return { typed: any && check !== null, slips };
}

/** One row for each word: change it, or keep it. Nothing changes without a tap. */
export function SpellingRows({ slips }: { slips: Slip[] }) {
  const t = useMarketT();
  const nav = useNav();
  if (!slips.length) return null;

  const act = (e: MouseEvent<HTMLElement>, change: (d: CvState) => void) => {
    const home = e.currentTarget.closest<HTMLElement>('[data-spell-home]');
    nav.apply(change);
    // The row is gone: the keyboard goes to the next one, or to the part that held it.
    requestAnimationFrame(() => (home?.querySelector<HTMLElement>('[data-spell] button') ?? home)?.focus({ preventScroll: true }));
  };

  return (
    <ul className="flex flex-col gap-3">
      {slips.map((s) => {
        const at = s.text.normalize('NFC').indexOf(s.word);
        return (
          <li key={`${s.where}-${s.id}-${s.lang}-${s.word}`} data-spell className="flex flex-col gap-2 rounded-control bg-white/5 p-3">
            <span lang={s.lang} className="break-words">
              {s.text.normalize('NFC').slice(0, at)}
              <mark className="rounded-sm bg-amber px-1 font-semibold text-ink">{s.word}</mark>
              {s.text.normalize('NFC').slice(at + s.word.length)}
            </span>
            <span className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={(e) => act(e, (d) => correct(d, s, s.word, s.better))}>
                {t('journey.spell_change', { word: s.better })}
              </Button>
              <Button variant="ghost" size="sm" aria-label={`${t('journey.spell_keep')}: ${s.word}`} onClick={(e) => act(e, (d) => void d.keptWords.push(s.word.toLocaleLowerCase('fr')))}>
                {t('journey.spell_keep')}
              </Button>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** On the full CV: shown only when there is something to ask. */
export function SpellingPanel({ state }: { state: CvState }) {
  const t = useMarketT();
  const { slips } = useSpelling(state);
  if (!slips.length) return null;
  return (
    <section id="spelling" className="flex scroll-mt-24 flex-col gap-3 rounded-card bg-card p-4 shadow-raise">
      <h2 className="font-semibold">{t('journey.spell_title')}</h2>
      <SpellingRows slips={slips} />
    </section>
  );
}
