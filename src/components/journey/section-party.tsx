'use client';

import { Check } from 'lucide-react';
import { motion, useReducedMotionConfig } from 'motion/react';
import { useEffect } from 'react';
import { FolioPencil } from '@/components/folio/folio-pencil';
import { useUi } from '@/store/ui-store';

/** One round of the jump drawing (folio-pencil.tsx). Folio jumps three times: small, big with a turn, small. */
const HOP = 0.91;
const HOPS = [70, 130, 55];
const JUMP = {
  y: HOPS.flatMap((h) => [0, 0, -h, -h, 0, 0]),
  scaleX: HOPS.flatMap(() => [1.08, 1.12, 0.95, 0.95, 1.12, 1.08]),
  scaleY: HOPS.flatMap(() => [0.92, 0.86, 1.06, 1.06, 0.86, 0.92]),
};
const TIMES = HOPS.flatMap((_, i) => [0, 0.16, 0.42, 0.52, 0.84, 1].map((t) => (i + t) / HOPS.length));

const COLOURS = ['#ffc93c', '#3ddc97', '#62c6ff', '#ff8a73', '#fff8ea', '#b9a5ff'];
const STAR = 'M12 2.2 C12.4 7.8 14.2 10.6 21.6 12 C14.6 13.1 12.6 15.2 12 21.8 C11.2 15.6 9.3 13.2 2.4 12 C9.2 10.8 11.4 8.2 12 2.2 Z';
const PAPER = 'M4 7 L18 4 L20 17 L7 20 Z';

/** Pencil stars and bits of paper: a few on the first jump, the most on the big one. The same every time, so nothing is random. */
const BITS = Array.from({ length: 26 }, (_, i) => {
  const big = i >= 8;
  const angle = ((big ? (i - 8) / 18 : i / 8) * 360 - 90) * (Math.PI / 180);
  const reach = big ? 150 + (i % 3) * 34 : 118;
  return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach * 0.8, delay: big ? HOP * 1.4 : HOP * 0.42, star: i % 2 === 0, colour: COLOURS[i % COLOURS.length], size: 16 + (i % 3) * 6, turn: i % 2 ? 200 : -160 };
});

/**
 * A finished section (R-97): Folio jumps for joy where the question was, for under three seconds. It is part of the page, not a card.
 * The next question already waits underneath, with the focus in it: a tap or any key goes straight to it.
 */
export function SectionParty({ name }: { name: string }) {
  const reduce = useReducedMotionConfig() ?? false;

  useEffect(() => {
    // On the way down, so the key press that ended the section doesn't end the party too.
    const skip = (e: KeyboardEvent) => {
      if (!e.repeat) useUi.getState().setParty(null);
    };
    window.addEventListener('keydown', skip, true);
    return () => window.removeEventListener('keydown', skip, true);
  }, []);

  return (
    <motion.div
      data-party
      aria-hidden="true"
      className="absolute inset-0 z-30 cursor-pointer overflow-x-clip"
      onClick={() => useUi.getState().setParty(null)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="sticky top-0 flex h-[min(100%,85dvh)] flex-col items-center justify-center gap-6 px-4 short:gap-3">
        <div className="relative mt-24 size-52 sm:size-60 short:mt-16 short:size-36">
          <motion.span
            className="absolute inset-x-0 bottom-[2%] mx-auto h-[7%] w-[56%] rounded-full bg-black/50 blur-[5px]"
            animate={reduce ? undefined : { scaleX: HOPS.flatMap((h) => [1, 1, 1 - h / 220, 1 - h / 220, 1, 1]) }}
            transition={{ duration: HOP * 3, times: TIMES, ease: 'easeInOut' }}
          />
          {reduce
            ? null
            : BITS.map((b, i) => (
                <motion.svg
                  key={i}
                  viewBox="0 0 24 24"
                  className="absolute top-1/2 left-1/2"
                  style={{ width: b.size, height: b.size, marginLeft: -b.size / 2, marginTop: -b.size }}
                  initial={{ opacity: 0, scale: 0.3, x: 0, y: 0, rotate: 0 }}
                  animate={{ opacity: [0, 1, 1, 0], scale: [0.3, 1.1, 1, 0.7], x: [0, b.x * 0.8, b.x, b.x * 1.05], y: [0, b.y * 0.9 - 30, b.y, b.y + 70], rotate: b.turn }}
                  transition={{ duration: 1.2, delay: b.delay, times: [0, 0.3, 0.6, 1], ease: 'easeOut' }}
                >
                  <path d={b.star ? STAR : PAPER} fill={b.star ? 'none' : b.colour} stroke={b.colour} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </motion.svg>
              ))}
          <motion.div className="relative size-full origin-bottom" animate={reduce ? undefined : JUMP} transition={{ duration: HOP * 3, times: TIMES, ease: 'easeInOut' }}>
            <motion.div className="size-full" animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: HOP * 0.6, delay: HOP * 1.2, ease: 'easeInOut' }}>
              <FolioPencil pose={reduce ? 'thrilled' : 'victory-jump'} playing={!reduce} />
            </motion.div>
          </motion.div>
        </div>
        <p className="relative z-10 flex items-center gap-3 text-center font-heading text-2xl leading-tight font-bold text-balance text-white sm:text-3xl">
          <motion.span
            className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-ink"
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 14, delay: 0.35 }}
          >
            <Check className="size-5" strokeWidth={3.5} />
          </motion.span>
          {name}
        </p>
      </div>
    </motion.div>
  );
}
