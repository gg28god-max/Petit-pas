import { describe, expect, it } from 'vitest';
import { cards, rows as deckRows } from '@/content/generated/decks';
import { formatRange } from '@/lib/dates';
import { cardLine, cardLineParts } from '@/lib/cv/line';
import { fillPattern } from '@/lib/pattern/fill';
import { joinList } from '@/lib/pattern/join-list';
import { PatternError, parsePattern } from '@/lib/pattern/parse';
import { NBSP, NNBSP, frTypography } from '@/lib/typography';

const card = (id: string) => {
  const c = cards.find((x) => x.id === id);
  if (!c) throw new Error(id);
  return c;
};

describe('joinList (SDD 7.3)', () => {
  it('joins with no comma before and / et', () => {
    expect(joinList([], 'en')).toBe('');
    expect(joinList(['A'], 'en')).toBe('A');
    expect(joinList(['A', 'B'], 'en')).toBe('A and B');
    expect(joinList(['A', 'B', 'C'], 'en')).toBe('A, B and C');
    expect(joinList(['A', 'B', 'C'], 'fr')).toBe('A, B et C');
  });
});

describe('parsePattern (SDD 7.1)', () => {
  it('reads text, slots, forms, fallbacks and optional parts', () => {
    expect(parsePattern('a {row@form|fb}[ b {x}]')).toEqual([
      { kind: 'text', text: 'a ' },
      { kind: 'slot', row: 'row', form: 'form', fallback: 'fb' },
      { kind: 'optional', parts: [{ kind: 'text', text: ' b ' }, { kind: 'slot', row: 'x' }] },
    ]);
  });
  it('refuses broken patterns', () => {
    for (const bad of ['[a [b]]', 'a ]', '{x', 'x}', '[a']) expect(() => parsePattern(bad)).toThrow(PatternError);
  });
});

describe('fillPattern (SDD 7.2)', () => {
  const rows = {
    r: { id: 'r', question: { en: 'Q', fr: 'Q' }, chips: [{ id: 'a', en: 'apples', fr: 'pommes', skills: [] }] },
  };
  it('uses the fallback, removes an empty optional part, and tidies', () => {
    const o = { lang: 'en' as const, market: 'CA' as const, rows, picks: {} };
    expect(fillPattern('Sold {r|fruit}[ like {r}] , today.', o)).toBe('Sold fruit, today');
    expect(fillPattern('Sold {r|fruit}[ like {r}]', { ...o, picks: { r: ['a'] } })).toBe('Sold apples like apples');
  });
});

describe('card lines', () => {
  it('builds the SDD example for U01 in French', () => {
    const line = cardLine(card('U01'), { lang: 'fr', market: 'CA', picks: { who: ['customers'], often: ['several'] } });
    expect(line).toBe('Désamorçage de situations tendues avec la clientèle, plusieurs fois par semaine');
  });
  it('uses the present form for a current job', () => {
    const o = { lang: 'en' as const, market: 'CA' as const, picks: { 'U13.next': ['trained'] } };
    expect(cardLine(card('U13'), o)).toBe('Learned new systems and procedures quickly, then trained others on them');
    expect(cardLine(card('U13'), { ...o, present: true })).toBe('Learn new systems and procedures quickly, then train others on them');
  });
  it('picks the France wording', () => {
    expect(cardLine(card('U16'), { lang: 'fr', market: 'FR', picks: {} })).toBe('Personne de référence pour les questions de l’équipe');
    expect(cardLine(card('U16'), { lang: 'fr', market: 'OTHER', picks: {} })).toBe('Personne de référence pour les questions de l’équipe');
    expect(cardLine(card('U16'), { lang: 'fr', market: 'CA', picks: {} })).toBe('Personne-ressource pour les questions de l’équipe');
  });
  it('cardLineParts matches cardLine text across every card and locates active slots + hover previews', () => {
    for (const c of cards) {
      for (const lang of ['en', 'fr'] as const) {
        const picks: Record<string, string[]> = {};
        const firstRowId = c.rows[0];
        if (firstRowId) {
          const firstChip = deckRows[firstRowId]?.chips[0];
          if (firstChip) picks[firstRowId] = [firstChip.id];
        }
        const plain = cardLine(c, { lang, market: 'CA', picks });
        const parts = cardLineParts(c, { lang, market: 'CA', picks });
        const joined = parts.map((p) => (p.kind === 'slot' ? (p.text ?? '') : p.text)).join('');
        expect(joined).toBe(plain);
      }
    }
    // Hovering a chip previews it right inside the active slot in exact grammatical position
    const preview = cardLineParts(card('U01'), {
      lang: 'en',
      market: 'CA',
      picks: {},
      activeRowId: 'who',
      previewChipId: 'customers',
    });
    expect(preview.some((p) => p.kind === 'slot' && p.preview && p.text?.includes('customers'))).toBe(true);
  });
});

describe('frTypography (SDD 11.3)', () => {
  it('follows Canada', () => {
    expect(frTypography('Atouts : a ; b ? « c » 1 000', 'CA')).toBe(`Atouts${NBSP}: a; b? «${NBSP}c${NBSP}» 1${NBSP}000`);
  });
  it('follows France', () => {
    expect(frTypography('Atouts : a ; b ? « c » 1 000', 'FR')).toBe(
      `Atouts${NBSP}: a${NNBSP}; b${NNBSP}? «${NNBSP}c${NNBSP}» 1${NNBSP}000`,
    );
  });
  it('does not touch numbers that are not thousands', () => {
    expect(frTypography('de 10 à 20 personnes', 'CA')).toBe('de 10 à 20 personnes');
  });
});

describe('formatRange (R-55, SDD 11.2)', () => {
  const jan24 = { year: 2024, month: 1 };
  const dec25 = { year: 2025, month: 12 };
  it('matches the SDD table', () => {
    expect(formatRange(jan24, dec25, false, 'en', 'CA')).toBe('January 2024 – December 2025');
    expect(formatRange(jan24, dec25, false, 'fr', 'CA')).toBe('Janvier 2024 à décembre 2025');
    expect(formatRange(jan24, dec25, false, 'fr', 'FR')).toBe('Janvier 2024 – Décembre 2025');
    expect(formatRange(jan24, undefined, true, 'en', 'CA')).toBe('January 2024 – Present');
    expect(formatRange(jan24, undefined, true, 'fr', 'CA')).toBe('Depuis janvier 2024');
    expect(formatRange(jan24, undefined, true, 'fr', 'FR')).toBe('Depuis janvier 2024');
    expect(formatRange({ year: 2023 }, { year: 2024 }, false, 'en', 'CA')).toBe('2023 – 2024');
    expect(formatRange({ year: 2023 }, { year: 2024 }, false, 'fr', 'CA')).toBe('2023 à 2024');
    expect(formatRange({ year: 2023 }, { year: 2024 }, false, 'fr', 'OTHER')).toBe('2023 – 2024');
  });
  it('copes with missing dates', () => {
    expect(formatRange(undefined, undefined, false, 'en', 'CA')).toBe('');
    expect(formatRange(jan24, undefined, false, 'fr', 'CA')).toBe('Janvier 2024');
  });
});
