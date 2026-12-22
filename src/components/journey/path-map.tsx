'use client';

import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { STAGES, type Stage } from '@/lib/journey/steps';
import { cn } from '@/lib/utils';

/**
 * The path (PRD 5.1, R-13): stages 0 to 7 with one glowing next step. Finished stages can be reopened.
 * Each dot is a real button with the stage name; state is shown by an icon and words, not colour alone.
 * Three looks only, so progress reads at a glance: done = Blurple with a tick, here = white and glowing
 * with its number, ahead = dim with its number. The line between two dots fills in once the first is done.
 */
export function PathMap({
  here,
  done,
  reached,
  onOpen,
  extra,
}: {
  here: Stage;
  done: (stage: Stage) => boolean;
  reached: Stage;
  onOpen: (stage: Stage) => void;
  /** Shown at the end of the stage-name row (the "Your CV" button on phones). */
  extra?: React.ReactNode;
}) {
  const t = useTranslations('journey');
  const strip = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);

  // On a narrow phone the eight 48 px stops don't fit, so the row scrolls sideways.
  // Keep the current stage in the middle of what's visible.
  useEffect(() => {
    const box = strip.current;
    if (!box) return;
    const measure = () => setScrolls(box.scrollWidth > box.clientWidth);
    measure();
    const dot = box.querySelector<HTMLElement>('[aria-current="step"]');
    if (dot && box.scrollWidth > box.clientWidth) box.scrollLeft = dot.offsetLeft - box.clientWidth / 2 + dot.offsetWidth / 2;
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [here]);

  return (
    <nav aria-label={useTranslations('app')('your_path')}>
      {/* When it scrolls, the strip itself can take keyboard focus so arrow keys can scroll it. */}
      <div ref={strip} tabIndex={scrolls ? 0 : undefined} className="-mx-4 -my-3.5 overflow-x-auto px-4 py-5 [scrollbar-width:none] sm:mx-0 sm:overflow-visible sm:px-0">
      <ol className="flex min-w-max items-center justify-between pt-1 pb-1 sm:min-w-0">
        {STAGES.map((stage) => {
          const isHere = stage === here;
          const isDone = done(stage);
          const open = isDone || stage <= reached;
          const name = t(`stage_${stage}`);
          return (
            <li key={stage} className="flex flex-1 items-center last:flex-none">
              <button
                type="button"
                disabled={!open || isHere}
                aria-current={isHere ? 'step' : undefined}
                onClick={() => onOpen(stage)}
                className={cn(
                  'group relative grid size-12 shrink-0 place-items-center rounded-full font-heading text-lg font-extrabold transition-[transform,background-color,box-shadow] duration-200',
                  isHere
                    ? 'bg-white text-blurple-dark shadow-[0_0_0_5px_rgb(88_101_242/0.45),0_0_16px_2px_rgb(88_101_242/0.55)]'
                    : isDone
                      ? 'bg-blurple text-white shadow-raise hover:-translate-y-0.5 hover:bg-blurple-dark hover:shadow-lift'
                      : open
                        ? 'bg-card text-foreground shadow-raise hover:-translate-y-0.5 hover:shadow-lift'
                        : 'bg-white/5 text-muted-foreground',
                )}
              >
                <span className="sr-only">
                  {name}
                  {isHere ? ` · ${t('path_next')}` : isDone ? ` · ${t('path_done')}` : !open ? ` · ${t('path_later')}` : ''}
                </span>
                <span aria-hidden="true">{isDone && !isHere ? <Check className="size-5" strokeWidth={3.5} /> : stage + 1}</span>
                {/* A soft pulse behind "you are here". Off with reduced motion and in calm mode. */}
                {isHere ? <span aria-hidden="true" className="path-pulse pointer-events-none absolute inset-0 rounded-full" /> : null}
                {/* The stage name on hover or keyboard focus (wide screens; on phones it's in the row below). */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-full left-1/2 z-10 mt-2 hidden -translate-x-1/2 rounded-control bg-popover px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-foreground opacity-0 shadow-float transition-opacity sm:block sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100"
                >
                  {name}
                </span>
              </button>
              {stage < 7 ? (
                <span aria-hidden="true" className="mx-2 h-1 w-4 flex-1 overflow-hidden rounded-full bg-white/10">
                  <span className={cn('block h-full rounded-full bg-blurple transition-[width] duration-500', isDone ? 'w-full' : 'w-0')} />
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
      </div>
      <div className="mt-2 flex min-h-12 items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">{t('path_count', { n: String(here + 1) })}</p>
          <p className="font-heading text-base font-semibold">{t(`stage_${here}`)}</p>
        </div>
        {extra}
      </div>
    </nav>
  );
}
