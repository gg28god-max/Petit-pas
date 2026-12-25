'use client';

import { Square, Volume2, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotionConfig } from 'motion/react';
import { useEffect, useState } from 'react';
import type { FolioCoachContent } from '@/lib/journey/folio-coach';
import { cn } from '@/lib/utils';

type FolioCoachCardProps = {
  id: string;
  open: boolean;
  onClose: () => void;
  coach: FolioCoachContent;
  /** Plain text spoken aloud when the user clicks Listen (question + optional hint). */
  speechText: string;
};

function CoachPanel({
  id,
  onClose,
  coach,
  speechText,
  reduce,
}: Omit<FolioCoachCardProps, 'open'> & { reduce: boolean }) {
  const [speaking, setSpeaking] = useState(false);
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window && Boolean(speechText.trim());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [onClose]);

  const toggleSpeak = () => {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(speechText);
    utter.lang = coach.speechLang;
    utter.rate = 0.96;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(utter);
  };

  return (
    <motion.aside
      id={id}
      aria-label={coach.title}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.985 }}
      transition={{ duration: reduce ? 0.12 : 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="-mt-4 rounded-card bg-card px-5 py-4 shadow-lift"
    >
      {/* Main tip up front + quiet Listen / Close actions on the right */}
      <div className="flex items-start gap-3">
        <p className="min-w-0 flex-1 text-[15px] leading-relaxed font-medium text-foreground">{coach.tip}</p>

        <div className="-mt-1 -mr-1.5 flex shrink-0 items-center gap-0.5">
          {canSpeak ? (
            <button
              type="button"
              onClick={toggleSpeak}
              aria-pressed={speaking}
              aria-label={speaking ? coach.stopLabel : coach.listenLabel}
              title={speaking ? coach.stopLabel : coach.listenLabel}
              className={cn(
                'inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-semibold transition-colors',
                speaking
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-white/[0.08] hover:text-foreground',
              )}
            >
              {speaking ? (
                <Square aria-hidden="true" className="size-3 fill-current" />
              ) : (
                <Volume2 aria-hidden="true" className="size-3.5" strokeWidth={2.25} />
              )}
              <span className="hidden sm:inline">{speaking ? coach.stopLabel : coach.listenLabel}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onClose}
            aria-label={coach.closeLabel}
            className="grid size-8 cursor-pointer place-items-center rounded-pill text-muted-foreground transition-colors hover:bg-white/[0.08] hover:text-foreground"
          >
            <X aria-hidden="true" className="size-4" strokeWidth={2.25} />
          </button>
        </div>
      </div>

      {/* Clean inline example (or quiet reassurance if this step has no example) — zero nested boxes */}
      <div className="mt-3 border-t border-white/[0.07] pt-2.5 text-sm leading-snug">
        {coach.example ? (
          <p className="text-foreground/90">
            <span className="font-medium text-muted-foreground">{coach.exampleLabel}: </span>
            <span className="font-semibold text-foreground">{coach.example.replace(/^•\s*/, '')}</span>
          </p>
        ) : (
          <p className="text-muted-foreground">{coach.cheer}</p>
        )}
      </div>
    </motion.aside>
  );
}

/**
 * Simple, calm recruiter-tip & example card anchored right below Folio when tapped.
 * Includes a 100% local browser read-aloud toggle (Web Speech API, zero network calls).
 */
export function FolioCoachCard({ id, open, onClose, coach, speechText }: FolioCoachCardProps) {
  const reduce = useReducedMotionConfig() ?? false;
  return (
    <AnimatePresence initial={false}>
      {open ? <CoachPanel id={id} onClose={onClose} coach={coach} speechText={speechText} reduce={reduce} /> : null}
    </AnimatePresence>
  );
}
