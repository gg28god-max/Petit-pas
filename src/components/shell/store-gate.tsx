'use client';

import type { ReactNode } from 'react';
import { useStore } from '@/store/store';

/**
 * Waits until saved data has been read, so the first screen never flashes the wrong content (SDD section 8.3).
 * The placeholder is calm: no spinner, just the space the content will take.
 */
export function StoreGate({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const hydrated = useStore((state) => state.hydrated);
  return hydrated ? children : fallback;
}
