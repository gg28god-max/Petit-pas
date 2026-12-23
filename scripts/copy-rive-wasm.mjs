// Copies Rive's WebAssembly runtime into public/rive/rive.wasm so Petit Pas never loads
// third-party CDN assets (enforcing R-62 and strict connect-src 'self' CSP).
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';

const SRC = 'node_modules/@rive-app/canvas/rive.wasm';
const DEST_DIR = 'public/rive';
const DEST = `${DEST_DIR}/rive.wasm`;

if (!existsSync(SRC)) {
  console.warn(`copy-rive-wasm: ${SRC} not found, skipping`);
  process.exit(0);
}

mkdirSync(DEST_DIR, { recursive: true });
copyFileSync(SRC, DEST);
console.log(`copy-rive-wasm: copied ${DEST}`);
