'use client';

import { Check } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { ClayIcon, type ClayIconName } from '@/components/icons/clay-icon';
import { useMarketT } from '@/i18n/use-market-t';
import type { CvPart, PartId } from '@/lib/cv/parts';
import { cn } from '@/lib/utils';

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
 * The folded CV (R-86): every part of the CV by name, in the CV's own order, as a bar like the left menu. This
 * question's part is lit, finished parts have a green check, and a part that can be opened is a button. The parts
 * share the height of the window, and the bar scrolls when there are too many.
 */
export function CvRail({ parts, onOpen }: { parts: CvPart[]; onOpen: (part: PartId) => void }) {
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
      <ul className="flex min-h-full flex-col gap-1.5 short:gap-0.5">
      {parts.map((part) => {
        const look = cn(
          'flex h-full w-full flex-col items-center justify-center gap-1 rounded-control px-1 py-1.5 text-center text-sm leading-[1.15] font-bold short:gap-0.5 short:py-1',
          part.here ? 'bg-primary text-primary-foreground shadow-raise' : part.filled ? 'text-foreground' : 'text-muted-foreground',
          part.canOpen && 'cursor-pointer transition-colors hover:bg-white/8 hover:text-foreground',
        );
        const inside = (
          <>
            <span aria-hidden="true" className="relative">
              <ClayIcon name={PART_ICONS[part.id]} className={cn('size-9 short:size-7', !part.here && !part.filled && 'opacity-60')} />
              {part.done ? (
                <span className="absolute -right-2 -bottom-0.5 grid size-5 place-items-center rounded-full bg-mint text-ink">
                  <Check className="size-3" strokeWidth={4} />
                </span>
              ) : null}
            </span>
            <span className="max-w-full hyphens-auto">{t(`journey.part_${part.id}`)}</span>
            {part.here ? <span className="sr-only">{t('journey.map_here')}</span> : part.done ? <span className="sr-only">{t('journey.edu_done')}</span> : null}
          </>
        );
        return (
          <li key={part.id} data-part={part.id} data-here={part.here} aria-current={part.here ? 'step' : undefined} className="max-h-28 min-h-fit flex-1 rounded-control">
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
