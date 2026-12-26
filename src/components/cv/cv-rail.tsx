'use client';

import { useEffect, useRef } from 'react';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { useMarketT } from '@/i18n/use-market-t';
import type { CvPart, PartId } from '@/lib/cv/parts';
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

/** What is written so far, drawn as lines instead of words. They grow in when the first answer lands. */
function Lines({ part, live }: { part: CvPart; live: boolean }) {
  const line = cn('block h-1 rounded-full', live && 'transition-[width] duration-500 starting:w-0!');
  if (!part.filled && !part.here) return null;
  return (
    <span aria-hidden="true" data-lines className="mt-1.5 flex flex-col gap-1.5">
      {part.filled ? <span className={cn(line, 'bg-line/45')} style={{ width: '92%' }} /> : null}
      {part.here ? (
        // The line being written now. It has a first part from the start.
        <span className={cn(line, 'bg-blurple')} style={{ width: `${Math.round(18 + 74 * part.progress)}%` }} />
      ) : (
        <span className={cn(line, 'bg-line/45')} style={{ width: '64%' }} />
      )}
    </span>
  );
}

/**
 * The folded CV (R-86): a full-height bar like the left menu, with the CV in it as a small sheet of paper, so it is
 * clear that it is the person's CV being written. One short row for each part, in the CV's own order: an icon, the
 * name, drawn lines once something is written, and how far it is. No other words. This question's part is lit, and
 * a part that can be opened is a button. It scrolls when there are too many rows.
 */
export function CvRail({ parts, live, onOpen }: { parts: CvPart[]; live: boolean; onOpen: (part: PartId) => void }) {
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
    <div ref={list} data-cv-rail role="region" aria-label={t('common.your_cv')} tabIndex={0} className="min-h-0 overflow-y-auto rounded-card [scrollbar-width:none]">
      <ul className="on-light flex flex-col gap-1 rounded-card bg-card p-1.5 short:gap-0 short:p-1.5">
        {parts.map((part) => {
          const look = cn(
            'group flex min-h-13 w-full items-center gap-2 rounded-control px-2 py-1.5 text-left text-sm leading-tight short:min-h-12 short:py-1',
            part.here ? 'bg-lilac-tint text-blurple-dark' : part.filled ? 'text-ink' : 'text-muted-foreground',
            part.canOpen && 'cursor-pointer transition-colors hover:bg-line/12',
          );
          const inside = (
            <>
              <ClayIcon name={PART_ICONS[part.id]} className={cn('size-7', !part.here && !part.filled && 'opacity-60')} />
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{t(`journey.part_${part.id}`)}</span>
                <Lines part={part} live={live} />
              </span>
              {part.here ? <span className="sr-only"> · {t('journey.map_here')}</span> : part.done ? <span className="sr-only"> · {t('journey.edu_done')}</span> : null}
              {part.canOpen ? <span className="sr-only"> · {part.done ? t('journey.path_again') : t('journey.path_open')}</span> : null}
              {part.done || part.here || part.progress > 0 ? <StatusCircle part={part} live={live} small /> : null}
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
