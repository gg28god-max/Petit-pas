import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Folio, type FolioMood, type FolioSize } from './folio';

type FolioSaysProps = {
  mood?: FolioMood;
  folds?: number;
  bird?: boolean;
  celebrate?: boolean;
  size?: FolioSize;
  /** The line, already translated (messages, folio.*). */
  children: ReactNode;
  /** Announce new lines to screen readers. Off when the bubble holds a focused heading instead. */
  live?: boolean;
  className?: string;
};

/** Folio with a speech bubble. The bubble is polite live text, so screen readers hear new lines. */
export function FolioSays({ mood, folds, bird, celebrate, size = 96, children, live = true, className }: FolioSaysProps) {
  return (
    <div className={cn('flex items-end gap-3', className)}>
      <Folio mood={mood} folds={folds} bird={bird} celebrate={celebrate} size={size} />
      <div
        aria-live={live ? 'polite' : undefined}
        className="relative mb-4 max-w-sm min-w-0 rounded-card break-words bg-card px-4 py-3 shadow-lift text-base font-semibold before:absolute before:-left-[9px] before:bottom-4 before:size-4 before:rotate-45 before:bg-card"
      >
        {children}
      </div>
    </div>
  );
}
