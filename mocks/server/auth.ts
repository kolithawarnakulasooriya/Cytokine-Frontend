import type { IncomingMessage, ServerResponse } from 'node:http';
import { createHash, timingSafeEqual } from 'node:crypto';
import type { Store } from './store';
import { body, deny, json, validated } from './http';
import {
  authenticated,
  cookieName,
  mutationCheck,
  newSession,
  originCheck,
  sessionFor,
  view,
} from './sessions';
import {
  validateEmptyObject,
  validateLoginRequest,
} from '../../src/lib/api/generated/validators.js';

export async function authRoute(
  store: Store,
  req: IncomingMessage,
  res: ServerResponse,
  path: string,
) {
  let session = sessionFor(store, req);
  if (path === '/auth/csrf' && req.method === 'GET') {
    session ??= newSession(store, res);
    json(res, 200, { csrf_token: session.csrf });
    return true;
  }
  if (path === '/auth/session' && req.method === 'GET') {
    json(res, 200, view(authenticated(session)));
    return true;
  }
  if (path === '/auth/login' && req.method === 'POST') {
    mutationCheck(store, req, session);
    const input = validated<{ username: string; password: string }>(
      await body(req),
      validateLoginRequest,
    );
    const key = req.socket.remoteAddress ?? 'loopback';
    const attempt = store.attempts.get(key);
    if (store.faults.rateLimited || (attempt && attempt.until > store.now() && attempt.count >= 8))
      deny(429, 'RATE_LIMITED', 'Please wait before trying again.');
    const hash = (text: string) => createHash('sha256').update(text).digest();
    const candidate = store.users.find((user) => user.username === input.username);
    const match = timingSafeEqual(
      hash(candidate?.password ?? 'invalid-placeholder'),
      hash(input.password),
    );
    if (!candidate || !match) {
      const recent = attempt && attempt.until > store.now() ? attempt.count : 0;
      store.attempts.set(key, { count: recent + 1, until: store.now() + 60_000 });
      deny(401, 'INVALID_CREDENTIALS', 'Username or password is incorrect.');
    }
    store.attempts.delete(key);
    if (session) store.sessions.delete(session.id);
    const { password: _password, ...user } = candidate;
    void _password;
    session = newSession(store, res, user);
    json(res, 200, view(session));
    return true;
  }
  if (path === '/auth/logout' && req.method === 'POST') {
    originCheck(store, req);
    validated(await body(req), validateEmptyObject);
    if (session) mutationCheck(store, req, session);
    if (store.faults.logoutFailure)
      deny(503, 'SERVICE_UNAVAILABLE', 'Sign out could not be confirmed. Retry.');
    if (session) store.sessions.delete(session.id);
    res.setHeader('Set-Cookie', `${cookieName}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
    json(res, 204);
    return true;
  }
  return false;
}
