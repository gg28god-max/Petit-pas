// @ts-expect-error: Next ships this compiled copy (the one its router uses) without types.
import { pathToRegexp } from 'next/dist/compiled/path-to-regexp';
import { describe, expect, it } from 'vitest';
import { UNKNOWN_LOCALE_SOURCE } from '@/i18n/unknown-locale-rewrite';

const matches = (path: string): boolean => (pathToRegexp(UNKNOWN_LOCALE_SOURCE, [], {}) as RegExp).test(path);

describe('unknown-language rewrite', () => {
  it.each(['/en', '/fr', '/en/play', '/fr/cv', '/en/lab', '/en/a/b'])('leaves %s alone', (path) => {
    expect(matches(path)).toBe(false);
  });

  it.each(['/de', '/de/play', '/enx', '/fr-CA', '/english/x', '/hello'])('sends %s to the 404', (path) => {
    expect(matches(path)).toBe(true);
  });
});
