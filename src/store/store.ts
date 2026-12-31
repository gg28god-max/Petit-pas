'use client';

import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { keepBrokenData, safeStorage, STATE_KEY } from '@/lib/storage/safe-storage';
import { migrate } from '@/lib/storage/migrations';
import { CvState, defaultState, SCHEMA_VERSION, type Settings } from './schema';

type Actions = {
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  /** Changes saved data. The function gets a copy it may change freely; the copy becomes the new state. */
  apply: (change: (draft: CvState) => void) => void;
  /** Replaces all saved data (Open a copy, Erase). */
  replace: (next: CvState) => void;
};

export type Store = CvState &
  Actions & {
    /** True once saved data has been read (or found missing). StoreGate waits for it. */
    hydrated: boolean;
    /** Set when saved data could not be read and was kept aside (notice_broken). */
    recoveredFromBroken: boolean;
    /** True when this visit continued from saved data (not a first visit). */
    fromSave: boolean;
  };

let brokenOnRead = false;
let lastWritten = '';
/** True while this tab reads what another tab saved. */
let readingOtherTab = false;

/** JSON with sorted keys, so the same data always gives the same text. */
export function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, v: unknown) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : v,
  );
}

/** True when saved text from another tab holds the same data this tab last saved (an echo, not a change). */
function isEcho(raw: string): boolean {
  try {
    return canonical((JSON.parse(raw) as { state?: unknown }).state) === lastWritten;
  } catch {
    return false;
  }
}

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
    // Zustand saves right after every read. Saving another tab's data back would make two tabs on different
    // versions of the app answer each other forever.
    if (readingOtherTab) return;
    lastWritten = canonical(value.state);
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

/** Only the saved parts: runtime flags and actions stay out of storage. */
export function savedPart(state: CvState): CvState {
  const { schemaVersion, settings, contact, experiences, scenarioAnswers, canDo, canDoDepth, countOn, countOnProof, toolPicks, ownTools, tools, knowledge, best, skills, education } = state;
  const { languages, certificates, noCertificates, keptWords, profile, progress } = state;
  return {
    schemaVersion,
    settings,
    contact,
    experiences,
    scenarioAnswers,
    canDo,
    canDoDepth,
    countOn,
    countOnProof,
    toolPicks,
    ownTools,
    tools,
    knowledge,
    best,
    skills,
    education,
    languages,
    certificates,
    noCertificates,
    keptWords,
    profile,
    progress,
  };
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      ...defaultState(),
      hydrated: false,
      recoveredFromBroken: false,
      fromSave: false,
      setSetting: (key, value) => set((state) => ({ settings: { ...state.settings, [key]: value } })),
      apply: (change) => {
        const draft = structuredClone(savedPart(get()));
        change(draft);
        set(draft);
      },
      replace: (next) => set(savedPart(next)),
    }),
    {
      name: STATE_KEY,
      version: SCHEMA_VERSION,
      storage: persistStorage,
      partialize: (state): CvState => savedPart(state),
      migrate: (old, version) => migrate(old, version) as CvState,
      merge: (persisted, current) => mergeSaved(persisted, current),
      // The server has no storage, so reading waits for the browser (StoreGate calls rehydrate).
      skipHydration: true,
      onRehydrateStorage: () => () => {
        useStore.setState((state) => ({ hydrated: true, recoveredFromBroken: state.recoveredFromBroken || brokenOnRead }));
      },
    },
  ),
);

/** The CV itself, without the settings: what "updated from your other tab" is about. */
const cvPart = (state: CvState) => canonical({ ...savedPart(state), settings: undefined });

/**
 * Takes over what another tab saved, without saving it again. True when the CV changed, not only a setting.
 * An older version of the app leaves out settings it doesn't know; this tab keeps its own value for those.
 */
export function readOtherTab(raw: string): boolean {
  if (isEcho(raw)) return false;
  const before = useStore.getState();
  const cv = cvPart(before);
  readingOtherTab = true;
  try {
    void useStore.persist.rehydrate(); // storage is synchronous, so this is done when it returns
    const known = savedSettings(raw);
    if (known) useStore.setState((state) => ({ settings: { ...before.settings, ...pick(state.settings, known) } }));
    lastWritten = canonical(savedPart(useStore.getState()));
  } finally {
    readingOtherTab = false;
  }
  return cvPart(useStore.getState()) !== cv;
}

/** The names of the settings in saved text, or nothing when it can't be read. */
function savedSettings(raw: string): string[] | undefined {
  try {
    const settings = (JSON.parse(raw) as { state?: { settings?: unknown } }).state?.settings;
    return settings && typeof settings === 'object' ? Object.keys(settings) : undefined;
  } catch {
    return undefined;
  }
}

function pick(settings: Settings, names: string[]): Partial<Settings> {
  return Object.fromEntries(Object.entries(settings).filter(([name]) => names.includes(name)));
}

export const useSettings = () => useStore((state) => state.settings);
