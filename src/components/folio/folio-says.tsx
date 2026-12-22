import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Folio, type FolioMood, type FolioSize } from './folio';

type FolioSaysProps = {
  mood?: FolioMood;
  folds?: number;
  bird?: boolean;
  size?: FolioSize;
  /** The line, already translated (messages, folio.*). */
  children: ReactNode;
  /** Announce new lines to screen readers. Off when the bubble holds a focused heading instead. */
  live?: boolean;
  className?: string;
};

/** Folio with a speech bubble. The bubble is polite live text, so screen readers hear new lines. */
export function FolioSays({ mood, folds, bird, size = 96, children, live = true, className }: FolioSaysProps) {
  return (
    <div className={cn('flex items-end gap-3', className)}>
      <Folio mood={mood} folds={folds} bird={bird} size={size} />
      <div
        aria-live={live ? 'polite' : undefined}
        className="relative mb-4 max-w-sm rounded-card border-2 border-ink bg-white px-4 py-3 text-base font-semibold shadow-card before:absolute before:-left-[9px] before:bottom-4 before:size-4 before:rotate-45 before:border-b-2 before:border-l-2 before:border-ink before:bg-white"
      >
        {children}
      </div>
    </div>
  );
}
