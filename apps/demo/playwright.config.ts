import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 1000 },
        // Locally use the installed Chrome; CI installs Playwright's Chromium.
        ...(isCI ? {} : { channel: 'chrome' }),
      },
    },
  ],
  webServer: {
    // The demo resolves the package from its built dist, so build the library first.
    command:
      'pnpm --filter @usmansaleem10/react-layout-designer build && pnpm build && pnpm preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !isCI,
    timeout: 180_000,
  },
});
