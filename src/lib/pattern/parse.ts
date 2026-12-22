// Pattern grammar (SDD section 7.1):
//   pattern  := ( text | slot | optional )*
//   optional := '[' ( text | slot )* ']'      no nesting
//   slot     := '{' rowId ( '@' form )? ( '|' fallback )? '}'

export type Slot = { kind: 'slot'; row: string; form?: string; fallback?: string };
export type TextPart = { kind: 'text'; text: string };
export type Optional = { kind: 'optional'; parts: Array<TextPart | Slot> };
export type Part = TextPart | Slot | Optional;

export class PatternError extends Error {}

function readSlot(source: string, start: number): [Slot, number] {
  const end = source.indexOf('}', start);
  if (end === -1) throw new PatternError(`Unclosed { in "${source}"`);
  const inside = source.slice(start + 1, end);
  const m = inside.match(/^([A-Za-z0-9.]+)(?:@([A-Za-z]+))?(?:\|(.*))?$/);
  if (!m?.[1]) throw new PatternError(`Bad slot {${inside}} in "${source}"`);
  const slot: Slot = { kind: 'slot', row: m[1] };
  if (m[2]) slot.form = m[2];
  if (m[3] !== undefined) slot.fallback = m[3];
  return [slot, end + 1];
}

export function parsePattern(source: string): Part[] {
  const parts: Part[] = [];
  let optional: Optional | null = null;
  let text = '';
  const target = () => (optional ? optional.parts : parts);
  const flush = () => {
    if (text) target().push({ kind: 'text', text });
    text = '';
  };
  for (let i = 0; i < source.length; ) {
    const ch = source[i];
    if (ch === '{') {
      flush();
      const [slot, next] = readSlot(source, i);
      target().push(slot);
      i = next;
    } else if (ch === '[') {
      if (optional) throw new PatternError(`Nested [ in "${source}"`);
      flush();
      optional = { kind: 'optional', parts: [] };
      i++;
    } else if (ch === ']') {
      if (!optional) throw new PatternError(`Unopened ] in "${source}"`);
      flush();
      parts.push(optional);
      optional = null;
      i++;
    } else if (ch === '}') {
      throw new PatternError(`Unopened } in "${source}"`);
    } else {
      text += ch;
      i++;
    }
  }
  if (optional) throw new PatternError(`Unclosed [ in "${source}"`);
  flush();
  return parts;
}

/** Every slot in a pattern, inside optional parts or not. */
export function slotsOf(parts: Part[]): Array<{ slot: Slot; optional: boolean }> {
  return parts.flatMap((p): Array<{ slot: Slot; optional: boolean }> =>
    p.kind === 'slot'
      ? [{ slot: p, optional: false }]
      : p.kind === 'optional'
        ? p.parts.filter((q): q is Slot => q.kind === 'slot').map((slot) => ({ slot, optional: true }))
        : [],
  );
}
