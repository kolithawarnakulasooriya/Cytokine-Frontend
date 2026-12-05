import { writable, get } from 'svelte/store';
export const theme = writable<'light' | 'dark'>('light');
export function initializeTheme() {
  let value: string | null = null;
  try {
    value = localStorage.getItem('cytokine.theme');
  } catch {
    /* Theme storage is optional. */
  }
  theme.set(
    value === 'dark' || (!value && matchMedia('(prefers-color-scheme: dark)').matches)
      ? 'dark'
      : 'light',
  );
  return theme.subscribe((value) => {
    document.documentElement.dataset.theme = value;
    try {
      localStorage.setItem('cytokine.theme', value);
    } catch {
      /* Continue without a persistent preference. */
    }
  });
}
export const toggleTheme = () => theme.set(get(theme) === 'light' ? 'dark' : 'light');
