import { request, configureSession } from './client';
import { validateCsrfResponse, validateSessionView } from './generated/validators.js';
import type { SessionView } from './types';
export async function csrfToken() {
  const data = await request<{ csrf_token: string }>('/auth/csrf', validateCsrfResponse, {
    allowAnonymous: true,
  });
  configureSession(data.csrf_token);
  return data.csrf_token;
}
export async function login(username: string, password: string) {
  await csrfToken();
  return request<SessionView>('/auth/login', validateSessionView, {
    method: 'POST',
    body: { username, password },
    allowAnonymous: true,
  });
}
export const restoreSession = () =>
  request<SessionView>('/auth/session', validateSessionView, { allowAnonymous: true });
export const logout = () => request<void>('/auth/logout', null, { method: 'POST', body: {} });
