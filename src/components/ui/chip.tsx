'use client';

import { Check, Star } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

type ChipProps = Omit<ComponentProps<'button'>, 'onChange'> & {
  selected: boolean;
  /** A small star: job ads often ask for it. */
  star?: boolean;
  onSelectedChange?: (selected: boolean) => void;
};

/** "Often in job ads" (R-101). The line that explains it is `StarNote`. */
export const StarMark = ({ className }: { className?: string }) => <Star aria-hidden="true" className={cn('size-4 shrink-0 fill-current text-sunny', className)} />;

/**
 * A toggle chip (SDD section 17). The state is shown three ways, never by colour alone (R-73):
 * a check mark, a Blurple fill, and aria-pressed for screen readers.
 */
export function Chip({ selected, star, onSelectedChange, className, children, onClick, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-selected={selected}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onSelectedChange?.(!selected);
      }}
      className={cn(
        'inline-flex min-h-12 items-center gap-2 rounded-pill px-4 text-base font-semibold transition-[background-color,box-shadow,transform] duration-100 select-none',
        'bg-card shadow-raise hover:bg-accent active:translate-y-px',
        'data-[selected=true]:border-transparent data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground',
        'disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {/* The check takes the star's place: one sign at a time. */}
      {selected ? <Check aria-hidden="true" className="size-5 shrink-0" strokeWidth={3} /> : star ? <StarMark /> : null}
      <span>{children}</span>
    </button>
  );
}
