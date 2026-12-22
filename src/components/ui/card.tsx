import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** A card: 2 px ink border, 16 px corners, soft shadow (SDD section 17). */
export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn('rounded-card border-2 border-ink bg-card p-5 text-card-foreground shadow-card', className)}
      {...props}
    />
  );
}
