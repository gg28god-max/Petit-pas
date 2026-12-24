'use client';

import { useEffect, useState } from 'react';
import type { FolioPose } from './folio';

type FrameStep = {
  /** 0-indexed frame column in the horizontal WebP sprite strip. */
  frame: number;
  /** Duration in milliseconds (asymmetric Disney timing "on 2s"). */
  ms: number;
  /** Subtle horizontal ground shadow scale matching squash/stretch. */
  shadow?: number;
  /** True during the active wave peak so an optional sketchy speech bubble can fade in softly. */
  greetingVisible?: boolean;
};

type PoseStripConfig = {
  src: string;
  frameCount: number;
  /** Crisp still frame displayed in Calm Mode / prefers-reduced-motion. */
  stillFrame: number;
  /** Index inside `sequence` to jump to when clicked/hovered for an immediate reaction. */
  reactStep: number;
  sequence: readonly FrameStep[];
};

const POSE_STRIPS: Record<FolioPose, PoseStripConfig> = {
  'cheerful-wave': {
    src: '/folio/pencil/cheerful-wave.webp',
    frameCount: 8,
    stillFrame: 2,
    reactStep: 1,
    sequence: [
      { frame: 7, ms: 540, shadow: 1.0, greetingVisible: false },
      { frame: 0, ms: 145, shadow: 1.06, greetingVisible: false },
      { frame: 1, ms: 90, shadow: 0.92, greetingVisible: true },
      { frame: 2, ms: 120, shadow: 0.96, greetingVisible: true },
      { frame: 3, ms: 110, shadow: 0.98, greetingVisible: true },
      { frame: 4, ms: 170, shadow: 0.97, greetingVisible: true },
      { frame: 5, ms: 115, shadow: 0.98, greetingVisible: true },
      { frame: 2, ms: 110, shadow: 0.96, greetingVisible: true },
      { frame: 5, ms: 115, shadow: 0.98, greetingVisible: true },
      { frame: 6, ms: 145, shadow: 1.03, greetingVisible: false },
    ],
  },
  'proud-smile': {
    src: '/folio/pencil/proud-smile.webp',
    frameCount: 8,
    stillFrame: 0,
    reactStep: 1,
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
    src: '/folio/pencil/eager-ready.webp',
    frameCount: 8,
    stillFrame: 0,
    reactStep: 1,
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
    src: '/folio/pencil/thrilled.webp',
    frameCount: 6,
    stillFrame: 2,
    reactStep: 0,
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
    src: '/folio/pencil/blissful.webp',
    frameCount: 4,
    stillFrame: 0,
    reactStep: 1,
    sequence: [
      { frame: 0, ms: 560, shadow: 1.0 },
      { frame: 1, ms: 360, shadow: 0.98 },
      { frame: 2, ms: 440, shadow: 1.02 },
      { frame: 3, ms: 360, shadow: 0.98 },
    ],
  },
  'victory-jump': {
    src: '/folio/pencil/victory-jump.webp',
    frameCount: 6,
    stillFrame: 2,
    reactStep: 0,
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

type FolioPencilProps = {
  pose: FolioPose;
  animated: boolean;
  hovered: boolean;
  /** Incremented on click/tap to immediately replay the active pose's key action. */
  reactCount: number;
  /** High-priority loading for hero mascot on home page. */
  priority?: boolean;
  onStepChange?: (meta: { shadow: number; greetingVisible: boolean }) => void;
};

/**
 * Hand-drawn Disney rough pencil-test sprite player for Folio.
 * Uses Retina 440×440 transparent WebP strips with GPU-composited frame stepping
 * and asymmetric Disney timing ("on 2s" holds, anticipation, stretch, and blinks).
 */
export function FolioPencil({
  pose,
  animated,
  hovered,
  reactCount,
  priority = false,
  onStepChange,
}: FolioPencilProps) {
  const config = POSE_STRIPS[pose];
  const [stepIndex, setStepIndex] = useState(0);

  // Reset cleanly when pose switches or user clicks to trigger an immediate reaction
  const [prevKey, setPrevKey] = useState(`${pose}:${reactCount}`);
  const currentKey = `${pose}:${reactCount}`;
  if (prevKey !== currentKey) {
    setPrevKey(currentKey);
    setStepIndex(reactCount > 0 ? config.reactStep : 0);
  }

  const stillStep: FrameStep = { frame: config.stillFrame, ms: 0, shadow: 1, greetingVisible: false };
  const activeStep: FrameStep = animated
    ? (config.sequence[stepIndex % config.sequence.length] ?? stillStep)
    : stillStep;

  // Report subtle shadow & greeting-peak sync to parent without forcing extra layout
  useEffect(() => {
    onStepChange?.({
      shadow: activeStep.shadow ?? 1,
      greetingVisible: Boolean(activeStep.greetingVisible),
    });
  }, [activeStep.shadow, activeStep.greetingVisible, onStepChange]);

  // Asymmetric Disney frame timer (pauses cleanly in Calm Mode / reduced motion)
  useEffect(() => {
    if (!animated) return;
    const step = config.sequence[stepIndex % config.sequence.length];
    if (!step) return;
    // Slightly peppier timing when hovered so Folio feels responsive and alive
    const tempo = hovered ? 0.82 : 1;
    const wait = Math.max(70, Math.round(step.ms * tempo));
    const id = window.setTimeout(() => {
      setStepIndex((i) => (i + 1) % config.sequence.length);
    }, wait);
    return () => window.clearTimeout(id);
  }, [animated, config, hovered, stepIndex]);

  const shiftPercent = (activeStep.frame / config.frameCount) * 100;

  return (
    <span className="relative block size-full overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={config.src}
        alt=""
        draggable={false}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        className="pointer-events-none block h-full max-w-none select-none will-change-transform"
        style={{
          width: `${config.frameCount * 100}%`,
          transform: `translate3d(-${shiftPercent}%, 0, 0)`,
        }}
      />
    </span>
  );
}
