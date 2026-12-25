'use client';

import { Check } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useEffect, useRef } from 'react';
import type { Lang } from '@/content/types';
import { useMarketT } from '@/i18n/use-market-t';
import type { CvPart, PartId } from '@/lib/cv/parts';
import type { CvView } from '@/lib/cv/view';
import { cn } from '@/lib/utils';
import type { CvState } from '@/store/schema';
import { Example, SectionBody, useMeaningOf } from './cv-preview';

/** The CV as a tiny page: one bar for each part, the current one lit. A picture only: the words are beside it. */
export function CvMini({ parts, className }: { parts: CvPart[]; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('on-light flex h-10 w-8 shrink-0 flex-col justify-between rounded-[4px] bg-card px-1 py-1.5 shadow-raise', className)}>
      {parts.map((p) => (
        <span
          key={p.id}
          className={cn('block rounded-full', p.here ? 'h-1.5 w-full bg-blurple' : p.filled ? 'h-0.5 w-4/5 bg-ink/70' : 'h-0.5 w-4/5 bg-line/35')}
        />
      ))}
    </span>
  );
}

type CvMapProps = {
  state: CvState;
  view: CvView;
  parts: CvPart[];
  /** Beside a question: the current part in full, the others in a line or two, so the whole CV stays in sight. */
  brief?: boolean;
  onOpen: (part: PartId) => void;
};

/**
 * The CV map (R-79): every part of the CV in its real order, the empty ones too, with the part this question
 * fills lit up and named. It is the same model as the CV itself (R-60). The notes ("Optional", "Add later")
 * and the grey lines never reach the PDF.
 */
export function CvMap({ state, view, parts, brief = false, onOpen }: CvMapProps) {
  const t = useMarketT();
  const ui = useLocale() as Lang;
  const meaningOf = useMeaningOf(state);
  const ref = useRef<HTMLElement>(null);
  const here = parts.find((p) => p.here)?.id;
  const otherLang = ui !== view.lang;

  // Keep the lit part in view inside the panel. The page itself never moves.
  useEffect(() => {
    const el = ref.current?.querySelector('[data-here="true"]');
    const box = ref.current?.closest('[data-map-scroll]');
    if (!el || !box) return;
    const a = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (a.top < b.top || a.bottom > b.bottom) box.scrollTop += a.top - b.top - 24;
  }, [here]);

  return (
    <article ref={ref} aria-label={t('common.your_cv')} className="on-light flex flex-col gap-1 rounded-card bg-card p-2 text-sm leading-snug shadow-float">
      {parts.map((part) => {
        const section = view.sections.find((s) => s.id === part.id);
        const name = t(`journey.part_${part.id}`);
        // The heading as the CV prints it. The contact lines have none on the CV, so they take the app's name for them.
        const heading = view.outline.find((s) => s.id === part.id)?.heading ?? name;
        const inCvLang = otherLang && part.id !== 'contact';
        return (
          <section
            key={part.id}
            data-part={part.id}
            data-here={part.here}
            aria-current={part.here ? 'step' : undefined}
            className={cn(
              'relative rounded-control px-3 py-2.5 transition-colors duration-200',
              part.here ? 'bg-lilac-tint' : part.canOpen && 'hover:bg-line/10',
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <h3 className={cn('text-base leading-tight', !part.filled && !part.here && 'text-muted-foreground')}>
                {part.canOpen ? (
                  // The whole part is the target, so it is always easy to hit.
                  <button type="button" onClick={() => onOpen(part.id)} className="cursor-pointer text-left before:absolute before:inset-0 before:rounded-control">
                    <span lang={inCvLang ? view.langTag : undefined}>{heading}</span>
                    <span className="sr-only"> · {part.done ? t('journey.path_again') : t('journey.path_open')}</span>
                  </button>
                ) : (
                  <span lang={inCvLang ? view.langTag : undefined}>{heading}</span>
                )}
              </h3>
              {part.here ? (
                <span className="rounded-pill bg-blurple-dark px-2.5 py-0.5 font-bold text-white">{t('journey.map_here')}</span>
              ) : part.done ? (
                <span className="grid size-5 place-items-center rounded-full bg-mint text-ink">
                  <Check aria-hidden="true" className="size-3" strokeWidth={4} />
                  <span className="sr-only">{t('journey.edu_done')}</span>
                </span>
              ) : part.note && part.note !== 'one_language' ? (
                <span className="font-semibold text-muted-foreground">{t(`journey.map_${part.note}`)}</span>
              ) : null}
            </div>
            {inCvLang && heading !== name ? <p className="text-muted-foreground italic">{name}</p> : null}

            {part.id === 'contact' && part.filled ? (
              <div className="mt-1">
                {view.name ? <p className="font-semibold break-words">{view.name}</p> : null}
                {view.contactLine ? <p className="break-words text-muted-foreground">{view.contactLine}</p> : null}
              </div>
            ) : section ? (
              <SectionBody section={section} view={view} meaningOf={meaningOf} brief={brief && !part.here} />
            ) : (
              <>
                <p className="mt-0.5 text-muted-foreground">{part.note === 'one_language' ? t('journey.map_one_language') : t(`journey.part_help_${part.id}`)}</p>
                {part.here ? <Example lines={2} /> : null}
              </>
            )}
          </section>
        );
      })}
    </article>
  );
}
