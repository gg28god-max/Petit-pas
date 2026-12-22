import { describe, expect, it } from 'vitest';
import { copyFileName, copyText, readCopy } from '@/lib/storage/copy';
import { defaultState } from '@/store/schema';

describe('save and open a copy (SDD 8.6)', () => {
  it('round-trips the state', () => {
    const s = defaultState('fr');
    s.contact.name = 'Amina Diallo';
    expect(readCopy(copyText(s))).toEqual(s);
  });
  it('refuses files that are not a Petit Pas copy', () => {
    expect(readCopy('{"hello":1}')).toBeNull();
    expect(readCopy('not json')).toBeNull();
    expect(readCopy(JSON.stringify({ app: 'petit-pas', schemaVersion: 1, state: { nope: true } }))).toBeNull();
  });
  it('names the file with the date', () => {
    expect(copyFileName(new Date('2026-12-21T10:00:00Z'))).toBe('petit-pas-copy-2026-12-21.json');
  });
});
