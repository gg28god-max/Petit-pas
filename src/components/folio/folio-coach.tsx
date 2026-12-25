'use client';

import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { useEffect } from 'react';
import type { FolioCoachContent } from '@/lib/journey/folio-coach';

type FolioCoachCardProps = {
  id: string;
  open: boolean;
  onClose: () => void;
  coach: FolioCoachContent;
};

function CoachPanel({
  id,
  onClose,
  coach,
  reduce,
}: Omit<FolioCoachCardProps, 'open'> & { reduce: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.aside
      id={id}
      aria-label={coach.title}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.985 }}
      transition={{ duration: reduce ? 0.12 : 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="-mt-4 rounded-card bg-card px-4 py-4 shadow-lift sm:px-5"
    >
      <div className="flex items-start gap-3.5 sm:gap-4">
        {/* Hand-drawn 2B graphite pencil spot illustration supporting the tip */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/coach/pencil/${coach.sketch}.webp`}
          alt=""
          aria-hidden="true"
          width={72}
          height={72}
          className="mt-0.5 size-14 shrink-0 object-contain select-none sm:size-[4.5rem]"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <p className="min-w-0 flex-1 text-[15px] leading-relaxed font-medium text-foreground">{coach.tip}</p>
            <button
              type="button"
              onClick={onClose}
              aria-label={coach.closeLabel}
              className="-mt-1 -mr-1.5 grid size-8 shrink-0 cursor-pointer place-items-center rounded-pill text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground"
            >
              <X aria-hidden="true" className="size-4" strokeWidth={2.25} />
            </button>
          </div>

          <div className="mt-2.5 border-t border-white/[0.07] pt-2.5 text-sm leading-snug">
            {coach.example ? (
              <p className="text-foreground/90">
                <span className="font-medium text-muted-foreground">{coach.exampleLabel}: </span>
                <span className="font-semibold text-foreground">{coach.example}</span>
              </p>
            ) : (
              <p className="text-muted-foreground">{coach.cheer}</p>
            )}
          </div>
        </div>
      </div>
    </motion.aside>
  );
}

/**
 * Simple, calm recruiter-tip & example card anchored right below Folio when tapped,
 * supported by a hand-drawn 2B graphite pencil illustration.
 */
export function FolioCoachCard({ id, open, onClose, coach }: FolioCoachCardProps) {
  const reduce = useReducedMotionConfig() ?? false;
  return (
    <AnimatePresence initial={false}>
      {open ? <CoachPanel id={id} onClose={onClose} coach={coach} reduce={reduce} /> : null}
    </AnimatePresence>
  );
}
