import { expect, it } from 'vitest';
import { createMockServer } from '../../mocks/server/index';
import { BffClient } from '../helpers/bff-client';
import { testUsers } from '../helpers/environment';

it('accepts one immutable turn, replays the original acknowledgment, and cancels explicitly', async () => {
  const users = testUsers();
  const server = await createMockServer({ users });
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
    const body = {
      client_message_id: crypto.randomUUID(),
      content: 'Explain cytokine signaling',
      model_id: chat.model_id,
      expected_version: chat.version,
    };
    const post = (content = body) =>
      client.request(`/chats/${chat.id}/messages`, {
        method: 'POST',
        body: content,
        headers: { 'Idempotency-Key': key },
      });
    const accepted = await (await post()).json();
    expect(accepted.run.model_id).toBe(chat.model_id);
    expect(await (await post()).json()).toEqual(accepted);
    expect((await post({ ...body, content: 'different' })).status).toBe(409);
    const cancelled = await client.request(`/runs/${accepted.run.id}/cancel`, {
      method: 'POST',
      body: {},
    });
    expect(cancelled.status).toBe(202);
    const messages = await (await client.request(`/chats/${chat.id}/messages`)).json();
    expect(messages.items).toHaveLength(2);
    expect(messages.items[1].status).toBe('cancelled');
    const run = await (await client.request(`/runs/${accepted.run.id}`)).json();
    expect(run.run.status).toBe('cancelled');
  } finally {
    await server.close();
  }
});
it('rejects forbidden models, stale versions, overlapping runs and foreign run access', async () => {
  const users = testUsers();
  const server = await createMockServer({ users });
  try {
    const first = new BffClient(server.origin),
      other = new BffClient(server.origin);
    await first.login(users[0].username, users[0].password);
    await other.login(users[1].username, users[1].password);
    const chat = await (
      await first.request('/chats', {
        method: 'POST',
        body: { model_id: 'demo-reasoning' },
        headers: { 'Idempotency-Key': crypto.randomUUID() },
      })
    ).json();
    const patch = (model_id: string, expected_version: number) =>
      first.request(`/chats/${chat.id}`, { method: 'PATCH', body: { model_id, expected_version } });
    expect((await patch('forbidden', chat.version)).status).toBe(403);
    expect((await patch('demo-precise', 999)).status).toBe(409);
    const body = {
      client_message_id: crypto.randomUUID(),
      content: 'One active action',
      model_id: chat.model_id,
      expected_version: chat.version,
    };
    const accepted = await (
      await first.request(`/chats/${chat.id}/messages`, {
        method: 'POST',
        body,
        headers: { 'Idempotency-Key': crypto.randomUUID() },
      })
    ).json();
    const duplicate = await first.request(`/chats/${chat.id}/messages`, {
      method: 'POST',
      body: {
        ...body,
        client_message_id: crypto.randomUUID(),
        expected_version: accepted.chat.version,
      },
      headers: { 'Idempotency-Key': crypto.randomUUID() },
    });
    expect(duplicate.status).toBe(409);
    expect((await duplicate.json()).error.code).toBe('RUN_ACTIVE');
    for (const path of [
      `/chats/${chat.id}/messages`,
      `/runs/${accepted.run.id}`,
      `/runs/${accepted.run.id}/events?after=0`,
    ])
      expect((await other.request(path)).status).toBe(404);
    expect(
      (await other.request(`/runs/${accepted.run.id}/cancel`, { method: 'POST', body: {} })).status,
    ).toBe(404);
  } finally {
    await server.close();
  }
});
