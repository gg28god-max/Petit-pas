import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { keepBrokenData, resetSafeStorageForTests, safeStorage, STATE_KEY } from '@/lib/storage/safe-storage';
import { defaultState } from '@/store/schema';
import { mergeSaved, persistStorage, useStore } from '@/store/store';

class FakeStorage {
  [key: string]: unknown;
  getItem(key: string) {
    return Object.hasOwn(this, key) ? String(this[key]) : null;
  }
  setItem(key: string, value: string) {
    this[key] = String(value);
  }
  removeItem(key: string) {
    delete this[key];
  }
}

const brokenKeys = (s: FakeStorage) => Object.keys(s).filter((k) => k.startsWith('petit-pas:broken:'));
let storage: FakeStorage;

beforeEach(() => {
  storage = new FakeStorage();
  (globalThis as { window?: unknown }).window = { localStorage: storage };
  resetSafeStorageForTests();
});

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
  resetSafeStorageForTests();
});

describe('loading saved data safely (SDD section 8.3)', () => {
  it('uses valid saved settings and marks the visit as a return', () => {
    const saved = { ...defaultState('fr'), settings: { ...defaultState('fr').settings, sound: true } };
    const merged = mergeSaved(saved, useStore.getState());
    expect(merged.settings.uiLocale).toBe('fr');
    expect(merged.settings.sound).toBe(true);
    expect(merged.fromSave).toBe(true);
  });

  it('keeps invalid data aside and starts fresh, without throwing', () => {
    const current = useStore.getState();
    const merged = mergeSaved({ schemaVersion: 1, settings: { uiLocale: 'de' } }, current);
    expect(merged.settings).toEqual(current.settings);
    expect(merged.recoveredFromBroken).toBe(true);
    expect(brokenKeys(storage)).toHaveLength(1);
  });

  it('keeps text that is not JSON aside instead of overwriting it', () => {
    storage.setItem(STATE_KEY, '{oops');
    expect(persistStorage.getItem(STATE_KEY)).toBeNull();
    expect(brokenKeys(storage)).toHaveLength(1);
    expect(storage.getItem(brokenKeys(storage)[0] ?? '')).toBe('{oops');
  });

  it('reads what persist writes', () => {
    persistStorage.setItem(STATE_KEY, { state: defaultState('en'), version: 1 });
    expect(persistStorage.getItem(STATE_KEY)).toEqual({ state: defaultState('en'), version: 1 });
  });

  it('keeps at most two broken copies, dropping the oldest', () => {
    keepBrokenData('a', new Date('2026-01-01'));
    keepBrokenData('b', new Date('2026-01-02'));
    keepBrokenData('c', new Date('2026-01-03'));
    const keys = brokenKeys(storage).sort();
    expect(keys).toHaveLength(2);
    expect(storage.getItem(keys[0] ?? '')).toBe('b');
  });

  it('falls back to memory when storage is blocked', () => {
    (globalThis as { window?: unknown }).window = {
      get localStorage(): Storage {
        throw new Error('blocked');
      },
    };
    resetSafeStorageForTests();
    safeStorage.setItem('x', '1');
    expect(safeStorage.getItem('x')).toBe('1');
  });
});

describe('settings', () => {
  it('start with sound off (R-50) and saves only choices', () => {
    const state = useStore.getState();
    expect(state.settings.sound).toBe(false);
    state.setSetting('calmMode', true);
    expect(useStore.getState().settings.calmMode).toBe(true);
  });
});
