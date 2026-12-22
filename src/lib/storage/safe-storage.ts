import type { StateStorage } from 'zustand/middleware';

export const STATE_KEY = 'petit-pas:state';
const BROKEN_PREFIX = 'petit-pas:broken:';
const MAX_BROKEN = 2;

let available: boolean | null = null;
const memory = new Map<string, string>();

/** True when localStorage works. Some private modes block it; then the app runs from memory (SDD section 8.3). */
export function storageAvailable(): boolean {
  if (available !== null) return available;
  try {
    const probe = '__petit-pas-probe__';
    window.localStorage.setItem(probe, probe);
    window.localStorage.removeItem(probe);
    available = true;
  } catch {
    available = false;
  }
  return available;
}

/** localStorage with try/catch around every call, falling back to memory. It never throws. */
export const safeStorage: StateStorage = {
  getItem(name) {
    if (!storageAvailable()) return memory.get(name) ?? null;
    try {
      return window.localStorage.getItem(name);
    } catch {
      return memory.get(name) ?? null;
    }
  },
  setItem(name, value) {
    memory.set(name, value);
    if (!storageAvailable()) return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Full or blocked: the copy in memory keeps the session going (notice_full, SDD section 8.7).
    }
  },
  removeItem(name) {
    memory.delete(name);
    if (!storageAvailable()) return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Nothing else to do.
    }
  },
};

/** Keeps data that could not be read under petit-pas:broken:<date>. At most two; the oldest goes. */
export function keepBrokenData(raw: string, now = new Date()): void {
  if (!storageAvailable()) return;
  try {
    const store = window.localStorage;
    store.setItem(`${BROKEN_PREFIX}${now.toISOString()}`, raw);
    const keys = Object.keys(store)
      .filter((key) => key.startsWith(BROKEN_PREFIX))
      .sort();
    for (const key of keys.slice(0, Math.max(0, keys.length - MAX_BROKEN))) store.removeItem(key);
  } catch {
    // If even this fails, starting fresh is still safe.
  }
}

/** Test helper: forget the cached availability check and the memory copy. */
export function resetSafeStorageForTests(): void {
  available = null;
  memory.clear();
}
