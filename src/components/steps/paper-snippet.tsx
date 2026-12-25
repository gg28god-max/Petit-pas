'use client';

import { Check, Plus } from 'lucide-react';
import { motion, useReducedMotionConfig } from 'motion/react';
import type { Lang } from '@/content/types';
import type { FilledPart } from '@/lib/pattern/fill';
import { cn } from '@/lib/utils';

type PaperSnippetProps = {
  /** Bilingual CV section heading, e.g. "Work Experience" / "Expérience professionnelle". */
  sectionHeading: string;
  /** Optional role & company subtitle, e.g. "Barista · Café du Coin". */
  roleSubtitle?: string;
  /** Segment-aware line parts (text, filled phrases, active slot). */
  parts: FilledPart[];
  /** The line as it would look with each possible answer. Room is kept for the longest, so a preview never moves the buttons. */
  sizes: FilledPart[][];
  /** Meaning in the app language when CV language differs (R-31). */
  meaning?: string;
  /** Language of the CV line itself. */
  cv: Lang;
  /** Row ID that most recently landed a word (drives squash-and-stretch + staggered letter reveal). */
  justLandedRowId?: string;
  /** Monotonic counter incremented each time a bubble drops onto the paper (drives tactile paper "thud"). */
  landSeq: number;
  /** Total detail slots available for this card (drives quiet minimal step pips, zero text clutter). */
  totalSlots: number;
  /** Number of detail slots answered so far. */
  filledSlots: number;
  /** True when the bullet is finished and ready for the CV. */
  done: boolean;
};

/**
 * Subtle inline SVG fractal-noise paper grain (zero network calls, R-62).
 * Applied at ultra-low opacity over warm ivory cardstock so the snippet reads as crafted paper.
 */
const PAPER_GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

/**
 * Letter-by-letter ink-stamp reveal for a newly dropped phrase.
 * Timing is dynamically capped at ~240ms total so even longer phrases feel snappy and never slow the user down.
 */
function StaggeredPhrase({ text, landSeq, reduce }: { text: string; landSeq: number; reduce: boolean }) {
  if (reduce) return <>{text}</>;
  const total = Array.from(text).length;
  const stepSec = Math.min(0.02, 0.24 / Math.max(1, total));
  // Letters are grouped by word, so a line breaks between words and wraps the same way as plain text.
  const pieces = text.split(/( +)/).filter(Boolean);
  const starts = pieces.map((_, i) => Array.from(pieces.slice(0, i).join('')).length);

  return (
    <>
      {pieces.map((piece, p) =>
        piece.trim() === '' ? (
          piece
        ) : (
          <span key={`${landSeq}-${p}`} className="whitespace-nowrap">
            {Array.from(piece).map((ch, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 4, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: (starts[p]! + i) * stepSec, duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block whitespace-pre"
              >
                {ch}
              </motion.span>
            ))}
          </span>
        ),
      )}
    </>
  );
}

/** Shapes shared by the line people see and the hidden lines that keep its room. They must match. */
const LINE = 'col-start-1 row-start-1 text-[1.0625rem] leading-relaxed font-semibold sm:text-lg';
const FILLED = 'inline-block rounded-md';
const FILLED_PAD = 'px-1.5 py-0.5';
const SLOT = 'inline-flex min-h-[1.65em] items-center gap-1 rounded-md border-[1.5px] border-dashed px-2 py-0 align-baseline';
const BLANK_PLUS = 'size-3.5 shrink-0 opacity-75';
const CARET = 'inline-block h-[1em] w-[1.5px] rounded-full bg-[#434fd6]/75';
const BLANK_LINE = 'inline-block w-6 border-b-[1.5px] border-dotted border-[#434fd6]/40';

/** A hidden copy of the line that only takes up room, in the same grid cell as the real one. */
function SizeLine({ parts }: { parts: FilledPart[] }) {
  return (
    <div aria-hidden="true" data-size-line className={cn(LINE, 'pointer-events-none invisible')}>
      {parts.map((part, index) =>
        part.kind === 'text' ? (
          <span key={index}>{part.text}</span>
        ) : part.kind === 'filled' ? (
          <span key={index} className={cn(FILLED, FILLED_PAD)}>
            {part.text}
          </span>
        ) : (
          <span key={index} className={SLOT}>
            {part.text ? (
              <span>{part.text}</span>
            ) : (
              <>
                <Plus className={BLANK_PLUS} strokeWidth={2.75} />
                <span className={CARET} />
                <span className={BLANK_LINE} />
              </>
            )}
          </span>
        ),
      )}
    </div>
  );
}

/**
 * Crafted white paper CV snippet for S2.6 ("Level up"):
 * - Warm ivory paper texture, layered soft dark shadows, and a subtle folded top-right dog-ear
 *   echoing Folio (no "Live line" text badge clutter).
 * - Shows the exact CV section + role/place so users immediately see where this bullet lives.
 * - Tactile paper "thud" + squash-and-stretch bubble drop-in + snappy letter-by-letter reveal.
 * - Live inline dashed blank with a still ink caret that previews hovered chips in real time.
 */
export function PaperSnippet({
  sectionHeading,
  roleSubtitle,
  parts,
  sizes,
  meaning,
  cv,
  justLandedRowId,
  landSeq,
  totalSlots,
  filledSlots,
  done,
}: PaperSnippetProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const pipCount = Math.min(Math.max(totalSlots, 1), 3);

  return (
    <motion.div
      key={landSeq > 0 ? `thud-${landSeq}` : 'idle'}
      initial={false}
      animate={
        !reduce && landSeq > 0
          ? {
              y: [0, 3, -1, 0],
              rotate: [0, -0.35, 0.15, 0],
              scale: [1, 0.994, 1.004, 1],
            }
          : { y: 0, rotate: 0, scale: 1 }
      }
      transition={{ duration: 0.32, times: [0, 0.28, 0.68, 1], ease: [0.22, 1, 0.36, 1] }}
      style={{
        filter:
          landSeq > 0
            ? 'drop-shadow(0 16px 26px rgba(4, 6, 22, 0.46)) drop-shadow(0 3px 8px rgba(4, 6, 22, 0.28))'
            : 'drop-shadow(0 14px 24px rgba(4, 6, 22, 0.40)) drop-shadow(0 2px 7px rgba(4, 6, 22, 0.24))',
      }}
    >
      <div
        className="on-light relative overflow-hidden rounded-card px-5 py-4 sm:px-6 sm:py-5 short:py-3"
        style={{
          background: 'linear-gradient(180deg, #fffefb 0%, #f8f6ef 100%)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.95)',
          clipPath: 'polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 0 100%)',
        }}
      >
        {/* Ultra-subtle paper grain overlay */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045] mix-blend-multiply"
          style={{ backgroundImage: PAPER_GRAIN_SVG }}
        />

        {/* Subtle folded top-right paper dog-ear (echoes Folio, replaces "Live line" clutter) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 size-[22px]"
          style={{
            background: 'linear-gradient(225deg, transparent 49%, #e4e0d4 50%, #f3f1e8 100%)',
            boxShadow: '-2px 2px 5px rgba(20, 24, 56, 0.14)',
            borderBottomLeftRadius: '4px',
          }}
        />

        {/* Resume section & role header */}
        <div className="relative mb-3 flex items-start justify-between gap-3 border-b border-[#e5e2d8] pb-2.5 pr-5">
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold tracking-[0.09em] text-[#434fd6] uppercase">{sectionHeading}</p>
            {roleSubtitle ? <p className="mt-0.5 truncate text-xs font-semibold text-[#555a78]">{roleSubtitle}</p> : null}
          </div>

          {/* Quiet, text-free state indicator: minimal detail pips while building, crisp mint check when finished */}
          <div aria-hidden="true" className="mt-0.5 flex shrink-0 items-center gap-1.5">
            {done ? (
              <motion.span
                initial={reduce ? false : { scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                className="grid size-5 place-items-center rounded-full bg-mint text-ink shadow-xs"
              >
                <Check className="size-3" strokeWidth={3.5} />
              </motion.span>
            ) : (
              Array.from({ length: pipCount }).map((_, idx) => {
                const filled = idx < filledSlots;
                const current = idx === filledSlots;
                return (
                  <span
                    key={idx}
                    className={cn(
                      'block rounded-full transition-all duration-200',
                      filled
                        ? 'size-2 bg-[#434fd6]'
                        : current
                          ? 'h-2 w-4 bg-[#434fd6]/30 ring-1 ring-[#434fd6]/55'
                          : 'size-1.5 bg-[#161938]/15',
                    )}
                  />
                );
              })
            )}
          </div>
        </div>

        {/* Live resume bullet sentence */}
        <div className="relative flex items-start gap-2.5">
          <span aria-hidden="true" className="mt-0.5 text-lg leading-relaxed font-bold text-[#434fd6] select-none">
            •
          </span>
          <div className="min-w-0 flex-1">
            <div className="grid">
              <p lang={cv === 'fr' ? 'fr' : 'en'} className={cn(LINE, 'text-[#161938]')}>
                {parts.map((part, index) => {
                  if (part.kind === 'text') {
                    return <span key={`t-${index}`}>{part.text}</span>;
                  }

                  if (part.kind === 'filled') {
                    const isFresh = part.rowId === justLandedRowId && landSeq > 0;
                    return (
                      <motion.span
                        key={`f-${part.rowId}-${isFresh ? landSeq : 'settled'}`}
                        initial={
                          isFresh && !reduce
                            ? { y: -7, scaleX: 0.88, scaleY: 1.14, rotate: -1.4, backgroundColor: 'rgba(67, 79, 214, 0.20)' }
                            : false
                        }
                        animate={
                          isFresh && !reduce
                            ? {
                                y: [null, 1, 0],
                                scaleX: [null, 1.06, 0.99, 1],
                                scaleY: [null, 0.93, 1.01, 1],
                                rotate: [null, 0.4, 0],
                                backgroundColor: done ? 'rgba(67, 79, 214, 0)' : 'rgba(67, 79, 214, 0.09)',
                              }
                            : {
                                y: 0,
                                scaleX: 1,
                                scaleY: 1,
                                rotate: 0,
                                backgroundColor: done ? 'rgba(67, 79, 214, 0)' : 'rgba(67, 79, 214, 0.09)',
                              }
                        }
                        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                        className={cn(
                          FILLED,
                          'origin-bottom transition-colors duration-300',
                          done ? 'text-[#161938]' : cn(FILLED_PAD, 'text-[#3641b8]'),
                        )}
                      >
                        {isFresh ? <StaggeredPhrase text={part.text} landSeq={landSeq} reduce={reduce} /> : part.text}
                      </motion.span>
                    );
                  }

                  // Active fill-in-the-blank slot (empty or live chip hover preview)
                  const hasPreview = Boolean(part.preview && part.text);
                  const hasFallback = Boolean(!part.preview && part.text);
                  return (
                    <motion.span
                      key={`s-${part.rowId}`}
                      aria-hidden={!hasFallback ? true : undefined}
                      layout={!reduce}
                      initial={reduce ? false : { opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className={cn(
                        SLOT,
                        'transition-colors duration-150',
                        hasPreview
                          ? 'border-[#434fd6]/70 bg-[#434fd6]/12 text-[#3641b8]'
                          : 'border-[#434fd6]/45 bg-[#434fd6]/[0.06] text-[#434fd6]',
                      )}
                    >
                      {hasPreview ? (
                        <span className="font-semibold">{part.text}</span>
                      ) : hasFallback ? (
                        <span>{part.text}</span>
                      ) : (
                        <>
                          <Plus className={BLANK_PLUS} strokeWidth={2.75} />
                          <span className={CARET} />
                          <span className={BLANK_LINE} />
                        </>
                      )}
                    </motion.span>
                  );
                })}
              </p>
              {sizes.map((size, index) => (
                <SizeLine key={index} parts={size} />
              ))}
            </div>

            {meaning ? <p className="mt-1.5 text-sm leading-snug text-[#555a78]">{meaning}</p> : null}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
