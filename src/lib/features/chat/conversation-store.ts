import { writable, get } from 'svelte/store';
import * as api from '../../api/chats';
import { getRun } from '../../api/runs';
import { accountEpoch } from '../../api/client';
import { ApiError, errorMessage } from '../../api/errors';
import type { Chat, Message, Run } from '../../api/types';
import { registerPrivateCleanup } from '../auth/session-store';
import { isTerminal } from './turn-state';

export type Conversation = {
  key: string;
  chat: Chat | null;
  messages: Message[];
  run: Run | null;
  draft: string;
  modelId: string | null;
  cursor: string | null;
  status: 'loading' | 'ready' | 'error' | 'unavailable';
  error: string;
  pending: boolean;
  uncertain: boolean;
  modelPending: boolean;
  needsRefresh: boolean;
  observation: string;
  olderPending: boolean;
};
export const conversation = writable<Conversation | null>(null);
const cache = new Map<string, Conversation>();
let reads: AbortController | undefined;
let generation = 0;
export function resetConversations() {
  generation++;
  reads?.abort();
  cache.clear();
  conversation.set(null);
}
registerPrivateCleanup(resetConversations);
export function viewByKey(key: string) {
  return cache.get(key);
}
export function publish(key: string, changes: Partial<Conversation>) {
  const before = cache.get(key);
  if (!before) return;
  const value = { ...before, ...changes };
  cache.set(key, value);
  if (value.chat) cache.set(`chat:${value.chat.id}`, value);
  if (get(conversation)?.key === key) conversation.set(value);
}
export function newConversation() {
  generation++;
  reads?.abort();
  const view: Conversation = {
    key: crypto.randomUUID(),
    chat: null,
    messages: [],
    run: null,
    draft: '',
    modelId: null,
    cursor: null,
    status: 'ready',
    error: '',
    pending: false,
    uncertain: false,
    modelPending: false,
    needsRefresh: false,
    observation: '',
    olderPending: false,
  };
  cache.set(view.key, view);
  conversation.set(view);
  return view;
}
export async function openConversation(id?: string) {
  const current = get(conversation);
  if (!id) {
    if (!current || current.chat) newConversation();
    return;
  }
  if (current?.chat?.id === id && current.pending) return;
  const cached = cache.get(`chat:${id}`);
  const view = cached ?? { ...newConversation(), chat: null, status: 'loading' as const };
  cache.set(view.key, view);
  conversation.set(view);
  if (view.pending) return;
  await refreshConversation(view.key, id);
}
export async function refreshConversation(key: string, id = viewByKey(key)?.chat?.id) {
  if (!id) return;
  const request = ++generation;
  const epoch = accountEpoch();
  reads?.abort();
  const controller = (reads = new AbortController());
  try {
    let chat = await api.getChat(id, controller.signal);
    let run = chat.active_run_id ? (await getRun(chat.active_run_id, controller.signal)).run : null;
    for (let attempt = 0; run && isTerminal(run.status) && chat.active_run_id; attempt++) {
      if (attempt >= 3) throw new Error('Conversation snapshots did not converge');
      chat = await api.getChat(id, controller.signal);
      if (chat.active_run_id && chat.active_run_id !== run.id)
        run = (await getRun(chat.active_run_id, controller.signal)).run;
    }
    // A terminal run is committed before this message read, including its final watermark.
    const page = await api.getMessages(id, null, controller.signal);
    if (epoch !== accountEpoch() || request !== generation) return;
    const before = viewByKey(key);
    if (!before) return;
    const messages = page.items.map((message) => {
      const newer = before.messages.find((row) => row.id === message.id);
      return newer && (newer.last_event_seq ?? 0) > (message.last_event_seq ?? 0) ? newer : message;
    });
    publish(key, {
      chat,
      messages,
      run,
      cursor: page.next_before,
      status: 'ready',
      error: '',
      needsRefresh: false,
    });
  } catch (error) {
    if (epoch !== accountEpoch() || request !== generation) return;
    publish(key, {
      status: error instanceof ApiError && error.status === 404 ? 'unavailable' : 'error',
      error: errorMessage(error),
    });
  }
}
export async function loadOlder() {
  const view = get(conversation);
  if (!view?.chat || !view.cursor || view.olderPending) return;
  const epoch = accountEpoch();
  publish(view.key, { olderPending: true });
  try {
    const page = await api.getMessages(view.chat.id, view.cursor);
    if (epoch !== accountEpoch()) return;
    const current = viewByKey(view.key);
    if (current)
      publish(view.key, {
        messages: [
          ...new Map([...page.items, ...current.messages].map((row) => [row.id, row])).values(),
        ].sort((a, b) => a.sequence - b.sequence),
        cursor: page.next_before,
        olderPending: false,
        error: '',
      });
  } catch (error) {
    if (epoch === accountEpoch())
      publish(view.key, { olderPending: false, error: errorMessage(error) });
  }
}
export const setDraft = (draft: string) => {
  const view = get(conversation);
  if (view) publish(view.key, { draft });
};
