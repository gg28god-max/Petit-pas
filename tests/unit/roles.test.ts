import { describe, expect, it } from 'vitest';
import { skills } from '@/content/generated/skills';
import { roleById, roleCatalog } from '@/content/roles';
import { toCvView } from '@/lib/cv/view';
import { blankExperience } from '@/lib/journey/actions';
import { timeline } from '@/lib/journey/engine';
import { findExactRole, searchRoles, starterRolesFor, suggestRolesFromCards } from '@/lib/roles/match';
import { defaultState } from '@/store/schema';

describe('bilingual role catalog', () => {
  const validSkills = new Set(skills.map((s) => s.id));

  it('has unique IDs, valid skills, and distinct Québec vs France variants', () => {
    const ids = new Set<string>();
    for (const r of roleCatalog) {
      expect(ids.has(r.id), `duplicate role ${r.id}`).toBe(false);
      ids.add(r.id);
      expect(r.en.trim(), r.id).not.toBe('');
      expect(r.gloss.en.trim(), `${r.id} gloss.en`).not.toBe('');
      for (const f of [r.fr.f, r.fr.m, r.gloss.fr]) {
        if (typeof f === 'string') expect(f.trim(), r.id).not.toBe('');
        else expect(f.CA, `${r.id} CA vs FR`).not.toBe(f.FR);
      }
      for (const s of r.skills) expect(validSkills.has(s), `${r.id} unknown skill ${s}`).toBe(true);
    }
    expect(roleCatalog.length).toBeGreaterThanOrEqual(80);
  });

  it('resolves expanded catalog roles in both languages and markets on the CV', () => {
    const s = defaultState();
    const exp = blankExperience('w1');
    exp.kind = 'paid';
    exp.roleId = 'warehouse-clerk';
    exp.titleForm = 'm';
    exp.cards = [{ cardId: 'U01', sort: 'did', picks: {}, order: 0, hidden: false }];
    s.experiences = [exp];

    expect(toCvView(s, 'en', 'CA').sections.find((x) => x.id === 'work')?.entries[0]?.title).toBe('Warehouse clerk');
    expect(toCvView(s, 'fr', 'CA').sections.find((x) => x.id === 'work')?.entries[0]?.title).toBe('Commis d’entrepôt');
    expect(toCvView(s, 'fr', 'FR').sections.find((x) => x.id === 'work')?.entries[0]?.title).toBe('Agent logistique');

    exp.titleForm = 'f';
    expect(toCvView(s, 'fr', 'FR').sections.find((x) => x.id === 'work')?.entries[0]?.title).toBe('Agente logistique');
    expect(roleById('warehouse-clerk')?.en).toBe('Warehouse clerk');
  });
});

describe('synonym & bilingual role search', () => {
  it('matches everyday English words and colloquial phrasing', () => {
    expect(searchRoles('drove a van').map((m) => m.role.id)).toContain('delivery-driver');
    expect(searchRoles('washed dishes')[0]?.role.id).toBe('dishwasher');
    expect(searchRoles('cash girl').map((m) => m.role.id)).toContain('cashier');
    expect(searchRoles('helped at family shop').map((m) => m.role.id)).toContain('family-helper');
  });

  it('matches across English and French, ignoring accents and minor typos', () => {
    expect(searchRoles("commis d'entrepot")[0]?.role.id).toBe('warehouse-clerk');
    expect(searchRoles('prepose aux beneficiaires')[0]?.role.id).toBe('psw');
    expect(searchRoles('reseptionist')[0]?.role.id).toBe('receptionist');
    expect(searchRoles('barissta')[0]?.role.id).toBe('barista');
  });

  it('finds the sales representative by its many names, and keeps shop sales apart', () => {
    for (const text of ['sales rep', 'sales representative', 'account executive', 'inside sales', 'BDR', 'représentant aux ventes', 'commercial', 'business development'])
      expect(searchRoles(text)[0]?.role.id, text).toBe('sales-rep');
    for (const text of ['sales associate', 'store clerk', 'vendeur']) expect(searchRoles(text)[0]?.role.id, text).toBe('sales');
  });

  it('finds urban planning and environment roles by a field of study, in both languages', () => {
    for (const [text, id] of [
      ['urban planner', 'urban-planning-assistant'], ['urbanisme', 'urban-planning-assistant'], ['urbanization', 'urban-planning-assistant'], ['zoning', 'urban-planning-assistant'],
      ['GIS', 'gis-technician'], ['cartographie', 'gis-technician'], ['patrouille verte', 'environmental-educator'], ['éco-quartier', 'environmental-educator'],
      ['sustainability', 'sustainability-assistant'], ['développement durable', 'sustainability-assistant'], ['consultation publique', 'community-engagement'],
      ['research assistant', 'environmental-research'], ['mobilité durable', 'transportation-assistant'],
    ] as const)
      expect(searchRoles(text)[0]?.role.id, text).toBe(id);
    for (const text of ['human environment', 'environment', 'urban studies', 'environnement'])
      expect(searchRoles(text).filter((m) => /^(urban|gis|env|sust|comm.*eng|transp)/.test(m.role.id)).length, text).toBeGreaterThanOrEqual(3);
    // Reserved titles in Québec: they can be searched for, never put on a CV by us.
    for (const role of roleCatalog)
      for (const title of [role.en, JSON.stringify(role.fr)]) expect(title).not.toMatch(/urbaniste|(town|city|urban) planner/i);
    // A project coordinator is still found first by the general words.
    expect(searchRoles('project manager')[0]?.role.id).toBe('project-coordinator');
  });

  it('caps results to keep cognitive load low and detects exact canonical titles', () => {
    expect(searchRoles('clerk').length).toBeLessThanOrEqual(5);
    expect(searchRoles('a')).toEqual([]);
    expect(findExactRole('barista')?.id).toBe('barista');
    expect(findExactRole("Commis d'entrepot")?.id).toBe('warehouse-clerk');
    expect(findExactRole('Ceramic artist')).toBeUndefined();
  });
});

describe('starters and tasks-first reverse lookup', () => {
  it('provides kind-aware starter roles when "I\'m not sure" (universal) was picked', () => {
    const paid = starterRolesFor(['universal'], 'paid');
    const volunteer = starterRolesFor(['universal'], 'volunteer');
    const other = starterRolesFor([], 'other');
    expect(paid.length).toBeGreaterThanOrEqual(5);
    expect(volunteer.some((r) => r.id === 'volunteer')).toBe(true);
    expect(other.some((r) => r.id === 'caregiver')).toBe(true);
  });

  it('suggests relevant roles from sorted task cards without AI', () => {
    const exp = blankExperience('e1');
    exp.kind = 'paid';
    exp.decks = ['shops'];
    exp.cards = [
      { cardId: 'R01', sort: 'lots', picks: {}, order: 0, hidden: false },
      { cardId: 'R02', sort: 'lots', picks: {}, order: 1, hidden: false },
      { cardId: 'R03', sort: 'did', picks: {}, order: 2, hidden: false },
    ];
    const suggested = suggestRolesFromCards(exp, 5).map((r) => r.id);
    expect(suggested).toHaveLength(5);
    expect(suggested.some((id) => ['cashier', 'barista', 'sales', 'server'].includes(id))).toBe(true);
  });

  it('shows S2.5b only when the user chose to name their role after sorting tasks', () => {
    const s = defaultState();
    const exp = blankExperience('e1');
    exp.nameLater = false;
    s.experiences = [exp];
    expect(timeline(s).some((e) => e.def.id === 'S2.5b')).toBe(false);

    exp.nameLater = true;
    const keys = timeline(s).map((e) => e.def.id);
    expect(keys).toContain('S2.5b');
    expect(keys.indexOf('S2.5b')).toBe(keys.indexOf('S2.5') + 1);
  });
});
