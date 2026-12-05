import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { svelteTesting } from '@testing-library/svelte/vite';

export default defineConfig({
  plugins: [svelte({ configFile: false }), svelteTesting()],
  test: {
    include: [
      'src/**/*.test.ts',
      'scripts/**/*.test.ts',
      'mocks/**/*.test.ts',
      'tests/contract/**/*.test.ts',
      'tests/integration/**/*.test.ts',
    ],
    exclude: ['tests/integration/live-*.test.ts', 'tests/integration/static-host.test.ts'],
    environment: 'node',
    setupFiles: ['tests/contract/setup.ts'],
    passWithNoTests: false,
    coverage: {
      provider: 'v8',
      include: [
        'src/lib/api/*.ts',
        'src/lib/features/**/*store.ts',
        'src/lib/features/chat/*controller.ts',
        'src/lib/features/chat/turn-state.ts',
      ],
      exclude: ['**/*.test.ts', '**/types.ts', '**/scroll-controller.ts'],
      reporter: ['text', 'json-summary', 'html'],
      thresholds: { statements: 80, branches: 80, perFile: true },
    },
  },
});
