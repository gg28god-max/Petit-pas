import { readFileSync } from 'node:fs';
import path from 'node:path';

// Reads the tokens straight from globals.css, so this page always shows the real values.
function readTokens(): Array<[string, string]> {
  const css = readFileSync(path.join(process.cwd(), 'src/styles/globals.css'), 'utf8');
  return [...css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi)]
    .map((m): [string, string] => [m[1] ?? '', m[2] ?? ''])
    .filter(([name]) => name !== 'black');
}

export function ColourSwatches() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
      {readTokens().map(([name, hex]) => (
        <div key={name} className="overflow-hidden rounded-control border-2 border-ink bg-white">
          <div className="h-14 border-b-2 border-ink" style={{ background: hex }} />
          <div className="px-2 py-1.5 text-sm">
            <div className="font-bold">{name}</div>
            <div className="text-muted-foreground">{hex.toUpperCase()}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
