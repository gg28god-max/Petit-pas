import type { FolioPose } from '@/components/folio/folio';

/**
 * Self-hosted Rive WebAssembly path (copied from @rive-app/canvas by scripts/copy-rive-wasm.mjs).
 * Keeps 100% of network requests on 'self' (R-62 & strict CSP).
 */
export const RIVE_WASM_URL = '/rive/rive.wasm';

/**
 * Set this to '/rive/folio.riv' once your exported Rive state machine is placed in public/rive/folio.riv.
 * Leave null to use the 3D WebP + Framer Motion rig across the app.
 */
export const FOLIO_RIVE_SRC: string | null = null;

/** State Machine input contract for public/rive/folio.riv (matches public/rive/README.md). */
export const FOLIO_RIVE_STATE_MACHINE = 'State Machine 1';
export const FOLIO_POSE_INDEX: Record<FolioPose, number> = {
  'proud-smile': 0,
  'cheerful-wave': 1,
  blissful: 2,
  thrilled: 3,
  'victory-jump': 4,
  'eager-ready': 5,
};
