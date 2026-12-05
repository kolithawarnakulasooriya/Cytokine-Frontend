import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    include: ['tests/integration/static-host.test.ts'],
    environment: 'node',
    passWithNoTests: false,
  },
});
