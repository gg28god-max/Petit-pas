'use client';

import { Check, Pencil } from 'lucide-react';
import { useReducedMotionConfig } from 'motion/react';
import { useLocale } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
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
    <span aria-hidden="true" data-cv-mini className={cn('on-light flex h-10 w-8 shrink-0 flex-col justify-between rounded-[4px] bg-card px-1 py-1.5 shadow-raise', className)}>
      {parts.map((p) => (
        <span
          key={p.id}
          className={cn('block rounded-full', p.here ? 'h-1.5 w-full bg-blurple' : p.filled ? 'h-0.5 w-4/5 bg-ink/70' : 'h-0.5 w-4/5 bg-line/35')}
        />
      ))}
    </span>
  );
}

const RING = 2 * Math.PI * 11;

/**
 * How far a part is, as a circle like the ones on the answers: empty, filling up, then a green check.
 * On a part that can be opened, a pointer or keyboard focus turns it into a pencil. `dark` is the small one on the folded CV.
 */
export function StatusCircle({ part, live, dark = false }: { part: CvPart; live: boolean; dark?: boolean }) {
  // The part being filled always shows a first sliver, so it never looks untouched.
  const share = part.here ? Math.max(0.08, part.progress) : part.progress;
  return (
    <span aria-hidden="true" className={cn('relative grid shrink-0 place-items-center', dark ? 'size-5' : 'size-7')}>
      {part.done ? (
        <span className={cn('grid size-full place-items-center rounded-full bg-mint text-ink', live && 'map-pop')}>
          <Check className={cn(dark ? 'size-3' : 'size-4', part.canOpen && 'group-hover:hidden group-focus-visible:hidden group-has-focus-visible:hidden')} strokeWidth={4} />
          {part.canOpen ? <Pencil className={cn('hidden group-hover:block group-focus-visible:block group-has-focus-visible:block', dark ? 'size-2.5' : 'size-3.5')} strokeWidth={3} /> : null}
        </span>
      ) : (
        <svg viewBox="0 0 28 28" className="size-full -rotate-90">
          <circle cx={14} cy={14} r={11} fill={part.here && !dark ? '#ffffff' : 'none'} strokeWidth={part.here ? 4 : 2.5} className={dark ? 'stroke-white/20' : part.here ? 'stroke-blurple/25' : 'stroke-line/55'} />
          {share > 0 ? (
            <circle
              cx={14}
              cy={14}
              r={11}
              fill="none"
              strokeWidth={part.here ? 4 : 2.5}
              strokeLinecap="round"
              strokeDasharray={RING}
              strokeDashoffset={RING * (1 - share)}
              className={cn(dark ? 'stroke-white' : 'stroke-blurple', live && 'transition-[stroke-dashoffset] duration-500')}
            />
          ) : null}
        </svg>
      )}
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
 * The CV map (R-79): every part of the CV in its real order, the empty ones too. Three clear looks: done (dark
 * text, green check), this question's part (lit, larger), not yet (light text, empty circle). "You are here"
 * stands outside the page and slides to the part being filled. It is the same model as the CV itself (R-60).
 * The notes, circles and grey lines never reach the PDF.
 */
export function CvMap({ state, view, parts, brief = false, onOpen }: CvMapProps) {
  const t = useMarketT();
  const ui = useLocale() as Lang;
  const meaningOf = useMeaningOf(state);
  const reduce = useReducedMotionConfig() ?? false;
  const live = !reduce && !state.settings.calmMode;
  const ref = useRef<HTMLElement>(null);
  const [spot, setSpot] = useState<{ top: number; height: number } | null>(null);
  const here = parts.find((p) => p.here)?.id;
  const otherLang = ui !== view.lang;

  // Where the lit part is, so the light and the marker can slide to it. Measured again when the page grows.
  useEffect(() => {
    const page = ref.current;
    if (!page) return;
    const measure = () => {
      const el = page.querySelector<HTMLElement>('[data-here="true"]');
      setSpot(el ? { top: el.offsetTop, height: el.offsetHeight } : null);
    };
    const watch = new ResizeObserver(measure);
    watch.observe(page);
    return () => watch.disconnect();
  }, [here]);

  // Keep the lit part in view inside the panel. The page itself never moves.
  useEffect(() => {
    const el = ref.current?.querySelector('[data-here="true"]');
    const box = ref.current?.closest('[data-map-scroll]');
    if (!el || !box) return;
    const a = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (a.top < b.top || a.bottom > b.bottom) box.scrollTop += a.top - b.top - 24;
  }, [here]);

  const slide = live && 'transition-[transform,height] duration-500 ease-soft';

  return (
    <div className="relative pl-19">
      {spot ? (
        // Outside the page. Screen readers get the same words inside the part itself.
        <div aria-hidden="true" data-marker className={cn('absolute top-0 left-0 z-10 w-19', slide)} style={{ transform: `translateY(${spot.top}px)` }}>
          <div className="flex flex-col items-center pr-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/folio/pencil/brand-mark.webp" alt="" draggable={false} className="size-11 object-contain" />
            <span className="relative w-full rounded-lg bg-blurple px-1 py-1.5 text-center text-sm leading-[1.15] font-bold text-balance text-white shadow-raise after:absolute after:top-1/2 after:-right-1.5 after:size-3.5 after:-translate-y-1/2 after:rotate-45 after:rounded-[3px] after:bg-blurple">
              <span className="relative z-10">{t('journey.map_here')}</span>
            </span>
          </div>
        </div>
      ) : null}
      <article ref={ref} aria-label={t('common.your_cv')} className="on-light relative flex flex-col gap-1 rounded-card bg-card p-2 text-sm leading-snug shadow-float">
        {spot ? <div aria-hidden="true" className={cn('absolute inset-x-2 top-0 rounded-control bg-lilac-tint', slide)} style={{ height: spot.height, transform: `translateY(${spot.top}px)` }} /> : null}
        {parts.map((part) => {
          const section = view.sections.find((s) => s.id === part.id);
          const name = t(`journey.part_${part.id}`);
          // The heading as the CV prints it. The contact lines have none on the CV, so they take the app's name for them.
          const heading = view.outline.find((s) => s.id === part.id)?.heading ?? name;
          const inCvLang = otherLang && part.id !== 'contact';
          const waiting = !part.here && !part.filled;
          // One short line under a part with nothing in it yet: the note that matters most, or what goes there.
          const line = !waiting || !part.note || part.note === 'optional' ? t(`journey.part_help_${part.id}`) : t(`journey.map_${part.note}`);
          return (
            <section
              key={part.id}
              data-part={part.id}
              data-here={part.here}
              data-status={part.done ? 'done' : part.here ? 'here' : part.progress > 0 ? 'started' : 'waiting'}
              aria-current={part.here ? 'step' : undefined}
              className={cn('group relative rounded-control px-3', part.here ? 'py-3.5' : 'py-2', part.canOpen && 'transition-colors hover:bg-line/12')}
            >
              <div className="flex items-center justify-between gap-3">
                <h3
                  className={cn(
                    'min-w-0 leading-tight',
                    part.here ? 'text-lg text-blurple-dark' : waiting ? 'font-sans text-base font-medium tracking-normal text-muted-foreground' : 'text-base text-ink',
                  )}
                >
                  {part.canOpen ? (
                    // The whole part is the target, so it is always easy to hit.
                    <button type="button" onClick={() => onOpen(part.id)} className="cursor-pointer text-left before:absolute before:inset-0 before:rounded-control">
                      <span lang={inCvLang ? view.langTag : undefined}>{heading}</span>
                      <span className="sr-only"> · {part.done ? t('journey.path_again') : t('journey.path_open')}</span>
                    </button>
                  ) : (
                    <span lang={inCvLang ? view.langTag : undefined}>{heading}</span>
                  )}
                  {part.here ? <span className="sr-only"> · {t('journey.map_here')}</span> : part.done ? <span className="sr-only"> · {t('journey.edu_done')}</span> : null}
                  {waiting && part.note === 'optional' ? ' ' : null}
                  {waiting && part.note === 'optional' ? <span className="inline-block font-sans text-sm font-normal tracking-normal">{t('journey.map_optional')}</span> : null}
                </h3>
                <StatusCircle part={part} live={live} />
              </div>
              {inCvLang && heading !== name ? <p className="text-muted-foreground italic">{name}</p> : null}

              {part.id === 'contact' && part.filled ? (
                <div className="mt-0.5">
                  {view.name ? <p className="font-semibold break-words">{view.name}</p> : null}
                  {view.contactLine ? <p className="break-words text-muted-foreground">{view.contactLine}</p> : null}
                </div>
              ) : section ? (
                <SectionBody section={section} view={view} meaningOf={meaningOf} brief={brief && !part.here} />
              ) : (
                <>
                  <p className={cn('text-muted-foreground', part.here && 'mt-0.5')}>{line}</p>
                  {part.here ? <Example lines={2} /> : null}
                </>
              )}
            </section>
          );
        })}
      </article>
    </div>
  );
}
