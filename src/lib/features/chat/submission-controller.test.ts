import { beforeEach, expect, it, vi } from 'vitest';
import { get } from 'svelte/store';
vi.mock('../../api/chats', () => ({
  createChat: vi.fn(),
  submitTurn: vi.fn(),
  listChats: vi.fn().mockResolvedValue({ items: [], next_cursor: null }),
}));
import { createChat, submitTurn } from '../../api/chats';
import { ApiError } from '../../api/errors';
import { clearIdentity } from '../auth/session-store';
import { models } from '../models/model-store';
import { conversation, newConversation, setDraft, publish } from './conversation-store';
import { sendMessage, validDraft } from './submission-controller';
const chat = { id: 'c', model_id: 'm', version: 1, active_run_id: null } as any;
function acknowledgment(body: any) {
  return {
    chat: { ...chat, version: 2, active_run_id: 'r' },
    user_message: {
      id: 'u',
      sequence: 1,
      content: body.content,
      client_message_id: body.client_message_id,
    },
    assistant_message: { id: 'a', sequence: 2, content: '', last_event_seq: 0 },
    run: { id: 'r', status: 'queued' },
  } as any;
}
beforeEach(() => {
  clearIdentity();
  vi.clearAllMocks();
  newConversation();
  models.set({
    data: {
      items: [{ id: 'm', available: true, capabilities: { chat: true } }] as any,
      default_model_id: 'm',
    },
    loading: false,
    error: '',
  });
  vi.mocked(createChat).mockResolvedValue(chat);
  vi.mocked(submitTurn).mockImplementation(async (_id, body) => acknowledgment(body));
});
it('validates Unicode code points and prevents blank/duplicate submissions', async () => {
  expect(validDraft(' ')).toBe(false);
  expect(validDraft('🧬'.repeat(32000))).toBe(true);
  expect(validDraft('🧬'.repeat(32001))).toBe(false);
  await sendMessage(vi.fn());
  expect(createChat).not.toHaveBeenCalled();
  setDraft('Hello');
  const navigate = vi.fn();
  await Promise.all([sendMessage(navigate), sendMessage(navigate)]);
  expect(createChat).toHaveBeenCalledOnce();
  expect(submitTurn).toHaveBeenCalledOnce();
  expect(navigate).toHaveBeenCalledWith('c', expect.any(String));
  expect(get(conversation)?.draft).toBe('');
  expect(get(conversation)?.messages).toHaveLength(2);
  expect(vi.mocked(createChat).mock.calls[0][1]).not.toBe(vi.mocked(submitTurn).mock.calls[0][2]);
});
it('keeps an immutable action after a lost acknowledgment and retries with the same key/body', async () => {
  setDraft('Original');
  vi.mocked(submitTurn).mockRejectedValueOnce(new TypeError('lost response'));
  await sendMessage(vi.fn());
  expect(get(conversation)?.uncertain).toBe(true);
  const first = vi.mocked(submitTurn).mock.calls[0];
  setDraft('Edited draft');
  await sendMessage(vi.fn());
  expect(submitTurn).toHaveBeenCalledOnce();
  await sendMessage(vi.fn(), true);
  const retry = vi.mocked(submitTurn).mock.calls[1];
  expect(retry).toEqual(first);
  expect(get(conversation)?.draft).toBe('Edited draft');
  expect(createChat).toHaveBeenCalledOnce();
});
it('retains created empty chat after rejection and does not navigate a later view', async () => {
  let resolve: (chat: any) => void = () => {};
  vi.mocked(createChat).mockReturnValueOnce(new Promise((accept) => (resolve = accept)));
  setDraft('Original');
  const navigate = vi.fn();
  const pending = sendMessage(navigate);
  const fresh = newConversation();
  resolve(chat);
  await pending;
  expect(navigate).not.toHaveBeenCalled();
  expect(get(conversation)?.key).toBe(fresh.key);
  setDraft('New action');
  vi.mocked(submitTurn).mockRejectedValueOnce(
    new ApiError(409, 'CHAT_VERSION_CONFLICT', 'Refresh before retrying'),
  );
  await sendMessage(navigate);
  expect(get(conversation)?.chat?.id).toBe('c');
  expect(get(conversation)?.uncertain).toBe(false);
  expect(get(conversation)?.error).toContain('Refresh');
});
it('clears pending state on account replacement and locks run/model changes', async () => {
  const key = get(conversation)!.key;
  publish(key, { modelPending: true });
  setDraft('Hello');
  await sendMessage(vi.fn());
  expect(createChat).not.toHaveBeenCalled();
  publish(key, { modelPending: false, chat: { ...chat, active_run_id: 'r' } });
  await sendMessage(vi.fn());
  expect(submitTurn).not.toHaveBeenCalled();
  publish(key, { chat: null });
  let resolve: (chat: any) => void = () => {};
  vi.mocked(createChat).mockReturnValueOnce(new Promise((accept) => (resolve = accept)));
  const pending = sendMessage(vi.fn());
  clearIdentity();
  resolve(chat);
  await pending;
  expect(get(conversation)).toBeNull();
});
it('does not regress a completed snapshot when an old acknowledgment is retried', async () => {
  setDraft('Original');
  vi.mocked(submitTurn).mockRejectedValueOnce(new TypeError('lost'));
  await sendMessage(vi.fn());
  const view = get(conversation)!;
  publish(view.key, {
    chat: { ...chat, version: 4 },
    messages: [
      { id: 'a', sequence: 2, last_event_seq: 30, content: 'Complete', role: 'assistant' } as any,
    ],
    run: null,
  });
  await sendMessage(vi.fn(), true);
  expect(get(conversation)?.chat?.version).toBe(4);
  expect(get(conversation)?.run).toBeNull();
  expect(get(conversation)?.messages.find((row) => row.id === 'a')?.content).toBe('Complete');
});
