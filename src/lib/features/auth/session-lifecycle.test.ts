// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { writable } from 'svelte/store';
vi.mock('./session-store', () => ({
  session: writable({ status: 'anonymous', data: null, pending: false }),
  restore: vi.fn(),
}));
import { safeReturnPath, watchSession } from './session-lifecycle';
import { session, restore } from './session-store';
it('allows only local known conversation destinations', () => {
  for (const path of [
    null,
    '//foreign.invalid',
    'https://foreign.invalid',
    '/auth',
    '/c/a/b',
    '/c/a%2fb',
    '/c/a\\b',
  ])
    expect(safeReturnPath(path)).toBe('/');
  expect(safeReturnPath('/c/opaque-id')).toBe('/c/opaque-id');
  expect(safeReturnPath('/')).toBe('/');
});
it('revalidates at server expiry and on focus without granting client-side renewal', async () => {
  vi.useFakeTimers();
  try {
    const stop = watchSession();
    window.dispatchEvent(new Event('focus'));
    expect(restore).not.toHaveBeenCalled();
    session.set({
      status: 'authenticated',
      pending: false,
      data: { idle_expires_at: new Date(Date.now() + 500).toISOString() },
    } as any);
    window.dispatchEvent(new Event('focus'));
    expect(restore).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(1000);
    expect(restore).toHaveBeenCalledTimes(2);
    stop();
  } finally {
    vi.useRealTimers();
  }
});
