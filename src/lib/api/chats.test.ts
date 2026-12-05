import { beforeEach, expect, it, vi } from 'vitest';
import { listChats, getChat, getMessages, createChat, updateModel, submitTurn } from './chats';
import { cancelRun, getRun, runEvents } from './runs';
import { demoModels } from '../../../mocks/fixtures/models';
import { createStore } from '../../../mocks/server/store';
import { testUsers } from '../../../tests/helpers/environment';
import acceptedFixture from '../../../contracts/examples/submitTurn.response.202.valid.json';
const chat = [...createStore(testUsers()).chats.values()][0].chat;
const fetch = vi.fn();
beforeEach(() => {
  fetch.mockReset();
  vi.stubGlobal('fetch', fetch);
});
it('encodes opaque IDs/query cursors and keeps mutations explicit', async () => {
  fetch
    .mockResolvedValueOnce(new Response(JSON.stringify({ items: [chat], next_cursor: null })))
    .mockResolvedValueOnce(new Response(JSON.stringify({ items: [], next_before: null })))
    .mockImplementation(async () => new Response(JSON.stringify(chat)));
  await listChats('a & b', '+/=');
  expect(fetch.mock.calls[0][0]).toContain('q=a+%26+b&cursor=%2B%2F%3D');
  await getMessages('id/with space', 'opaque+');
  expect(fetch.mock.calls[1][0]).toContain('id%2Fwith%20space/messages?before=opaque%2B');
  await getChat(chat.id);
  await createChat(demoModels.items[0].id, 'create-key');
  await updateModel(chat.id, 'exact/model', chat.version);
  expect(JSON.parse(fetch.mock.calls[4][1].body)).toEqual({
    model_id: 'exact/model',
    expected_version: chat.version,
  });
});
it('rejects inconsistent accepted identities and preserves expected action IDs', async () => {
  fetch.mockResolvedValue(new Response(JSON.stringify({})));
  await expect(
    submitTurn(
      chat.id,
      {
        client_message_id: crypto.randomUUID(),
        content: 'Hello',
        model_id: chat.model_id,
        expected_version: 1,
      },
      'turn-key',
    ),
  ).rejects.toThrow();
});
it('uses separate snapshot, event and explicit cancellation endpoints', async () => {
  const run = {
    id: 'r',
    chat_id: chat.id,
    assistant_message_id: 'm',
    model_id: chat.model_id,
    status: 'queued',
    last_event_seq: 0,
    error: null,
    created_at: chat.created_at,
    updated_at: chat.updated_at,
  };
  fetch
    .mockResolvedValueOnce(new Response(JSON.stringify({ run })))
    .mockResolvedValueOnce(new Response(JSON.stringify({ run })))
    .mockResolvedValueOnce(new Response('', { headers: { 'Content-Type': 'text/event-stream' } }));
  await getRun('r');
  await cancelRun('r');
  await runEvents('r', 3, new AbortController().signal);
  expect(fetch.mock.calls[1][1]).toMatchObject({ method: 'POST', body: '{}' });
  expect(fetch.mock.calls[2][0]).toBe('/api/v1/runs/r/events?after=3');
});
it('validates accepted identity relations independently of the structural schema', async () => {
  const original = structuredClone(acceptedFixture);
  const body = {
    client_message_id: original.user_message.client_message_id,
    content: original.user_message.content,
    model_id: original.run.model_id,
    expected_version: 1,
  };
  fetch.mockImplementation(async () => new Response(JSON.stringify(original)));
  expect((await submitTurn(original.chat.id, body, 'key')).run.id).toBe(original.run.id);
  const changes = [
    (value: any) => (value.chat.id = 'other'),
    (value: any) => (value.run.chat_id = 'other'),
    (value: any) => (value.user_message.chat_id = 'other'),
    (value: any) => (value.assistant_message.chat_id = 'other'),
    (value: any) => (value.run.assistant_message_id = 'other'),
    (value: any) => (value.assistant_message.run_id = 'other'),
    (value: any) => (value.run.model_id = 'other'),
    (value: any) => (value.assistant_message.model_id = 'other'),
    (value: any) => (value.user_message.client_message_id = crypto.randomUUID()),
  ];
  for (const change of changes) {
    const value = structuredClone(original);
    change(value);
    fetch.mockImplementationOnce(async () => new Response(JSON.stringify(value)));
    await expect(submitTurn(original.chat.id, body, 'key')).rejects.toThrow('identities');
  }
});
