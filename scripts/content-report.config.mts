import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Runs scripts/content-report.run.ts with the app's own "@/" paths. Not part of the test suite.
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
  test: { include: ['scripts/content-report.run.ts'], environment: 'node', root: fileURLToPath(new URL('..', import.meta.url)) },
});
