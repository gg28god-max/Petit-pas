'use client';

import { Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useId, useState } from 'react';
import { useMarketT } from '@/i18n/use-market-t';
import { cn } from '@/lib/utils';

const PAGE = 12;

/**
 * A year picker that replaces the long native list (R-06: dates use pickers).
 * A raised button shows the year; it opens a grid of 12 years, with buttons to page to earlier or
 * later years. Picking a year closes the grid; picking the chosen year again clears it.
 * Keyboard: Tab through the years, Enter or Space to pick, Escape to close.
 */
export function YearPicker({
  value,
  onChange,
  min,
  max,
  label,
  className,
}: {
  value?: number;
  onChange: (year: number | undefined) => void;
  min: number;
  max: number;
  /** The accessible name, e.g. "Started, Year". */
  label: string;
  className?: string;
}) {
  const t = useMarketT();
  const panel = useId();
  const [open, setOpen] = useState(false);
  // Pages run down from the newest year: page 0 is max-11 to max.
  const pageOf = (y: number) => Math.floor((max - y) / PAGE);
  const [page, setPage] = useState(pageOf(value ?? max));
  const top = max - page * PAGE;
  const years = Array.from({ length: PAGE }, (_, i) => top - i).filter((y) => y >= min);
  const lastPage = pageOf(min);

  const toggle = () => {
    if (!open) setPage(pageOf(value ?? max));
    setOpen(!open);
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panel}
        aria-label={value ? `${label}: ${value}` : label}
        onClick={toggle}
        className="edge flex min-h-12 w-full items-center justify-between gap-3 rounded-control bg-accent pr-4 pl-4 text-left text-lg font-semibold"
      >
        <span className={cn(!value && 'text-muted-foreground')}>{value ?? t('journey.year')}</span>
        <ChevronDown aria-hidden="true" className={cn('size-5 shrink-0 transition-transform duration-200', open && 'rotate-180')} />
      </button>
      {open ? (
        <div
          id={panel}
          role="group"
          aria-label={label}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              setOpen(false);
            }
          }}
          className="flex flex-col gap-2 rounded-card bg-black/25 p-2 shadow-[inset_0_2px_6px_rgb(0_0_0/0.45)]"
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label={t('journey.year_earlier')}
              disabled={page >= lastPage}
              onClick={() => setPage(page + 1)}
              className="edge grid size-12 place-items-center rounded-control bg-card disabled:opacity-40"
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <span className="font-heading font-bold tabular-nums" aria-live="polite">
              {years[years.length - 1]} – {years[0]}
            </span>
            <button
              type="button"
              aria-label={t('journey.year_later')}
              disabled={page <= 0}
              onClick={() => setPage(page - 1)}
              className="edge grid size-12 place-items-center rounded-control bg-card disabled:opacity-40"
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>
          </div>
          {/* Oldest first, left to right, as on a calendar. */}
          <div className="grid grid-cols-3 gap-1.5 min-[24rem]:grid-cols-4">
            {[...years].reverse().map((y) => {
              const on = y === value;
              return (
                <button
                  key={y}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    onChange(on ? undefined : y);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex min-h-12 items-center justify-center gap-1.5 rounded-control text-base font-semibold tabular-nums transition-colors',
                    on ? 'bg-primary text-primary-foreground shadow-glow' : 'bg-card shadow-raise hover:bg-accent',
                  )}
                >
                  {on ? <Check aria-hidden="true" className="size-4" strokeWidth={3} /> : null}
                  {y}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
