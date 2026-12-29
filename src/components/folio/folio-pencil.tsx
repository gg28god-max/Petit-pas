'use client';

import { useCallback, useEffect, useState } from 'react';
import type { FolioPose } from './folio';

type FrameStep = {
  /** 0-indexed frame column in the horizontal WebP sprite strip. */
  frame: number;
  /** Duration in milliseconds (asymmetric Disney timing "on 2s"). */
  ms: number;
  /** Subtle horizontal ground shadow scale matching squash/stretch. */
  shadow?: number;
};

type PoseStripConfig = {
  frameCount: number;
  /** The frame Folio rests on. Folio stands still, except for a moment when the person achieves something (R-96). */
  stillFrame: number;
  sequence: readonly FrameStep[];
};

const POSE_STRIPS: Record<FolioPose, PoseStripConfig> = {
  'cheerful-wave': {
    frameCount: 8,
    stillFrame: 2,
    sequence: [
      { frame: 7, ms: 540, shadow: 1.0 },
      { frame: 0, ms: 145, shadow: 1.06 },
      { frame: 1, ms: 90, shadow: 0.92 },
      { frame: 2, ms: 120, shadow: 0.96 },
      { frame: 3, ms: 110, shadow: 0.98 },
      { frame: 4, ms: 170, shadow: 0.97 },
      { frame: 5, ms: 115, shadow: 0.98 },
      { frame: 2, ms: 110, shadow: 0.96 },
      { frame: 5, ms: 115, shadow: 0.98 },
      { frame: 6, ms: 145, shadow: 1.03 },
    ],
  },
  'proud-smile': {
    frameCount: 8,
    stillFrame: 0,
    sequence: [
      { frame: 0, ms: 760, shadow: 1.0 },
      { frame: 1, ms: 190, shadow: 0.97 },
      { frame: 2, ms: 260, shadow: 0.96 },
      { frame: 3, ms: 210, shadow: 0.99 },
      { frame: 0, ms: 620, shadow: 1.0 },
      { frame: 4, ms: 165, shadow: 1.03 },
      { frame: 5, ms: 190, shadow: 0.99 },
      { frame: 6, ms: 260, shadow: 0.98 },
      { frame: 7, ms: 220, shadow: 1.0 },
    ],
  },
  'eager-ready': {
    frameCount: 8,
    stillFrame: 0,
    sequence: [
      { frame: 0, ms: 460, shadow: 1.0 },
      { frame: 1, ms: 140, shadow: 1.05 },
      { frame: 2, ms: 125, shadow: 0.96 },
      { frame: 3, ms: 150, shadow: 0.92 },
      { frame: 4, ms: 170, shadow: 0.97 },
      { frame: 5, ms: 135, shadow: 0.94 },
      { frame: 6, ms: 210, shadow: 1.01 },
      { frame: 7, ms: 240, shadow: 1.0 },
    ],
  },
  thrilled: {
    frameCount: 6,
    stillFrame: 2,
    sequence: [
      { frame: 0, ms: 145, shadow: 1.06 },
      { frame: 1, ms: 115, shadow: 0.93 },
      { frame: 2, ms: 210, shadow: 0.97 },
      { frame: 3, ms: 170, shadow: 0.98 },
      { frame: 4, ms: 190, shadow: 0.97 },
      { frame: 5, ms: 340, shadow: 1.0 },
    ],
  },
  blissful: {
    frameCount: 4,
    stillFrame: 0,
    sequence: [
      { frame: 0, ms: 560, shadow: 1.0 },
      { frame: 1, ms: 360, shadow: 0.98 },
      { frame: 2, ms: 440, shadow: 1.02 },
      { frame: 3, ms: 360, shadow: 0.98 },
    ],
  },
  'victory-jump': {
    frameCount: 6,
    stillFrame: 2,
    sequence: [
      { frame: 0, ms: 165, shadow: 1.08 },
      { frame: 1, ms: 95, shadow: 0.84 },
      { frame: 2, ms: 175, shadow: 0.68 },
      { frame: 3, ms: 145, shadow: 0.72 },
      { frame: 4, ms: 110, shadow: 0.86 },
      { frame: 5, ms: 220, shadow: 1.04 },
    ],
  },
};

/** A win lasts about this long, in whole rounds of the pose. Then Folio stands still again. */
const WIN_MS = 2400;

type FolioPencilProps = {
  pose: FolioPose;
  /** Play the pose for a moment, then stop. Give the player a new `key` to play again. */
  playing: boolean;
  /** High-priority loading for hero mascot on home page. */
  priority?: boolean;
  onShadow?: (scale: number) => void;
  onDone?: () => void;
};

/**
 * Hand-drawn pencil-test sprite player for Folio: transparent WebP strips with frame stepping
 * and uneven timing ("on 2s" holds, anticipation, stretch, and blinks). Standing still, it is one small picture of
 * about 20 KB. The strip, up to 280 KB, is fetched only for a win, and the still picture stays until it is ready.
 */
export function FolioPencil({ pose, playing, priority = false, onShadow, onDone }: FolioPencilProps) {
  const { frameCount, stillFrame, sequence } = POSE_STRIPS[pose];
  const [stepIndex, setStepIndex] = useState(0);
  const [ready, setReady] = useState(false);
  // From the cache, a picture can be complete before React listens for it.
  const strip = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete) setReady(true);
  }, []);
  const rounds = Math.max(1, Math.round(WIN_MS / sequence.reduce((ms, s) => ms + s.ms, 0)));
  const step = playing && stepIndex < rounds * sequence.length ? sequence[stepIndex % sequence.length] : undefined;

  useEffect(() => {
    onShadow?.(step?.shadow ?? 1);
    if (!step) {
      if (playing) onDone?.();
      return;
    }
    if (!ready) return;
    const id = window.setTimeout(() => setStepIndex((i) => i + 1), step.ms);
    return () => window.clearTimeout(id);
  }, [step, stepIndex, ready, playing, onShadow, onDone]);

  const shiftPercent = ((step?.frame ?? stillFrame) / frameCount) * 100;

  return (
    <span className="relative block size-full overflow-hidden">
      {step ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={strip}
          src={`/folio/pencil/${pose}.webp`}
          alt=""
          draggable={false}
          decoding="async"
          onLoad={() => setReady(true)}
          onError={onDone}
          className="pointer-events-none block h-full max-w-none select-none"
          style={{
            width: `${frameCount * 100}%`,
            transform: `translate3d(-${shiftPercent}%, 0, 0)`,
            visibility: ready ? undefined : 'hidden',
          }}
        />
      ) : null}
      {step && ready ? null : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/folio/pencil/still/${pose}.webp`}
          alt=""
          width={440}
          height={440}
          draggable={false}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          className="pointer-events-none absolute inset-0 size-full max-w-none select-none"
        />
      )}
    </span>
  );
}
