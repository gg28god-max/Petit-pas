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

  it('falls back when no variant exists', () => {
    expect(pickMarketKey('folio.first_hello', 'fr', 'FR', has)).toBe('folio.first_hello');
  });
});
