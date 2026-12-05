import { request } from './client';
import * as v from './generated/validators.js';
import type { AcceptedTurn, Chat, ChatPage, MessagePage, SubmitTurnRequest } from './types';
const chatPath = (id: string) => `/chats/${encodeURIComponent(id)}`;
export function listChats(q = '', cursor: string | null = null, signal?: AbortSignal) {
  const params = new URLSearchParams({ q });
  if (cursor) params.set('cursor', cursor);
  return request<ChatPage>(`/chats?${params}`, v.validateChatPage, { signal });
}
export const getChat = (id: string, signal?: AbortSignal) =>
  request<Chat>(chatPath(id), v.validateChat, { signal });
export function getMessages(id: string, before: string | null = null, signal?: AbortSignal) {
  const params = new URLSearchParams();
  if (before) params.set('before', before);
  return request<MessagePage>(`${chatPath(id)}/messages?${params}`, v.validateMessagePage, {
    signal,
  });
}
export const createChat = (model_id: string, key: string) =>
  request<Chat>('/chats', v.validateChat, { method: 'POST', body: { model_id }, key });
export const updateModel = (id: string, model_id: string, expected_version: number) =>
  request<Chat>(chatPath(id), v.validateChat, {
    method: 'PATCH',
    body: { model_id, expected_version },
  });
export async function submitTurn(id: string, body: SubmitTurnRequest, key: string) {
  const data = await request<AcceptedTurn>(`${chatPath(id)}/messages`, v.validateAcceptedTurn, {
    method: 'POST',
    body,
    key,
  });
  const { chat, run, user_message, assistant_message } = data;
  if (
    chat.id !== id ||
    run.chat_id !== id ||
    user_message.chat_id !== id ||
    assistant_message.chat_id !== id ||
    run.assistant_message_id !== assistant_message.id ||
    assistant_message.run_id !== run.id ||
    run.model_id !== body.model_id ||
    assistant_message.model_id !== body.model_id ||
    user_message.client_message_id !== body.client_message_id
  )
    throw new Error('Inconsistent accepted action identities');
  return data;
}
