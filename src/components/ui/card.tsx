import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** A card: a night-blue surface, 16 px corners, no outline, a soft shadow (SDD section 17). */
export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn('rounded-card bg-card p-5 text-card-foreground shadow-raise', className)}
      {...props}
    />
  );
}
