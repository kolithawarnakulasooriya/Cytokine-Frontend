import { randomUUID } from 'node:crypto';
import type { SavedChat, Store } from './store';
import type { SubmitTurnRequest } from '../../src/lib/api/types';
import { timestamp } from './store';
import { deny } from './http';
import { permittedModel } from './models';
import { startWorker } from './worker';
export function createChat(store: Store, owner: string, modelId: string) {
  permittedModel(store, modelId);
  const id = randomUUID(),
    time = timestamp(store);
  const saved: SavedChat = {
    owner,
    chat: {
      id,
      title: 'New conversation',
      model_id: modelId,
      version: 1,
      active_run_id: null,
      created_at: time,
      updated_at: time,
    },
    messages: [],
  };
  store.chats.set(id, saved);
  return { status: 201, value: saved.chat };
}
export function checkVersion(saved: SavedChat, version: number) {
  if (saved.chat.version !== version)
    deny(409, 'CHAT_VERSION_CONFLICT', 'Conversation changed. Refresh before retrying.');
  if (saved.chat.active_run_id) deny(409, 'RUN_ACTIVE', 'Wait for the current response.');
}
export function submitTurn(store: Store, saved: SavedChat, input: SubmitTurnRequest) {
  checkVersion(saved, input.expected_version);
  permittedModel(store, input.model_id);
  if (saved.chat.model_id !== input.model_id)
    deny(409, 'CHAT_VERSION_CONFLICT', 'The selected model changed.');
  if (!input.content.trim() || [...input.content].length > 32_000)
    deny(422, 'VALIDATION_ERROR', 'Enter a message of up to 32,000 characters.');
  const time = timestamp(store),
    runId = randomUUID();
  const user = {
    id: randomUUID(),
    chat_id: saved.chat.id,
    sequence: saved.messages.length + 1,
    role: 'user' as const,
    content: input.content,
    status: 'complete' as const,
    client_message_id: input.client_message_id,
    model_id: null,
    run_id: null,
    last_event_seq: null,
    created_at: time,
    updated_at: time,
  };
  const assistant = {
    id: randomUUID(),
    chat_id: saved.chat.id,
    sequence: user.sequence + 1,
    role: 'assistant' as const,
    content: '',
    status: 'pending' as const,
    client_message_id: null,
    model_id: input.model_id,
    run_id: runId,
    last_event_seq: 0,
    created_at: time,
    updated_at: time,
  };
  const run = {
    id: runId,
    chat_id: saved.chat.id,
    assistant_message_id: assistant.id,
    model_id: input.model_id,
    status: 'queued' as const,
    last_event_seq: 0,
    error: null,
    created_at: time,
    updated_at: time,
  };
  saved.messages.push(user, assistant);
  saved.chat.active_run_id = runId;
  saved.chat.version++;
  saved.chat.updated_at = time;
  if (saved.messages.length === 2)
    saved.chat.title = [...input.content.trim().replace(/\s+/g, ' ')].slice(0, 80).join('');
  const entry = { run, events: [], subscribers: new Set<import('node:http').ServerResponse>() };
  store.runs.set(runId, entry);
  const result = {
    status: 202,
    value: structuredClone({
      chat: saved.chat,
      user_message: user,
      assistant_message: assistant,
      run,
    }),
  };
  startWorker(store, entry);
  return result;
}
