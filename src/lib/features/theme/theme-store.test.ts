// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { get } from 'svelte/store';
import { initializeTheme, toggleTheme, theme } from './theme-store';
it('persists only a theme preference and honors saved/system choice', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  localStorage.clear();
  const stop = initializeTheme();
  expect(get(theme)).toBe('light');
  toggleTheme();
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(localStorage.getItem('cytokine.theme')).toBe('dark');
  stop();
  const again = initializeTheme();
  expect(get(theme)).toBe('dark');
  again();
  localStorage.clear();
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const system = initializeTheme();
  expect(get(theme)).toBe('dark');
  system();
});
