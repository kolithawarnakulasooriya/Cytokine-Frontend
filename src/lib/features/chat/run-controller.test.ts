import { beforeEach, expect, it, vi } from 'vitest';
import { get } from 'svelte/store';
vi.mock('../../api/runs', () => ({ runEvents: vi.fn(), getRun: vi.fn(), cancelRun: vi.fn() }));
vi.mock('../../api/chats', () => ({
  getChat: vi.fn(),
  getMessages: vi.fn(),
  listChats: vi.fn().mockResolvedValue({ items: [], next_cursor: null }),
}));
import { runEvents, getRun, cancelRun } from '../../api/runs';
import { getChat, getMessages } from '../../api/chats';
import { clearIdentity } from '../auth/session-store';
import { conversation, newConversation, publish } from './conversation-store';
import { observeRun, detachRun, stopResponse } from './run-controller';
const chat = { id: 'c', model_id: 'm', version: 2, active_run_id: 'r' } as any;
const run = {
  id: 'r',
  chat_id: 'c',
  assistant_message_id: 'a',
  model_id: 'm',
  status: 'running',
  last_event_seq: 0,
  error: null,
} as any;
const assistant = {
  id: 'a',
  chat_id: 'c',
  role: 'assistant',
  content: '',
  last_event_seq: 0,
  status: 'pending',
} as any;
const stream = (events: any[]) =>
  new Response(
    events
      .map((event) => `id: ${event.seq}\nevent: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`)
      .join(''),
  );
beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
    setTimeout(() => callback(performance.now()), 16),
  );
  vi.stubGlobal('cancelAnimationFrame', (handle: ReturnType<typeof setTimeout>) =>
    clearTimeout(handle),
  );
  detachRun();
  clearIdentity();
  vi.resetAllMocks();
  const view = newConversation();
  publish(view.key, { chat, messages: [assistant], run });
  vi.mocked(getChat).mockResolvedValue({ ...chat, active_run_id: null });
  vi.mocked(getMessages).mockResolvedValue({
    items: [{ ...assistant, content: 'Complete', status: 'complete', last_event_seq: 4 }],
    next_before: null,
  });
  vi.mocked(getRun).mockResolvedValue({ run: { ...run, status: 'completed', last_event_seq: 4 } });
});
it('applies contiguous deltas then reconciles the terminal snapshot', async () => {
  vi.mocked(runEvents).mockResolvedValue(
    stream([
      { type: 'run.started', run_id: 'r', seq: 1 },
      { type: 'message.delta', run_id: 'r', message_id: 'a', seq: 2, delta: 'Hello' },
      { type: 'message.completed', run_id: 'r', message_id: 'a', seq: 3, content: 'Complete' },
      { type: 'run.completed', run_id: 'r', message_id: 'a', seq: 4, chat_version: 3 },
    ]),
  );
  const view = get(conversation)!;
  observeRun(view.key, 'r');
  observeRun(view.key, 'r');
  await vi.waitFor(() => expect(get(conversation)?.chat?.active_run_id).toBeNull());
  expect(runEvents).toHaveBeenCalledOnce();
  expect(get(conversation)?.messages[0].content).toBe('Complete');
  detachRun();
});
it('recovers an event gap or premature EOF from an authoritative snapshot', async () => {
  vi.mocked(runEvents).mockResolvedValue(
    stream([
      { type: 'message.delta', run_id: 'r', message_id: 'a', seq: 3, delta: 'must not append' },
    ]),
  );
  observeRun(get(conversation)!.key, 'r');
  await vi.waitFor(() => expect(get(conversation)?.run?.status).toBe('completed'));
  expect(get(conversation)?.messages[0].content).toBe('Complete');
  detachRun();
});
it('cancels through the server and keeps a failure visible', async () => {
  vi.mocked(cancelRun).mockResolvedValue({ run: { ...run, status: 'cancelled' } });
  vi.mocked(getRun).mockResolvedValue({ run: { ...run, status: 'cancelled' } });
  await stopResponse();
  expect(cancelRun).toHaveBeenCalledWith('r');
  expect(get(conversation)?.run?.status).toBe('cancelled');
  publish(get(conversation)!.key, { run });
  vi.mocked(cancelRun).mockRejectedValue(new TypeError('offline'));
  await stopResponse();
  expect(get(conversation)?.error).toBeTruthy();
  detachRun();
});
it('detaches without backend cancellation and ignores an absent run', async () => {
  publish(get(conversation)!.key, { run: null });
  observeRun(get(conversation)!.key, 'r');
  await stopResponse();
  expect(runEvents).not.toHaveBeenCalled();
  expect(cancelRun).not.toHaveBeenCalled();
  detachRun();
});
it('keeps the run locked through five failed reconnections and offers manual recovery', async () => {
  vi.useFakeTimers();
  try {
    vi.mocked(runEvents).mockRejectedValue(new Error('offline'));
    vi.mocked(getChat).mockResolvedValue(chat);
    vi.mocked(getRun).mockResolvedValue({ run });
    vi.mocked(getMessages).mockResolvedValue({ items: [assistant], next_before: null });
    observeRun(get(conversation)!.key, 'r');
    await vi.advanceTimersByTimeAsync(40_000);
    expect(runEvents).toHaveBeenCalledTimes(6);
    expect(get(conversation)?.observation).toContain('Resume');
    expect(get(conversation)?.run?.status).toBe('running');
    expect(cancelRun).not.toHaveBeenCalled();
    detachRun();
  } finally {
    vi.useRealTimers();
  }
});
it('polls after interruption, stops when authoritative state is terminal, and aborts waits on navigation', async () => {
  vi.useFakeTimers();
  try {
    vi.mocked(runEvents).mockRejectedValue(new Error('offline'));
    vi.mocked(getRun)
      .mockResolvedValueOnce({ run })
      .mockResolvedValue({ run: { ...run, status: 'completed' } });
    observeRun(get(conversation)!.key, 'r');
    await vi.advanceTimersByTimeAsync(1500);
    expect(get(conversation)?.run?.status).toBe('completed');
    detachRun();
    publish(get(conversation)!.key, { run });
    vi.mocked(getRun).mockResolvedValue({ run });
    observeRun(get(conversation)!.key, 'r');
    await vi.advanceTimersByTimeAsync(0);
    detachRun();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(cancelRun).not.toHaveBeenCalled();
  } finally {
    vi.useRealTimers();
  }
});
it('ignores missing messages/terminal runs and late cancellation failures after logout', async () => {
  const key = get(conversation)!.key;
  publish(key, { messages: [] });
  observeRun(key, 'r');
  expect(runEvents).not.toHaveBeenCalled();
  detachRun();
  publish(key, { messages: [assistant], run: { ...run, status: 'completed' } });
  observeRun(key, 'r');
  await stopResponse();
  expect(cancelRun).not.toHaveBeenCalled();
  detachRun();
  publish(key, { run });
  let reject: (value: unknown) => void = () => {};
  vi.mocked(cancelRun).mockReturnValueOnce(new Promise((_resolve, fail) => (reject = fail)));
  const stopping = stopResponse();
  clearIdentity();
  reject(new Error('late'));
  await stopping;
  expect(get(conversation)).toBeNull();
});
it('batches deltas per frame and retains stopping intent until the terminal acknowledgment', async () => {
  vi.useFakeTimers();
  let output: ReadableStreamDefaultController<Uint8Array>;
  try {
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        output = controller;
      },
    });
    vi.mocked(runEvents).mockResolvedValue(new Response(stream));
    const key = get(conversation)!.key;
    publish(key, { run: { ...run, status: 'cancelling' } });
    observeRun(key, 'r');
    await vi.advanceTimersByTimeAsync(0);
    const send = (event: any) =>
      output.enqueue(
        new TextEncoder().encode(
          `id: ${event.seq}\nevent: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`,
        ),
      );
    send({ type: 'message.delta', run_id: 'r', message_id: 'a', seq: 1, delta: 'Partial' });
    await vi.advanceTimersByTimeAsync(16);
    expect(get(conversation)?.messages[0].content).toBe('Partial');
    expect(get(conversation)?.run?.status).toBe('cancelling');
    send({
      type: 'message.completed',
      run_id: 'r',
      message_id: 'a',
      seq: 2,
      content: 'Content complete',
    });
    await vi.advanceTimersByTimeAsync(16);
    expect(get(conversation)?.messages[0].status).toBe('complete');
    expect(get(conversation)?.run?.status).toBe('cancelling');
    detachRun();
    output!.close();
    await vi.advanceTimersByTimeAsync(0);
  } finally {
    detachRun();
    vi.useRealTimers();
  }
});
it.each(['cancelled', 'failed'] as const)(
  'preserves partial content after a %s stream outcome',
  async (status) => {
    const event = {
      type: `run.${status}`,
      run_id: 'r',
      message_id: 'a',
      seq: 1,
      ...(status === 'failed'
        ? { error: { code: 'INFERENCE_UNAVAILABLE', message: 'Safe failure' } }
        : { chat_version: 3 }),
    };
    vi.mocked(runEvents).mockResolvedValue(stream([event]));
    vi.mocked(getRun).mockResolvedValue({ run: { ...run, status } });
    vi.mocked(getMessages).mockResolvedValue({
      items: [{ ...assistant, content: 'Partial', status, last_event_seq: 1 }],
      next_before: null,
    });
    observeRun(get(conversation)!.key, 'r');
    await vi.waitFor(() => expect(get(conversation)?.messages[0].content).toBe('Partial'));
    expect(get(conversation)?.run?.status).toBe(status);
    detachRun();
  },
);
