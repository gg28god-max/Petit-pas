import { rows } from '@/content/generated/decks';

/** Non-empty subsets of size at most n, in a fixed order. */
export function subsets(ids: string[], n: number): string[][] {
  if (n <= 0) return [];
  const out: string[][] = [];
  const walk = (start: number, current: string[]) => {
    for (let i = start; i < ids.length; i++) {
      const next = [...current, ids[i] as string];
      out.push(next);
      if (next.length < n) walk(i + 1, next);
    }
  };
  walk(0, []);
  return out;
}

/** Every combination of at most `max` chips in total (R-22). Multi rows can hold several chips. */
export function combos(rowIds: string[], max: number): Array<Record<string, string[]>> {
  let out: Array<Record<string, string[]>> = [{}];
  for (const id of rowIds) {
    const row = rows[id];
    if (!row) throw new Error(`unknown row ${id}`);
    out = out.flatMap((picks) => {
      const left = max - Object.values(picks).flat().length;
      return [picks, ...subsets(row.chips.map((c) => c.id), row.multi ? left : Math.min(left, 1)).map((s) => ({ ...picks, [id]: s }))];
    });
  }
  return out;
}
