// Our own English with American words (R-105, bible 0.4). Shared by the app and scripts/bible-to-messages.mjs.
// Never for what the person typed.

/** Returns a function that swaps whole words, from a table such as { colour: 'color', CV: 'resume' }. */
export function americanizer(/** @type {Record<string, string>} */ words) {
  const some = new RegExp(`\\b(${Object.keys(words).join('|')})\\b`, 'gi');
  return (/** @type {string} */ text) =>
    text.replace(some, (word, _match, at) => {
      const short = words[word]; // "CV" is in the table as it is written
      const us = short ?? words[word.toLowerCase()];
      if (us === undefined) return word;
      // "CV" has capitals wherever it stands, so only the start of a sentence gives "Resume" one.
      const capital = word === word.toUpperCase() ? /(^|[.!?]\s+)$/.test(text.slice(0, at)) : word[0] !== word[0]?.toLowerCase();
      return capital ? us[0]?.toUpperCase() + us.slice(1) : us;
    });
}
