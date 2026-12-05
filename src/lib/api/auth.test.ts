import { beforeEach, expect, it, vi } from 'vitest';
import { login, logout, restoreSession, csrfToken } from './auth';
import { configureSession, invalidateSession, request, streamResponse } from './client';
const session = {
  user: { id: 'u', username: 'name', display_name: 'User' },
  csrf_token: 'new',
  idle_expires_at: '2026-12-05T13:00:00Z',
  absolute_expires_at: '2026-12-05T20:00:00Z',
};
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
const denial = {
  error: {
    code: 'AUTH_REQUIRED',
    message: 'Please sign in.',
    request_id: 'safe-id',
    retryable: false,
  },
};
beforeEach(() => {
  invalidateSession();
  vi.unstubAllGlobals();
});
it('uses cookies, pre-CSRF, exact password bytes and no bearer credentials', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(json({ csrf_token: 'pre' }))
    .mockResolvedValueOnce(json(session));
  vi.stubGlobal('fetch', fetch);
  expect(await login('user', ' untouched ')).toEqual(session);
  expect(fetch.mock.calls[1][1]).toMatchObject({
    credentials: 'include',
    body: JSON.stringify({ username: 'user', password: ' untouched ' }),
    headers: { 'X-CSRF-Token': 'pre' },
  });
  vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 204 }));
  await logout();
});
it.each([
  ['csrf', csrfToken, { csrf_token: 'token' }],
  ['session', restoreSession, session],
])('decodes %s using generated validators', async (_name, call, payload) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json(payload)));
  expect(await (call as () => Promise<unknown>)()).toEqual(_name === 'csrf' ? 'token' : session);
});
it('rejects incompatible, unreadable and schema-invalid service errors', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(json({}))
    .mockResolvedValueOnce(new Response('not JSON'))
    .mockResolvedValueOnce(json({}, 503));
  vi.stubGlobal('fetch', fetch);
  await expect(restoreSession()).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  await expect(restoreSession()).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  await expect(restoreSession()).rejects.toMatchObject({ code: 'INVALID_RESPONSE', status: 503 });
});
it('invalidates only the originating account and decodes safe service errors', async () => {
  const expired = vi.fn();
  configureSession('token', expired);
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json(denial, 401)));
  await expect(request('/chats', null)).rejects.toMatchObject({
    code: 'AUTH_REQUIRED',
    requestId: 'safe-id',
  });
  expect(expired).toHaveBeenCalledOnce();
  expired.mockClear();
  await expect(restoreSession()).rejects.toThrow();
  expect(expired).not.toHaveBeenCalled();
  let release: (response: Response) => void = () => {};
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise<Response>((resolve) => (release = resolve))),
  );
  const old = request('/chats', null);
  invalidateSession();
  release(json(denial, 401));
  await expect(old).rejects.toMatchObject({ name: 'AbortError' });
  expect(expired).not.toHaveBeenCalled();
});
it('checks stream response status, content type, credentials and account scope', async () => {
  const expired = vi.fn();
  configureSession('', expired);
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(json(denial, 401))
    .mockResolvedValueOnce(json({}))
    .mockResolvedValueOnce(new Response('', { headers: { 'Content-Type': 'text/event-stream' } }));
  vi.stubGlobal('fetch', fetch);
  const signal = new AbortController().signal;
  await expect(streamResponse('/runs/a/events', signal)).rejects.toMatchObject({ status: 401 });
  expect(expired).toHaveBeenCalled();
  await expect(streamResponse('/runs/a/events', signal)).rejects.toMatchObject({
    code: 'INVALID_RESPONSE',
  });
  expect((await streamResponse('/runs/a/events', signal)).ok).toBe(true);
  expect(fetch.mock.calls[2][1]).toMatchObject({ credentials: 'include', signal });
});
it('refreshes rejected CSRF context for an intentional retry without replaying the write', async () => {
  const csrfFailure = { error: { ...denial.error, code: 'CSRF_INVALID' } };
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(json(csrfFailure, 403))
    .mockResolvedValueOnce(json({ csrf_token: 'rotated' }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetch);
  await expect(logout()).rejects.toMatchObject({ code: 'CSRF_INVALID' });
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(fetch.mock.calls[1][1].method).toBe('GET');
  await logout();
  expect(fetch.mock.calls[2][1].headers['X-CSRF-Token']).toBe('rotated');
});
it('clears a protected identity on 401 even when the edge response is not JSON', async () => {
  const expired = vi.fn();
  configureSession('token', expired);
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('Unauthorized', { status: 401 })));
  await expect(request('/chats', null)).rejects.toMatchObject({ status: 401 });
  expect(expired).toHaveBeenCalledOnce();
});
