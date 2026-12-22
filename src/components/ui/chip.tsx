'use client';

import { Check } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

type ChipProps = Omit<ComponentProps<'button'>, 'onChange'> & {
  selected: boolean;
  onSelectedChange?: (selected: boolean) => void;
};

/**
 * A toggle chip (SDD section 17). The state is shown three ways, never by colour alone (R-73):
 * a check mark, a Blurple fill, and aria-pressed for screen readers.
 */
export function Chip({ selected, onSelectedChange, className, children, onClick, ...props }: ChipProps) {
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
        'data-[selected=true]:border-transparent data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground data-[selected=true]:shadow-glow',
        'disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {selected ? <Check aria-hidden="true" className="size-5 shrink-0" strokeWidth={3} /> : null}
      <span>{children}</span>
    </button>
  );
}
