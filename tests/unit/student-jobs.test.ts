import { expect, it } from 'vitest';
import { roleCatalog } from '@/content/roles';
import { introField } from '@/lib/cv/intro-fields';
import { blankExperience } from '@/lib/journey/actions';
import { nextRound } from '@/lib/journey/rounds';
import { decksOf, type WorldId } from '@/lib/journey/worlds';
import { closestJob, keepsTyped, namesAPlace, searchJobs } from '@/lib/roles/match';
import { defaultState } from '@/store/schema';

// Where common student jobs go (R-130).
const first = (text: string, limit = 1) => searchJobs(text, { kind: 'paid', limit }).map((j) => j.roleId);

it('finds the jobs students type, in both languages', () => {
  for (const [text, id] of [
    ['cinema', 'cinema-attendant'], ['movie theatre', 'cinema-attendant'], ['movie theater', 'cinema-attendant'], ['ticket seller', 'cinema-attendant'],
    ['amusement park', 'park-attendant'], ['parc d’attractions', 'park-attendant'], ['gas station', 'gas-attendant'], ['station-service', 'gas-attendant'],
    ['car wash', 'car-washer'], ['lave-auto', 'car-washer'], ['paper route', 'newspaper-carrier'], ['flyers', 'newspaper-carrier'], ['camelot', 'newspaper-carrier'],
    ['telemarketer', 'telemarketer'], ['brand ambassador', 'brand-ambassador'], ['swimming instructor', 'swim-instructor'], ['cours de natation', 'swim-instructor'],
    ['social worker', 'social-worker'], ['travail social', 'social-worker'], ['travailleuse sociale', 'social-worker'],
    ['early child care', 'childcare-worker'], ['childcare worker', 'childcare-worker'], ['aide-éducatrice', 'childcare-worker'], ['early childhood educator', 'daycare-educator'],
    ['store clerk', 'store-clerk'], ['store associate', 'store-clerk'], ['commis de magasin', 'store-clerk'],
    ['mcdonald', 'counter-clerk'], ['McDonald’s', 'counter-clerk'], ['restauration rapide', 'counter-clerk'], ['ice cream', 'counter-clerk'], ['pizza delivery', 'delivery-driver'],
    ['grocery store', 'grocery-clerk'], ['grocery bagger', 'grocery-clerk'], ['lawn mowing', 'landscaper'], ['ski instructor', 'coach'], ['call centre', 'csr'],
    ['babysitter', 'babysitter'], ['lifeguard', 'lifeguard'], ['day camp', 'camp'], ['tim hortons', 'barista'],
  ] as const)
    expect(first(text)[0], text).toBe(id);
});

it('a store name offers the jobs people do there, and is never the title', () => {
  for (const text of ['Dollarama', 'dollar store', 'Walmart', 'Costco', 'magasin à un dollar']) {
    expect(first(text, 4).sort(), text).toEqual(['cashier', 'sales', 'stock', 'store-clerk']);
    expect(closestJob(text), text).toBeUndefined();
    expect(namesAPlace(text), text).toBe(true);
    expect(keepsTyped(text, { roleId: 'cashier' }), text).toBe(false);
  }
});

it('a title is never taken for a place', () => {
  for (const text of ['Cashier', 'Head chef', 'Waiter', 'Pastry chef', 'Ceramic artist', 'Caissière', 'Serveur']) expect(namesAPlace(text), text).toBe(false);
});

it('shows no company name', () => {
  for (const r of roleCatalog) expect(JSON.stringify([r.en, r.fr, r.gloss]), r.id).not.toMatch(/\b(dollarama|walmart|mcdo\w*|costco|cineplex|esso|publisac)\b/i);
});

it('starts each type of work with its own tasks', () => {
  const start = (worlds: WorldId[], roleId?: string) => nextRound({ worlds, decks: decksOf(worlds), stuck: [], cards: [], rounds: 1, roleId });
  expect(start(['stores'])).toEqual(['R02', 'R05', 'R06', 'ST1', 'R10', 'R08']);
  expect(start(['food'])).toEqual(['R04', 'R07', 'R01', 'R09', 'R02', 'R08']);
  expect(start(['stores'])).not.toContain('R07');
  expect(start(['events'], 'cinema-attendant')).toContain('EV1');
  expect(start(['driving'], 'newspaper-carrier')[0]).toBe('DL1');
});

it('the intro follows when the old answer is changed', () => {
  const s = defaultState('en');
  s.experiences = [{ ...blankExperience('a'), kind: 'paid', worlds: ['food'], decks: ['shops'] }];
  s.profile.fields = ['shops'];
  expect(introField(s)).toBe('food');
});
