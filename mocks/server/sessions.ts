import type { IncomingMessage, ServerResponse } from 'node:http';
import { randomBytes } from 'node:crypto';
import type { Store, Session } from './store';
import { deny } from './http';
export const cookieName = 'cytokine_session';
export function sessionFor(store: Store, req: IncomingMessage) {
  const id = req.headers.cookie
    ?.split(';')
    .map((x) => x.trim())
    .find((x) => x.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1);
  const session = id ? store.sessions.get(id) : undefined;
  if (
    session &&
    (store.now() - session.touched >= 30 * 60_000 ||
      store.now() - session.created >= 8 * 60 * 60_000)
  ) {
    store.sessions.delete(session.id);
    return undefined;
  }
  return session;
}
export function newSession(store: Store, res: ServerResponse, user: Session['user'] = null) {
  const session: Session = {
    id: randomBytes(32).toString('base64url'),
    csrf: randomBytes(32).toString('base64url'),
    user,
    created: store.now(),
    touched: store.now(),
  };
  store.sessions.set(session.id, session);
  // This server binds only to loopback and refuses production startup.
  res.setHeader(
    'Set-Cookie',
    `${cookieName}=${session.id}; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800`,
  );
  return session;
}
export function originCheck(store: Store, req: IncomingMessage) {
  if (!req.headers.origin || !store.allowedOrigins.has(req.headers.origin))
    deny(403, 'CSRF_INVALID', 'Request verification failed.');
}
export function mutationCheck(store: Store, req: IncomingMessage, session?: Session) {
  originCheck(store, req);
  if (!session || !req.headers['x-csrf-token'] || req.headers['x-csrf-token'] !== session.csrf)
    deny(403, 'CSRF_INVALID', 'Request verification failed.');
}
export function authenticated(session?: Session): Session & { user: NonNullable<Session['user']> } {
  if (!session?.user) deny(401, 'AUTH_REQUIRED', 'Please sign in to continue.');
  return session as Session & { user: NonNullable<Session['user']> };
}
export function view(session: Session) {
  return {
    user: session.user,
    csrf_token: session.csrf,
    idle_expires_at: new Date(
      Math.min(session.touched + 30 * 60_000, session.created + 8 * 60 * 60_000),
    ).toISOString(),
    absolute_expires_at: new Date(session.created + 8 * 60 * 60_000).toISOString(),
  };
}
