import { expect, it } from 'vitest';
import { vi } from 'vitest';
import { createMockServer } from './index';
import { testUsers } from '../../tests/helpers/environment';
import { BffClient } from '../../tests/helpers/bff-client';
import {
  validateAcceptedTurn,
  validateApiError,
  validateMessagePage,
  validateRunResponse,
} from '../../src/lib/api/generated/validators.js';
import { parseEvents } from '../../src/lib/api/stream';
it('covers lost acknowledgment, canonical concurrent retry, event replay and cursor rejection over HTTP', async () => {
  const users = testUsers();
  const server = await createMockServer({ users, scenario: 'lost-ack' });
  try {
    const client = new BffClient(server.origin);
    await client.login(users[0].username, users[0].password);
    const chat = await (
      await client.request('/chats', {
        method: 'POST',
        body: { model_id: 'demo-reasoning' },
        headers: { 'Idempotency-Key': crypto.randomUUID() },
      })
    ).json();
    const key = crypto.randomUUID();
    const input = {
      client_message_id: crypto.randomUUID(),
      content: 'Test the streaming boundary',
      model_id: chat.model_id,
      expected_version: chat.version,
    };
    const post = () =>
      client.request(`/chats/${chat.id}/messages`, {
        method: 'POST',
        body: input,
        headers: { 'Idempotency-Key': key },
      });
    await expect(post()).rejects.toThrow();
    const [first, second] = await Promise.all([post(), post()]);
    const accepted = await first.json();
    expect(await second.json()).toEqual(accepted);
    expect(validateAcceptedTurn(accepted)).toBe(true);
    const events = await client.request(`/runs/${accepted.run.id}/events?after=0`);
    const seen = [];
    for await (const event of parseEvents(events)) seen.push(event);
    expect(seen.at(-1)?.type).toBe('run.completed');
    expect(seen.map((event) => event.seq)).toEqual(seen.map((_event, index) => index + 1));
    const page = await (await client.request(`/chats/${chat.id}/messages`)).json();
    expect(validateMessagePage(page)).toBe(true);
    expect(page.items).toHaveLength(2);
    expect(page.items[1].content).toContain('local demo response');
    expect(page.items[1].last_event_seq).toBe(seen.at(-1)?.seq);
    const run = await (await client.request(`/runs/${accepted.run.id}`)).json();
    expect(validateRunResponse(run)).toBe(true);
    for (const suffix of ['?after=999999', '?after=-1', '?after=1']) {
      const response = await client.request(`/runs/${accepted.run.id}/events${suffix}`, {
        headers: { 'Last-Event-ID': '0' },
      });
      expect(response.status).toBe(400);
      expect(validateApiError(await response.json())).toBe(true);
    }
    server.state.faults.replayExpired = true;
    const expired = await client.request(`/runs/${accepted.run.id}/events?after=0`);
    expect(expired.status).toBe(410);
  } finally {
    await server.close();
  }
});
it('rejects new turns during admission faults and resolves completion/Stop races once', async () => {
  const users = testUsers(),
    server = await createMockServer({ users, scenario: 'turn-rate-limited' });
  try {
    const client = new BffClient(server.origin);
    await client.login(users[0].username, users[0].password);
    const chat = await (
      await client.request('/chats', {
        method: 'POST',
        body: { model_id: 'demo-reasoning' },
        headers: { 'Idempotency-Key': crypto.randomUUID() },
      })
    ).json();
    const input = {
      client_message_id: crypto.randomUUID(),
      content: 'Controlled boundary probe',
      model_id: chat.model_id,
      expected_version: chat.version,
    };
    const key = crypto.randomUUID();
    const post = () =>
      client.request(`/chats/${chat.id}/messages`, {
        method: 'POST',
        body: input,
        headers: { 'Idempotency-Key': key },
      });
    expect((await post()).status).toBe(429);
    server.state.faults.turnRateLimited = false;
    server.state.faults.turnUnavailable = true;
    expect((await post()).status).toBe(503);
    expect((await (await client.request(`/chats/${chat.id}/messages`)).json()).items).toHaveLength(
      0,
    );
    server.state.faults.turnUnavailable = false;
    server.state.faults.cancelRace = true;
    const accepted = await (await post()).json();
    const stopped = await (
      await client.request(`/runs/${accepted.run.id}/cancel`, { method: 'POST', body: {} })
    ).json();
    expect(stopped.run.status).toBe('completed');
    expect(
      (
        await (
          await client.request(`/runs/${accepted.run.id}/cancel`, { method: 'POST', body: {} })
        ).json()
      ).run.status,
    ).toBe('completed');
    const events = server.state.runs.get(accepted.run.id)!.events;
    expect(
      events.filter((event) =>
        ['run.completed', 'run.cancelled', 'run.failed'].includes(event.type),
      ),
    ).toHaveLength(1);
  } finally {
    await server.close();
  }
});
it('can expire the session during accepted work without renewing it through reads', async () => {
  const users = testUsers(),
    server = await createMockServer({ users, scenario: 'session-expiry' });
  try {
    const client = new BffClient(server.origin);
    await client.login(users[0].username, users[0].password);
    const chat = await (
      await client.request('/chats', {
        method: 'POST',
        body: { model_id: 'demo-reasoning' },
        headers: { 'Idempotency-Key': crypto.randomUUID() },
      })
    ).json();
    await client.request(`/chats/${chat.id}/messages`, {
      method: 'POST',
      body: {
        client_message_id: crypto.randomUUID(),
        content: 'Expiry boundary probe',
        model_id: chat.model_id,
        expected_version: chat.version,
      },
      headers: { 'Idempotency-Key': crypto.randomUUID() },
    });
    await vi.waitFor(async () => expect((await client.request('/auth/session')).status).toBe(401));
  } finally {
    await server.close();
  }
});
