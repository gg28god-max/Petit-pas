import { describe, expect, it } from 'vitest';
import { FOLIO_MOODS, FOLIO_POSES, resolveFolioPose } from '@/components/folio/folio';

describe('redesigned Folio mascot poses', () => {
  it('supports all 6 canonical poses directly', () => {
    expect(FOLIO_POSES).toHaveLength(6);
    for (const pose of FOLIO_POSES) {
      expect(resolveFolioPose(pose)).toBe(pose);
    }
  });

  it('maps every legacy mood cleanly and maps completion (bird) to victory-jump', () => {
    expect(FOLIO_MOODS).toEqual(['hello', 'thinking', 'happy', 'proud', 'cosy']);
    expect(resolveFolioPose('thinking')).toBe('proud-smile');
    expect(resolveFolioPose('hello')).toBe('cheerful-wave');
    expect(resolveFolioPose('cosy')).toBe('blissful');
    expect(resolveFolioPose('happy')).toBe('thrilled');
    expect(resolveFolioPose('proud')).toBe('victory-jump');
    expect(resolveFolioPose('hello', true)).toBe('victory-jump');
  });
});
