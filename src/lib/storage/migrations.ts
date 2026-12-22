import { safeStorage } from './safe-storage';

// Upgrades saved data from older versions (SDD section 8.3). Version 1 is the first, so there is
// nothing to upgrade yet. Before any future upgrade, a copy is kept under petit-pas:pre-migration:v<N>.
const PRE_MIGRATION = 'petit-pas:pre-migration:v';

const steps: Record<number, (data: unknown) => unknown> = {
  // 1: (data) => ({ ...data, schemaVersion: 2, … }),
};

export function migrate(data: unknown, fromVersion: number): unknown {
  let current = data;
  let version = fromVersion;
  while (steps[version]) {
    // Keep the newest copy only.
    for (let v = 0; v < version; v++) safeStorage.removeItem(`${PRE_MIGRATION}${v}`);
    safeStorage.setItem(`${PRE_MIGRATION}${version}`, JSON.stringify(current));
    current = steps[version]?.(current);
    version++;
  }
  return current;
}
