'use client';

import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { keepBrokenData, safeStorage, STATE_KEY } from '@/lib/storage/safe-storage';
import { CvState, defaultState, SCHEMA_VERSION, type Settings } from './schema';

type Actions = {
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
};

export type Store = CvState & Actions & {
  /** True once saved data has been read (or found missing). StoreGate waits for it. */
  hydrated: boolean;
  /** Set when saved data could not be read and was kept aside (notice_broken). */
  recoveredFromBroken: boolean;
  /** True when this visit continued from saved data (not a first visit). */
  fromSave: boolean;
};

let brokenOnRead = false;

/**
 * Reads { state, version } as Zustand's persist writes it. Text that is not JSON, or not that shape,
 * is kept aside instead of being overwritten by the next save.
 */
export const persistStorage: PersistStorage<CvState> = {
  getItem(name) {
    const raw = safeStorage.getItem(name) as string | null;
    if (raw === null) return null;
    try {
      const value: unknown = JSON.parse(raw);
      if (value && typeof value === 'object' && 'state' in value && 'version' in value) {
        return value as StorageValue<CvState>;
      }
    } catch {
      // Falls through to "broken" below.
    }
    keepBrokenData(raw);
    brokenOnRead = true;
    return null;
  },
  setItem(name, value) {
    safeStorage.setItem(name, JSON.stringify(value));
  },
  removeItem(name) {
    safeStorage.removeItem(name);
  },
};

/**
 * Checks saved data with zod before using it (SDD section 8.3). Bad data never crashes the app:
 * it is kept aside under petit-pas:broken:<date> and the app starts fresh.
 */
export function mergeSaved(persisted: unknown, current: Store): Store {
  if (persisted === undefined || persisted === null) return current;
  const parsed = CvState.safeParse(persisted);
  if (parsed.success) return { ...current, ...parsed.data, fromSave: true };
  keepBrokenData(JSON.stringify(persisted));
  return { ...current, recoveredFromBroken: true };
}

export const useStore = create<Store>()(
  persist(
    (set) => ({
      ...defaultState(),
      hydrated: false,
      recoveredFromBroken: false,
      fromSave: false,
      setSetting: (key, value) => set((state) => ({ settings: { ...state.settings, [key]: value } })),
    }),
    {
      name: STATE_KEY,
      version: SCHEMA_VERSION,
      storage: persistStorage,
      // Save choices only. Runtime flags and actions stay out of storage.
      partialize: (state): CvState => ({ schemaVersion: state.schemaVersion, settings: state.settings }),
      merge: (persisted, current) => mergeSaved(persisted, current),
      // The server has no storage, so reading waits for the browser (StoreGate calls rehydrate).
      skipHydration: true,
      onRehydrateStorage: () => () => {
        useStore.setState((state) => ({ hydrated: true, recoveredFromBroken: state.recoveredFromBroken || brokenOnRead }));
      },
    },
  ),
);

export const useSettings = () => useStore((state) => state.settings);
