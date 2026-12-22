import { CvState } from '@/store/schema';
import { migrate } from './migrations';
import { safeStorage, STATE_KEY } from './safe-storage';

// Save a copy, Open a copy, Erase (SDD section 8.6, R-63, R-64).

const MAX_BYTES = 1024 * 1024;

export function copyFileName(now = new Date()): string {
  return `petit-pas-copy-${now.toISOString().slice(0, 10)}.json`;
}

export function copyText(state: CvState, now = new Date()): string {
  return JSON.stringify({ app: 'petit-pas', schemaVersion: state.schemaVersion, savedAt: now.toISOString(), state }, null, 2);
}

/** Reads a copy. Returns the state, or null when the file is not a Petit Pas copy (the CV stays as it is). */
export function readCopy(text: string): CvState | null {
  if (text.length > MAX_BYTES) return null;
  try {
    const data: unknown = JSON.parse(text);
    if (!data || typeof data !== 'object' || (data as { app?: unknown }).app !== 'petit-pas') return null;
    const { schemaVersion, state } = data as { schemaVersion?: unknown; state?: unknown };
    const parsed = CvState.safeParse(migrate(state, typeof schemaVersion === 'number' ? schemaVersion : 1));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Downloads a file the browser makes itself. The temporary link is freed after a minute. */
export function downloadBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Removes every petit-pas:* key from this device. */
export function eraseAll(): void {
  safeStorage.removeItem(STATE_KEY);
  try {
    for (const key of Object.keys(window.localStorage)) if (key.startsWith('petit-pas:')) window.localStorage.removeItem(key);
  } catch {
    // Storage blocked: the memory copy is already gone.
  }
}
