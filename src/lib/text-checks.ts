import { checkWords } from '@/content/generated/lists';
import type { Lang } from '@/content/types';

// Gentle checks on typed text (SDD section 8.8). Hints only: they never block anyone.

function luhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

/** Canada: 9 digits (grouped by 3 or not) passing Luhn. France: 15 digits starting with 1 or 2 (R-59). */
export function looksLikeInsuranceNumber(text: string): boolean {
  for (const m of text.matchAll(/\b\d{3}[ -]?\d{3}[ -]?\d{3}\b/g)) {
    const digits = m[0].replace(/\D/g, '');
    if (digits.length === 9 && luhn(digits)) return true;
  }
  for (const m of text.matchAll(/\b[12](?:[ .]?\d){14}\b/g)) {
    if (m[0].replace(/\D/g, '').length === 15) return true;
  }
  return false;
}

const words = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('fr')
    .split(/[^a-z]+/)
    .filter(Boolean);

const playful = new Set(checkWords.playful_email.map((w) => words(w)[0]));

/** The part before "@" has a playful word, as a whole word ("hotmail" or "photo" never match). */
export function looksPlayfulEmail(email: string): boolean {
  const local = email.split('@')[0] ?? '';
  // Words are split on dots, dashes, underscores and digits; also try camel case.
  const parts = words(local.replace(/([a-z])([A-Z])/g, '$1 $2'));
  return parts.some((p) => playful.has(p));
}

const en = new Set(checkWords.title_en);
const fr = new Set(checkWords.title_fr);
const raw = (text: string) => text.toLocaleLowerCase('fr').split(/[^a-zà-ÿœ]+/).filter(Boolean);

/**
 * Which language a typed job title is clearly in, if any (R-39): at least 2 hits for one language and
 * none for the other. French accents count as a French hit. When unsure, null.
 */
export function clearLanguageOf(title: string): Lang | null {
  const ws = raw(title);
  const enHits = ws.filter((w) => en.has(w)).length;
  const frHits = ws.filter((w) => fr.has(w)).length + (/[éèêàçùûôîœ]/i.test(title) ? 1 : 0);
  if (enHits >= 2 && frHits === 0) return 'en';
  if (frHits >= 2 && enHits === 0) return 'fr';
  return null;
}
