import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createMockServer } from './index';
import { BffClient } from '../../tests/helpers/bff-client';
import { testUsers } from '../../tests/helpers/environment';
import { controlledClock } from '../../tests/helpers/clock';

describe('HTTP cookie boundary', () => {
  const users = testUsers();
  let server: Awaited<ReturnType<typeof createMockServer>>;
  let client: BffClient;
  let clock: ReturnType<typeof controlledClock>;
  beforeEach(async () => {
    clock = controlledClock();
    server = await createMockServer({ users, now: clock.now });
    client = new BffClient(server.origin);
  });
  afterEach(async () => server.close());
  it('rotates cookie and CSRF, sets flags, and keeps logout bodyless', async () => {
    const bootstrap = await client.request('/auth/csrf');
    expect(bootstrap.headers.get('set-cookie')).toMatch(/HttpOnly; SameSite=Lax; Path=\//);
    const old = [...client.cookies.values()][0];
    const session = await client.login(users[0].username, users[0].password);
    expect([...client.cookies.values()][0]).not.toBe(old);
    expect(session.user.id).toBe(users[0].id);
    expect((await client.request('/auth/session')).status).toBe(200);
    const logout = await client.request('/auth/logout', { method: 'POST', body: {} });
    expect(logout.status).toBe(204);
    expect(await logout.text()).toBe('');
    expect((await client.request('/auth/session')).status).toBe(401);
  });
  it('enforces CSRF/origin and reads do not renew idle expiry', async () => {
    await client.login(users[0].username, users[0].password);
    expect(
      (
        await client.request('/chats', {
          method: 'POST',
          body: { model_id: 'demo-reasoning' },
          headers: { 'X-CSRF-Token': 'wrong', 'Idempotency-Key': crypto.randomUUID() },
        })
      ).status,
    ).toBe(403);
    expect(
      (
        await client.request('/auth/logout', {
          method: 'POST',
          body: {},
          headers: { Origin: 'https://foreign.invalid' },
        })
      ).status,
    ).toBe(403);
    clock.advance(29 * 60_000);
    expect((await client.request('/auth/session')).status).toBe(200);
    clock.advance(61_000);
    expect((await client.request('/auth/session')).status).toBe(401);
  });
  it('denies invalid credentials and owner access with safe envelopes', async () => {
    await client.login(users[0].username, users[0].password);
    const mine = await (await client.request('/chats')).json();
    const other = new BffClient(server.origin);
    await other.login(users[1].username, users[1].password);
    const response = await other.request(`/chats/${mine.items[0].id}`);
    expect(response.status).toBe(404);
    expect((await response.json()).error.code).toBe('RESOURCE_NOT_FOUND');
    expect(mine.items).toHaveLength(30);
    expect(mine.next_cursor).toBeTruthy();
    server.state.faults.emptyHistory = true;
    expect((await (await client.request('/chats')).json()).items).toHaveLength(0);
  });
  it('renews idle only on successful actions while enforcing the absolute deadline', async () => {
    await client.login(users[0].username, users[0].password);
    for (let step = 0; step < 23; step++) {
      clock.advance(20 * 60_000);
      const response = await client.request('/chats', {
        method: 'POST',
        body: { model_id: 'demo-reasoning' },
        headers: { 'Idempotency-Key': crypto.randomUUID() },
      });
      expect(response.status).toBe(201);
    }
    clock.advance(21 * 60_000);
    expect((await client.request('/auth/session')).status).toBe(401);
  });
  it('throttles generic credential failures and keeps unconfirmed logout authenticated', async () => {
    await client.request('/auth/csrf');
    client.csrf = (await (await client.request('/auth/csrf')).json()).csrf_token;
    for (let attempt = 0; attempt < 8; attempt++)
      expect(
        (
          await client.request('/auth/login', {
            method: 'POST',
            body: { username: 'unknown', password: 'incorrect' },
          })
        ).status,
      ).toBe(401);
    expect(
      (
        await client.request('/auth/login', {
          method: 'POST',
          body: { username: users[0].username, password: users[0].password },
        })
      ).status,
    ).toBe(429);
    clock.advance(61_000);
    await client.login(users[0].username, users[0].password);
    server.state.faults.logoutFailure = true;
    expect((await client.request('/auth/logout', { method: 'POST', body: {} })).status).toBe(503);
    expect((await client.request('/auth/session')).status).toBe(200);
    server.state.faults.logoutFailure = false;
    expect((await client.request('/auth/logout', { method: 'POST', body: {} })).status).toBe(204);
  });
});
