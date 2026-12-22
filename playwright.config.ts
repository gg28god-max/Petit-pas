import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
// Set E2E_BASE_URL to run the same tests against a deployed site (for example the live Vercel address).
const LIVE = process.env.E2E_BASE_URL;

// Runs against the production build (npm run build first). Locally it uses the installed Chrome,
// so no browser download is needed; CI installs Playwright's own Chromium.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: LIVE ?? `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], channel: process.env.CI ? undefined : 'chrome' },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], channel: process.env.CI ? undefined : 'chrome' },
    },
  ],
  webServer: LIVE
    ? undefined
    : {
        command: `npx next start -p ${PORT}`,
        url: `http://localhost:${PORT}/en`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
