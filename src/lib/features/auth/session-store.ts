import { writable, get } from 'svelte/store';
import * as api from '../../api/auth';
import { accountEpoch, configureSession, invalidateSession } from '../../api/client';
import { ApiError, errorMessage } from '../../api/errors';
import type { SessionView } from '../../api/types';
type Identity = {
  status: 'unknown' | 'loading' | 'authenticated' | 'anonymous' | 'error';
  data: SessionView | null;
  pending: boolean;
  error: string;
};
export const session = writable<Identity>({
  status: 'unknown',
  data: null,
  pending: false,
  error: '',
});
const cleanup = new Set<() => void>();
export function registerPrivateCleanup(fn: () => void) {
  cleanup.add(fn);
  return () => cleanup.delete(fn);
}
export function clearIdentity(reason = '') {
  invalidateSession();
  for (const fn of cleanup) fn();
  session.set({ status: 'anonymous', data: null, pending: false, error: reason });
}
configureSession('', () => clearIdentity('Your session ended. Sign in to continue.'));
function accept(data: SessionView) {
  configureSession(data.csrf_token);
  session.set({ status: 'authenticated', data, pending: false, error: '' });
}
export async function restore() {
  if (get(session).pending) return;
  const generation = accountEpoch();
  const before = get(session);
  session.update((value) => ({
    ...value,
    status: before.data ? 'authenticated' : 'loading',
    pending: true,
    error: '',
  }));
  try {
    const data = await api.restoreSession();
    if (generation === accountEpoch()) accept(data);
  } catch (error) {
    if (generation !== accountEpoch()) return;
    if (error instanceof ApiError && error.status === 401) clearIdentity();
    else
      session.set({
        ...before,
        status: before.data ? 'authenticated' : 'error',
        pending: false,
        error: errorMessage(error),
      });
  }
}
export async function signIn(username: string, password: string) {
  if (get(session).pending) return false;
  const generation = accountEpoch();
  session.update((value) => ({ ...value, pending: true, error: '' }));
  try {
    const data = await api.login(username, password);
    if (generation !== accountEpoch()) return false;
    invalidateSession();
    for (const fn of cleanup) fn();
    accept(data);
    return true;
  } catch (error) {
    if (generation === accountEpoch())
      session.set({ status: 'anonymous', data: null, pending: false, error: errorMessage(error) });
    return false;
  }
}
export async function signOut() {
  if (get(session).pending) return;
  const generation = accountEpoch();
  session.update((value) => ({ ...value, pending: true, error: '' }));
  try {
    await api.logout();
    if (generation === accountEpoch()) clearIdentity();
  } catch (error) {
    if (generation !== accountEpoch()) return;
    if (error instanceof ApiError && error.status === 401) clearIdentity();
    else
      session.update((value) => ({
        ...value,
        pending: false,
        error: 'Sign out could not be confirmed. Please retry.',
      }));
  }
}
