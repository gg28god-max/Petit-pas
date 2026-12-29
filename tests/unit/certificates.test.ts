import { describe, expect, it } from 'vitest';
import { certificates } from '@/content/generated/lists';
import { certificateChoices } from '@/lib/certificates';
import { blankExperience } from '@/lib/journey/actions';
import type { Market } from '@/store/schema';

const job = (roleId?: string) => ({ ...blankExperience(roleId ?? 'x'), roleId });
const ids = (list: { id: string }[]) => list.map((c) => c.id);
const offer = (roles: (string | undefined)[], market: Market = 'CA', chosen: string[] = []) =>
  certificateChoices({ experiences: roles.map(job), certificates: chosen.map((certId) => ({ certId })) }, market);

describe('certificates for the job (R-103)', () => {
  it('go with the role', () => {
    expect(ids(offer(['ux-designer']).first)).toEqual(['in.google-ux', 'in.nng', 'in.cpacc']);
    expect(ids(offer(['barista']).first)).toContain('ca.food');
    expect(ids(offer(['forklift'], 'FR').first)).toContain('fr.caces');
    expect(ids(offer(['security-guard'], 'OTHER').first)).toContain('ot.security');
    expect(ids(offer(['construction'], 'US').first)).toContain('us.osha10');
  });

  it('are the ones for everyone when the role is not known, or has too few', () => {
    const none = offer([undefined]).first;
    expect(none.length).toBeGreaterThan(3);
    expect(none.every((c) => c.basic)).toBe(true);
    expect(ids(offer(['cashier']).first)).toContain('ca.firstaid');
  });

  it('take each job in turn, at most 8', () => {
    const { first } = offer(['support', 'cook', 'construction']);
    expect(first).toHaveLength(8);
    for (const role of ['support', 'cook', 'construction']) expect(first.filter((c) => c.roles.includes(role)).length).toBeGreaterThan(1);
  });

  it('never lose a chosen one, and "Show me more" has all the others of the country', () => {
    for (const market of ['CA', 'US', 'FR', 'OTHER'] as const) {
      const { first, more } = offer(['ux-designer'], market, ['in.pet']);
      expect(ids(first)).toContain('in.pet');
      const here = certificates.filter((c) => c.market === market || c.market === 'ALL');
      expect(ids([...first, ...more]).sort()).toEqual(ids(here).sort());
    }
  });

  it('keep the IDs saved in older CVs', () => {
    const old = 'ca.firstaid ca.food ca.licence ca.whmis ca.smartserve ca.lifeguard ca.babysitter fr.psc1 fr.sst fr.haccp fr.permisb fr.bafa fr.caces fr.bnssa ot.firstaid ot.licence ot.food ot.language';
    for (const id of old.split(' ')) expect(ids(certificates)).toContain(id);
  });
});
