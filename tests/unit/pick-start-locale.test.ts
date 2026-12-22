import { describe, expect, it } from 'vitest';
import { pickStartLocale } from '@/i18n/pick-start-locale';

const saved = (uiLocale: unknown) => JSON.stringify({ state: { settings: { uiLocale } }, version: 1 });

describe('pickStartLocale', () => {
  it('uses the saved app language first', () => {
    expect(pickStartLocale(saved('fr'), ['en-CA'])).toBe('fr');
    expect(pickStartLocale(saved('en'), ['fr-CA'])).toBe('en');
  });

  it('falls back to the browser language', () => {
    expect(pickStartLocale(null, ['fr-CA', 'en'])).toBe('fr');
    expect(pickStartLocale(null, ['de-DE', 'fr'])).toBe('fr');
    expect(pickStartLocale(null, ['en-GB'])).toBe('en');
  });

  it('ends with English', () => {
    expect(pickStartLocale(null, ['de-DE'])).toBe('en');
    expect(pickStartLocale(null, [])).toBe('en');
  });

  it('ignores broken or unknown saved data', () => {
    expect(pickStartLocale('{not json', ['fr'])).toBe('fr');
    expect(pickStartLocale(saved('es'), ['fr'])).toBe('fr');
  });
});
