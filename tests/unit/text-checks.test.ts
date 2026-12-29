import { describe, expect, it } from 'vitest';
import { clearLanguageOf, looksLikeInsuranceNumber, looksPlayfulEmail } from '@/lib/text-checks';

describe('text checks (SDD 8.8)', () => {
  it('spots a Canadian SIN that passes Luhn, grouped or not', () => {
    expect(looksLikeInsuranceNumber('046 454 286')).toBe(true);
    expect(looksLikeInsuranceNumber('046454286')).toBe(true);
    expect(looksLikeInsuranceNumber('046 454 287')).toBe(false);
    expect(looksLikeInsuranceNumber('514-555-0123')).toBe(false);
  });
  it('spots an American Social Security number, and no phone number or ZIP code (R-105)', () => {
    for (const market of ['US', 'CA', 'FR'] as const) {
      expect(looksLikeInsuranceNumber('123-45-6789', market)).toBe(true);
      expect(looksLikeInsuranceNumber('My number is 123 45 6789.', market)).toBe(true);
      for (const fine of ['312-555-0123', '(312) 555-0123', '+1 312 555 0123', '3125550123', '60601-1234', 'Chicago, IL 60601', '000-12-3456', '666-12-3456', '912-34-5678', '123-00-4567', '123-45-0000'])
        expect(looksLikeInsuranceNumber(fine, market), `${fine} ${market}`).toBe(false);
    }
    expect(looksLikeInsuranceNumber('123456789', 'US')).toBe(true);
    expect(looksLikeInsuranceNumber('123456789', 'CA')).toBe(false);
  });
  it('spots a French social security number', () => {
    expect(looksLikeInsuranceNumber('1 85 05 78 006 084 36')).toBe(true);
    expect(looksLikeInsuranceNumber('06 12 34 56 78')).toBe(false);
  });
  it('finds playful emails by whole words only', () => {
    expect(looksPlayfulEmail('cute.kitty99@example.com')).toBe(true);
    expect(looksPlayfulEmail('PrincessAmina@example.com')).toBe(true);
    expect(looksPlayfulEmail('amina.diallo@hotmail.com')).toBe(false);
    expect(looksPlayfulEmail('photography.pro@example.com')).toBe(false);
  });
  it('marks a typed title only when the signal is clear', () => {
    expect(clearLanguageOf('Préposée aux bénéficiaires')).toBe('fr');
    expect(clearLanguageOf('Sales associate')).toBe('en');
    expect(clearLanguageOf('Barista')).toBe(null);
  });
});
