import { defineConfig, devices } from '@playwright/test';

// E2E_PORT avoids clashes with another local server (locally an existing server is reused).
const PORT = Number(process.env.E2E_PORT ?? 4173);

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/`,
    trace: 'retain-on-failure',
  },
  // Keep the existing Chromium baseline in CI. Opt in to a second pair of
  // engines when exercising keyboard, touch and persistence across browsers.
  projects:
    process.env.E2E_CROSS_BROWSER === '1'
      ? [
          { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
          { name: 'webkit-mobile', use: { ...devices['iPhone 13'] } },
        ]
      : [
          { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
          { name: 'mobile', use: { ...devices['Pixel 7'] } },
        ],
  webServer: {
    // CI builds in an earlier step; locally the build runs here so tests never hit a stale dist/.
    command: process.env.CI
      ? `npx vite preview --port ${PORT} --strictPort`
      : `npm run build && npx vite preview --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
