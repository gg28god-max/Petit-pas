import { describe, expect, it } from 'vitest';
import { pickMarketKey } from '@/i18n/use-market-t';

const has = (key: string) => key === 'folio.deck_intro_shops__FR';

describe('pickMarketKey (France wording)', () => {
  it('uses the __FR key in French outside Canada', () => {
    expect(pickMarketKey('folio.deck_intro_shops', 'fr', 'FR', has)).toBe('folio.deck_intro_shops__FR');
    expect(pickMarketKey('folio.deck_intro_shops', 'fr', 'OTHER', has)).toBe('folio.deck_intro_shops__FR');
  });

  it('keeps Québec wording in Canada, and English everywhere', () => {
    expect(pickMarketKey('folio.deck_intro_shops', 'fr', 'CA', has)).toBe('folio.deck_intro_shops');
    expect(pickMarketKey('folio.deck_intro_shops', 'en', 'FR', has)).toBe('folio.deck_intro_shops');
  });

  it('uses the __US key in both languages in the United States, and never the France one (R-105)', () => {
    const us = (key: string) => key === 'journey.example_city__US' || has(key);
    for (const lang of ['en', 'fr']) expect(pickMarketKey('journey.example_city', lang, 'US', us)).toBe('journey.example_city__US');
    expect(pickMarketKey('folio.deck_intro_shops', 'fr', 'US', us)).toBe('folio.deck_intro_shops');
  });

  it('falls back when no variant exists', () => {
    expect(pickMarketKey('folio.first_hello', 'fr', 'FR', has)).toBe('folio.first_hello');
  });
});
