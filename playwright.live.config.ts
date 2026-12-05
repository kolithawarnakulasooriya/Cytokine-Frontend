import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: 'live-release.spec.ts',
  workers: 1,
  timeout: 120_000,
  use: {
    ...devices['Desktop Chrome'],
    baseURL: process.env.CYTOKINE_LIVE_ORIGIN,
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
});
