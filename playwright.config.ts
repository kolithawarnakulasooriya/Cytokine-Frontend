import { defineConfig, devices } from '@playwright/test';
import { randomUUID } from 'node:crypto';
process.env.CYTOKINE_MOCK_USERNAME ??= 'playwright-researcher';
process.env.CYTOKINE_MOCK_PASSWORD ??= randomUUID();
process.env.CYTOKINE_MOCK_SECOND_USERNAME ??= 'playwright-reviewer';
process.env.CYTOKINE_MOCK_SECOND_PASSWORD ??= randomUUID();
export default defineConfig({
  testDir: 'tests/e2e',
  testIgnore: 'live-release.spec.ts',
  fullyParallel: false,
  workers: 1,
  timeout: 30_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev:mock',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      CYTOKINE_MOCK_USERNAME: process.env.CYTOKINE_MOCK_USERNAME,
      CYTOKINE_MOCK_PASSWORD: process.env.CYTOKINE_MOCK_PASSWORD,
      CYTOKINE_MOCK_SECOND_USERNAME: process.env.CYTOKINE_MOCK_SECOND_USERNAME,
      CYTOKINE_MOCK_SECOND_PASSWORD: process.env.CYTOKINE_MOCK_SECOND_PASSWORD,
    },
  },
});
