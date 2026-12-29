// When is a typed word close enough to a known word to ask about it? Shared by the app and scripts/spelling.mjs.

/** Shorter words are too often names or initials. */
export const MIN_LETTERS = 5;

/** The words of a text, as typed. Apostrophes, hyphens and digits split. */
export const wordsOf = (/** @type {string} */ text) => text.normalize('NFC').match(/[A-Za-zÀ-ÖØ-öø-ÿŒœ]+/g) ?? [];

/** Lower case, no accents: "École" → "ecole". */
export const fold = (/** @type {string} */ word) =>
  word
    .toLocaleLowerCase('fr')
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/** How many slips a word of this length may have. */
export const reach = (/** @type {string} */ word) => (word.length >= 9 ? 2 : 1);

/** Slips between two words: a letter added, lost, changed, or two letters swapped. Stops counting past `max`. */
export function distance(/** @type {string} */ a, /** @type {string} */ b, /** @type {number} */ max) {
  let before = /** @type {number[]} */ ([]);
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      let n = Math.min(/** @type {number} */ (row[j]) + 1, /** @type {number} */ (next[j - 1]) + 1, /** @type {number} */ (row[j - 1]) + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n = Math.min(n, /** @type {number} */ (before[j - 2]) + 1);
      next[j] = n;
    }
    if (Math.min(...next) > max) return max + 1;
    before = row;
    row = next;
  }
  return /** @type {number} */ (row[b.length]);
}
