import { beforeEach, expect, it, vi } from 'vitest';
import { get } from 'svelte/store';
vi.mock('../../api/chats', () => ({ getChat: vi.fn(), getMessages: vi.fn() }));
vi.mock('../../api/runs', () => ({ getRun: vi.fn() }));
import * as api from '../../api/chats';
import { getRun } from '../../api/runs';
import { ApiError } from '../../api/errors';
import { clearIdentity } from '../auth/session-store';
import {
  conversation,
  newConversation,
  openConversation,
  publish,
  refreshConversation,
  loadOlder,
  setDraft,
  viewByKey,
} from './conversation-store';
const chat = { id: 'chat', model_id: 'm', title: 'Chat', version: 1, active_run_id: null } as any;
const message = (sequence: number) =>
  ({
    id: String(sequence),
    sequence,
    role: 'assistant',
    last_event_seq: sequence,
    content: String(sequence),
  }) as any;
beforeEach(() => {
  clearIdentity();
  vi.resetAllMocks();
  vi.mocked(api.getChat).mockResolvedValue(chat);
  vi.mocked(api.getMessages).mockResolvedValue({ items: [message(3)], next_before: 'older' });
});
it('starts unsaved and restores canonical snapshots without generation', async () => {
  const draft = newConversation();
  setDraft('Unsent');
  expect(get(conversation)?.draft).toBe('Unsent');
  expect(draft.chat).toBeNull();
  await openConversation('chat');
  expect(get(conversation)?.chat?.id).toBe('chat');
  expect(get(conversation)?.messages[0].content).toBe('3');
  expect(viewByKey(get(conversation)!.key)).toBe(get(conversation));
  await openConversation();
  expect(get(conversation)?.chat).toBeNull();
});
it('ignores stale responses across navigation and account reset', async () => {
  let release: (value: any) => void = () => {};
  vi.mocked(api.getChat).mockReturnValueOnce(new Promise((resolve) => (release = resolve)));
  const loading = openConversation('old');
  const draft = newConversation();
  release({ ...chat, id: 'old' });
  await loading;
  expect(get(conversation)?.key).toBe(draft.key);
  const key = draft.key;
  clearIdentity();
  publish(key, { draft: 'late' });
  expect(get(conversation)).toBeNull();
});
it('preserves newer watermarks, sorts older pages and reports failures', async () => {
  await openConversation('chat');
  const key = get(conversation)!.key;
  publish(key, { messages: [{ ...message(3), last_event_seq: 8, content: 'new' }] });
  await refreshConversation(key);
  expect(get(conversation)?.messages[0].content).toBe('new');
  vi.mocked(api.getMessages).mockResolvedValueOnce({
    items: [message(2), message(1)],
    next_before: null,
  });
  await loadOlder();
  expect(get(conversation)?.messages.map((x) => x.sequence)).toEqual([1, 2, 3]);
  publish(key, { cursor: 'again' });
  vi.mocked(api.getMessages).mockRejectedValue(new Error('offline'));
  await loadOlder();
  expect(get(conversation)?.olderPending).toBe(false);
  expect(get(conversation)?.error).toBeTruthy();
});
it('restores active runs and exposes unavailable/error routes safely', async () => {
  vi.mocked(api.getChat).mockResolvedValue({ ...chat, active_run_id: 'run' });
  vi.mocked(getRun).mockResolvedValue({ run: { id: 'run', status: 'running' } as any });
  await openConversation('chat');
  expect(get(conversation)?.run?.id).toBe('run');
  vi.mocked(api.getChat).mockRejectedValue(new ApiError(404, 'RESOURCE_NOT_FOUND', 'Unavailable'));
  await openConversation('foreign');
  expect(get(conversation)?.status).toBe('unavailable');
  vi.mocked(api.getChat).mockRejectedValue(new TypeError('offline'));
  await openConversation('other');
  expect(get(conversation)?.status).toBe('error');
});
it('reuses pending cached views and ignores stale snapshot failures', async () => {
  await openConversation('chat');
  const view = get(conversation)!;
  publish(view.key, { pending: true });
  await openConversation('chat');
  expect(api.getChat).toHaveBeenCalledTimes(1);
  newConversation();
  await openConversation('chat');
  expect(get(conversation)?.key).toBe(view.key);
  expect(api.getChat).toHaveBeenCalledTimes(1);
  publish(view.key, { pending: false });
  let reject: (value: unknown) => void = () => {};
  vi.mocked(api.getChat).mockReturnValueOnce(new Promise((_resolve, fail) => (reject = fail)));
  const pending = refreshConversation(view.key);
  newConversation();
  reject(new TypeError('late'));
  await pending;
  expect(get(conversation)?.error).toBe('');
  await refreshConversation('missing');
  await loadOlder();
});
it('reads terminal message content after the run outcome and refreshes stale active metadata', async () => {
  let terminalRead = false;
  vi.mocked(api.getChat).mockImplementation(async () => ({
    ...chat,
    version: terminalRead ? 3 : 2,
    active_run_id: terminalRead ? null : 'r',
  }));
  vi.mocked(getRun).mockImplementation(async () => {
    terminalRead = true;
    return { run: { id: 'r', status: 'completed', last_event_seq: 4 } as any };
  });
  vi.mocked(api.getMessages).mockImplementation(async () => ({
    items: [
      {
        ...message(2),
        content: terminalRead ? 'Complete' : 'Partial',
        last_event_seq: terminalRead ? 4 : 1,
      },
    ],
    next_before: null,
  }));
  await openConversation('chat');
  expect(get(conversation)?.messages[0].content).toBe('Complete');
  expect(get(conversation)?.chat?.active_run_id).toBeNull();
});
it('bounds inconsistent terminal snapshots instead of presenting a permanently locked chat', async () => {
  vi.mocked(api.getChat).mockResolvedValue({ ...chat, active_run_id: 'r' });
  vi.mocked(getRun).mockResolvedValue({ run: { id: 'r', status: 'completed' } as any });
  await openConversation('chat');
  expect(get(conversation)?.status).toBe('error');
  expect(api.getChat).toHaveBeenCalledTimes(4);
});
it('hydrates a newer active run discovered while reconciling a terminal one', async () => {
  vi.mocked(api.getChat)
    .mockResolvedValueOnce({ ...chat, active_run_id: 'old' })
    .mockResolvedValue({ ...chat, active_run_id: 'new' });
  vi.mocked(getRun)
    .mockResolvedValueOnce({ run: { id: 'old', status: 'completed' } as any })
    .mockResolvedValue({ run: { id: 'new', status: 'running' } as any });
  await openConversation('chat');
  expect(get(conversation)?.run?.id).toBe('new');
  expect(get(conversation)?.chat?.active_run_id).toBe('new');
});
