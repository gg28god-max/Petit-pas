'use client';

import { useEffect, useRef } from 'react';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { useMarketT } from '@/i18n/use-market-t';
import { type CvPart, type PartId, partSummary } from '@/lib/cv/parts';
import type { CvView } from '@/lib/cv/view';
import { cn } from '@/lib/utils';
import { StatusCircle } from './cv-map';

const PART_ICONS: Record<PartId, ClayIconName> = {
  contact: 'badge',
  profile: 'chat',
  work: 'briefcase',
  volunteer: 'heart',
  other: 'puzzle',
  education: 'cap',
  skills: 'star',
  languages: 'globe',
  certs: 'gift',
};

/**
 * The folded CV (R-86): a full-height bar like the left menu, with one short row for each part of the CV, in the
 * CV's own order. A row has an icon, the name, and one quiet line with what is on the CV so far. This question's
 * part is lit, and a part that can be opened is a button. It scrolls when there are too many rows.
 */
export function CvRail({ view, parts, live, onOpen }: { view: CvView; parts: CvPart[]; live: boolean; onOpen: (part: PartId) => void }) {
  const t = useMarketT();
  const list = useRef<HTMLDivElement>(null);
  const here = parts.find((p) => p.here)?.id;

  // Keep the lit part in view inside the bar. The page itself never moves.
  useEffect(() => {
    const box = list.current;
    const el = box?.querySelector<HTMLElement>('[data-here="true"]');
    if (!box || !el) return;
    const [a, b] = [el.getBoundingClientRect(), box.getBoundingClientRect()];
    if (a.top < b.top || a.bottom > b.bottom) box.scrollTop += a.top - b.top - 8;
  }, [here]);

  return (
    <div ref={list} data-cv-rail role="region" aria-label={t('common.your_cv')} tabIndex={0} className="min-h-0 flex-1 overflow-y-auto rounded-control [scrollbar-width:none]">
      <ul className="flex flex-col gap-1">
        {parts.map((part) => {
          const text = partSummary(part.id, view);
          // An empty part says why it can wait. The note about a single language is too long for one line.
          const note = !text && part.note && part.note !== 'one_language' ? t(`journey.map_${part.note}`) : '';
          const look = cn(
            'group flex min-h-13 w-full items-center gap-2.5 rounded-control px-2.5 py-1.5 text-left text-sm leading-tight short:min-h-12 short:py-1',
            part.here ? 'bg-accent text-foreground shadow-raise' : part.filled ? 'text-foreground' : 'text-muted-foreground',
            part.canOpen && 'cursor-pointer transition-colors hover:bg-white/5 hover:text-foreground',
          );
          const inside = (
            <>
              <ClayIcon name={PART_ICONS[part.id]} className={cn('size-7', !part.here && !part.filled && 'opacity-60')} />
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{t(`journey.part_${part.id}`)}</span>
                {text || note ? (
                  <span data-on-cv lang={text ? view.langTag : undefined} className="mt-0.5 block truncate text-muted-foreground">
                    {text || note}
                  </span>
                ) : null}
              </span>
              {part.here ? <span className="sr-only"> · {t('journey.map_here')}</span> : part.done ? <span className="sr-only"> · {t('journey.edu_done')}</span> : null}
              {part.canOpen ? <span className="sr-only"> · {part.done ? t('journey.path_again') : t('journey.path_open')}</span> : null}
              {part.done || part.here || part.progress > 0 ? <StatusCircle part={part} live={live} dark /> : null}
            </>
          );
          return (
            <li key={part.id} data-part={part.id} data-here={part.here} aria-current={part.here ? 'step' : undefined} className="rounded-control">
              {part.canOpen ? (
                <button type="button" onClick={() => onOpen(part.id)} className={look}>
                  {inside}
                </button>
              ) : (
                <div className={look}>{inside}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
