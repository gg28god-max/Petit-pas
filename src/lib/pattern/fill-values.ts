import { tidy } from './fill';
import { parsePattern } from './parse';

/**
 * Fills a pattern from named values, for patterns that are not card lines (the intro, bible section 14).
 * Same grammar: {name|fallback} and [optional part], removed whole when a value inside is empty.
 */
export function fillValues(pattern: string, values: Record<string, string | undefined>, keepStop = true): string {
  let out = '';
  for (const part of parsePattern(pattern)) {
    if (part.kind === 'text') out += part.text;
    else if (part.kind === 'slot') out += values[part.row] || part.fallback || '';
    else {
      let piece = '';
      let empty = false;
      for (const q of part.parts) {
        if (q.kind === 'text') piece += q.text;
        else {
          const v = values[q.row] || q.fallback || '';
          if (!v) empty = true;
          piece += v;
        }
      }
      if (!empty) out += piece;
    }
  }
  const clean = tidy(out.trim().replace(/\s+\.$/, '.'));
  return keepStop && /\.$/.test(out.trim()) ? `${clean}.` : clean;
}

/** « à Le Havre » → « au Havre », « à Les Ulis » → « aux Ulis » (SDD section 7.5). Only the part before a comma. */
export function frCityAfterA(city: string): string {
  const name = city.split(',')[0]?.trim() ?? '';
  if (/^Le\s/i.test(name)) return `au ${name.replace(/^Le\s+/i, '')}`;
  if (/^Les\s/i.test(name)) return `aux ${name.replace(/^Les\s+/i, '')}`;
  return `à ${name}`;
}
