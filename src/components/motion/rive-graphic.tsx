'use client';

import { Alignment, Fit, Layout, RuntimeLoader, useRive } from '@rive-app/react-canvas';
import { useReducedMotionConfig } from 'motion/react';
import { type ReactNode, useEffect, useState } from 'react';
import { RIVE_WASM_URL } from '@/lib/rive/runtime';
import { cn } from '@/lib/utils';

let wasmConfigured = false;
function ensureSelfHostedRive() {
  if (wasmConfigured || typeof window === 'undefined') return;
  wasmConfigured = true;
  RuntimeLoader.setWasmUrl(RIVE_WASM_URL);
}

export type RiveGraphicProps = {
  /** Self-hosted path under /rive/*.riv (e.g. '/rive/folio.riv' or '/rive/badge.riv'). */
  src: string;
  /** Optional artboard name (defaults to the file's default artboard). */
  artboard?: string;
  /** State machine name inside the .riv file (defaults to 'State Machine 1'). */
  stateMachine?: string;
  /** Declarative boolean or number inputs synced to the active Rive State Machine. */
  inputs?: Record<string, boolean | number>;
  /** One-shot trigger fired whenever `count` increments (e.g. `{ name: 'react', count: clicks }`). */
  trigger?: { name: string; count: number };
  /** Static accessible fallback rendered while loading, on load error, or under reduced motion when `staticOnReducedMotion` is true. */
  fallback?: ReactNode;
  /** When true (default), renders `fallback` instead of playing canvas motion under prefers-reduced-motion. */
  staticOnReducedMotion?: boolean;
  /** Optional accessible label; omit for purely decorative animations. */
  label?: string;
  className?: string;
};

/**
 * Reusable, privacy-safe Rive canvas player for Petit Pas motion graphics.
 * Always loads self-hosted /rive/rive.wasm (zero external CDN requests) and respects
 * prefers-reduced-motion and the in-app Reduce Motion toggle.
 */
export function RiveGraphic({
  src,
  artboard,
  stateMachine = 'State Machine 1',
  inputs,
  trigger,
  fallback,
  staticOnReducedMotion = true,
  label,
  className,
}: RiveGraphicProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  ensureSelfHostedRive();

  const skipRive = failed || (reduce && staticOnReducedMotion && Boolean(fallback));

  const { rive, RiveComponent } = useRive(
    skipRive
      ? null
      : {
          src,
          artboard,
          stateMachines: stateMachine,
          autoplay: !reduce,
          layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
          onLoad: () => setLoaded(true),
          onLoadError: () => setFailed(true),
        },
  );

  // Sync declarative boolean / number inputs into the Rive State Machine.
  useEffect(() => {
    if (!rive || !inputs) return;
    const smInputs = rive.stateMachineInputs(stateMachine);
    if (!smInputs) return;
    for (const [name, value] of Object.entries(inputs)) {
      const target = smInputs.find((i) => i.name === name);
      if (target) target.value = value;
    }
  }, [rive, stateMachine, inputs]);

  // Fire one-shot Rive triggers whenever count increments.
  useEffect(() => {
    if (!rive || !trigger || trigger.count <= 0) return;
    const smInputs = rive.stateMachineInputs(stateMachine);
    const target = smInputs?.find((i) => i.name === trigger.name);
    if (target && typeof target.fire === 'function') target.fire();
  }, [rive, stateMachine, trigger]);

  // Pause/resume cleanly if the user toggles Reduce Motion in settings.
  useEffect(() => {
    if (!rive) return;
    if (reduce) rive.pause();
    else rive.play();
  }, [rive, reduce]);

  if (skipRive) {
    return <span className={cn('relative inline-flex size-full items-center justify-center', className)}>{fallback ?? null}</span>;
  }

  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('relative inline-flex size-full items-center justify-center', className)}
    >
      {!loaded && fallback ? <span className="absolute inset-0 flex items-center justify-center">{fallback}</span> : null}
      <RiveComponent className={cn('size-full transition-opacity duration-200', loaded ? 'opacity-100' : 'opacity-0')} />
    </span>
  );
}
