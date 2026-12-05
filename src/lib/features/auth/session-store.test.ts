import { beforeEach, expect, it, vi } from 'vitest';
import { get } from 'svelte/store';
vi.mock('../../api/auth', () => ({ login: vi.fn(), restoreSession: vi.fn(), logout: vi.fn() }));
import * as api from '../../api/auth';
import {
  session,
  signIn,
  signOut,
  restore,
  clearIdentity,
  registerPrivateCleanup,
} from './session-store';
import { ApiError } from '../../api/errors';
const data = {
  user: { id: 'u', username: 'analyst', display_name: 'Analyst' },
  csrf_token: 'csrf',
  idle_expires_at: '2026-12-05T13:00:00Z',
  absolute_expires_at: '2026-12-05T20:00:00Z',
};
beforeEach(() => {
  clearIdentity();
  vi.clearAllMocks();
});
it('restores identity, clears private caches, and leaves network failure unknown', async () => {
  vi.mocked(api.restoreSession).mockResolvedValue(data);
  await restore();
  expect(get(session).status).toBe('authenticated');
  const clean = vi.fn();
  const unregister = registerPrivateCleanup(clean);
  clearIdentity();
  expect(clean).toHaveBeenCalledOnce();
  unregister();
  vi.mocked(api.restoreSession).mockRejectedValue(new TypeError('offline'));
  await restore();
  expect(get(session).status).toBe('error');
});
it('locks login and keeps identity when logout cannot be confirmed', async () => {
  vi.mocked(api.login).mockResolvedValue(data);
  await signIn('analyst', ' untouched ');
  expect(api.login).toHaveBeenCalledWith('analyst', ' untouched ');
  vi.mocked(api.logout).mockRejectedValue(new TypeError('offline'));
  await signOut();
  expect(get(session).status).toBe('authenticated');
  expect(get(session).error).toContain('confirmed');
  vi.mocked(api.logout).mockResolvedValue();
  await signOut();
  expect(get(session).status).toBe('anonymous');
});
it('treats only restoration 401 as anonymous', async () => {
  vi.mocked(api.restoreSession).mockRejectedValue(new ApiError(401, 'AUTH_REQUIRED', 'Sign in'));
  await restore();
  expect(get(session).status).toBe('anonymous');
});
it('locks concurrent credentials, preserves generic rejection and ignores stale restoration', async () => {
  let release: (data: any) => void = () => {};
  vi.mocked(api.login).mockReturnValueOnce(new Promise((resolve) => (release = resolve)));
  const pending = signIn('name', 'password');
  expect(await signIn('second', 'password')).toBe(false);
  release(data);
  expect(await pending).toBe(true);
  vi.mocked(api.login).mockRejectedValueOnce(
    new ApiError(401, 'INVALID_CREDENTIALS', 'Username or password is incorrect.'),
  );
  expect(await signIn('name', 'wrong')).toBe(false);
  expect(get(session).error).toContain('incorrect');
  vi.mocked(api.restoreSession).mockReturnValueOnce(new Promise((resolve) => (release = resolve)));
  const restoration = restore();
  clearIdentity();
  release(data);
  await restoration;
  expect(get(session).status).toBe('anonymous');
});
it('keeps a known identity after a restoration network error and clears revoked logout', async () => {
  vi.mocked(api.login).mockResolvedValue(data);
  await signIn('name', 'password');
  vi.mocked(api.restoreSession).mockRejectedValue(new TypeError('offline'));
  await restore();
  expect(get(session).status).toBe('authenticated');
  vi.mocked(api.logout).mockRejectedValue(new ApiError(401, 'AUTH_REQUIRED', 'Sign in'));
  await signOut();
  expect(get(session).status).toBe('anonymous');
});
it('ignores late authentication failures and locks restoration/logout requests', async () => {
  let reject: (error: unknown) => void = () => {};
  vi.mocked(api.restoreSession).mockReturnValueOnce(
    new Promise((_resolve, fail) => (reject = fail)),
  );
  const restoring = restore();
  await restore();
  await signOut();
  expect(api.restoreSession).toHaveBeenCalledOnce();
  expect(api.logout).not.toHaveBeenCalled();
  clearIdentity();
  reject(new Error('late'));
  await restoring;
  vi.mocked(api.login).mockReturnValueOnce(new Promise((_resolve, fail) => (reject = fail)));
  const signingIn = signIn('name', 'password');
  clearIdentity();
  reject(new Error('late'));
  expect(await signingIn).toBe(false);
  expect(get(session).error).toBe('');
});
it('ignores a logout reply after the account epoch changed', async () => {
  vi.mocked(api.login).mockResolvedValue(data);
  await signIn('name', 'password');
  let release: () => void = () => {};
  vi.mocked(api.logout).mockReturnValueOnce(new Promise((resolve) => (release = resolve)));
  const pending = signOut();
  clearIdentity();
  release();
  await pending;
  expect(get(session).status).toBe('anonymous');
});
