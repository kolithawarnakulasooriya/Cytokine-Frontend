import { get } from 'svelte/store';
import { cancelRun, getRun, runEvents } from '../../api/runs';
import { getMessages, getChat } from '../../api/chats';
import { accountEpoch } from '../../api/client';
import { parseEvents } from '../../api/stream';
import { errorMessage } from '../../api/errors';
import { registerPrivateCleanup } from '../auth/session-store';
import { loadHistory } from '../chats/chat-list-store';
import { conversation, publish, viewByKey } from './conversation-store';
import { applyEvent, isTerminal, type TurnState } from './turn-state';

let observer: { key: string; runId: string; abort: AbortController } | undefined;
export function detachRun() {
  observer?.abort.abort();
  observer = undefined;
}
registerPrivateCleanup(detachRun);
function pause(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      resolve();
    };
    const abort = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      reject(new DOMException('Detached', 'AbortError'));
    };
    const timer = setTimeout(finish, ms);
    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) abort();
  });
}
export function observeRun(key: string, runId: string) {
  if (observer?.key === key && observer.runId === runId) return;
  detachRun();
  const abort = new AbortController();
  observer = { key, runId, abort };
  void observe(key, runId, abort.signal);
}
async function snapshot(key: string, runId: string, signal: AbortSignal) {
  const current = viewByKey(key);
  if (!current?.chat) return;
  let result = await getRun(runId, signal);
  const chat = await getChat(current.chat.id, signal);
  if (chat.active_run_id && chat.active_run_id !== result.run.id)
    result = await getRun(chat.active_run_id, signal);
  const page = await getMessages(current.chat.id, null, signal);
  if (signal.aborted) return;
  const older = current.messages.filter(
    (message) => page.items.length && message.sequence < page.items[0].sequence,
  );
  publish(key, {
    messages: [...older, ...page.items],
    chat,
    run: result.run,
    cursor: page.next_before,
  });
  return result.run;
}
async function observe(key: string, runId: string, signal: AbortSignal) {
  const epoch = accountEpoch();
  let failures = 0;
  while (!signal.aborted && epoch === accountEpoch()) {
    const view = viewByKey(key);
    const run = view?.run;
    if (!view || !run || run.id !== runId || isTerminal(run.status)) return;
    const message = view.messages.find((row) => row.id === run.assistant_message_id);
    if (!message) return;
    let state: TurnState = {
      runId,
      messageId: message.id,
      seq: message.last_event_seq ?? 0,
      content: message.content,
      status: run.status,
      messageComplete: message.status === 'complete',
    };
    let frame: number | undefined;
    const cancelFrame = () => {
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
        frame = undefined;
      }
    };
    const commit = () => {
      if (signal.aborted || epoch !== accountEpoch()) return;
      const current = viewByKey(key);
      if (
        !current?.run ||
        current.run.id !== runId ||
        (isTerminal(current.run.status) && !isTerminal(state.status))
      )
        return;
      const status =
        current.run.status === 'cancelling' && !isTerminal(state.status)
          ? 'cancelling'
          : state.status;
      publish(key, {
        observation: '',
        run: { ...current.run, status, last_event_seq: state.seq },
        messages: current.messages.map((row) =>
          row.role === 'assistant' && row.id === message.id
            ? {
                ...row,
                content: state.content,
                last_event_seq: state.seq,
                status:
                  state.status === 'cancelled'
                    ? 'cancelled'
                    : state.status === 'failed'
                      ? 'failed'
                      : state.messageComplete
                        ? 'complete'
                        : 'streaming',
              }
            : row,
        ),
        ...(state.error ? { error: state.error } : {}),
      });
    };
    signal.addEventListener('abort', cancelFrame, { once: true });
    try {
      publish(key, { observation: failures ? 'Reconnecting…' : '' });
      const response = await runEvents(runId, state.seq, signal);
      for await (const event of parseEvents(response)) {
        if (signal.aborted || epoch !== accountEpoch()) return;
        state = applyEvent(state, event);
        if (isTerminal(state.status)) {
          cancelFrame();
          commit();
        } else if (frame === undefined)
          frame = requestAnimationFrame(() => {
            frame = undefined;
            commit();
          });
      }
      cancelFrame();
      commit();
      if (signal.aborted) return;
      const restored = await snapshot(key, runId, signal);
      if (restored && isTerminal(restored.status)) {
        publish(key, { observation: '' });
        void loadHistory();
        return;
      }
      throw new Error('Stream ended before a terminal outcome');
    } catch {
      cancelFrame();
      if (signal.aborted || epoch !== accountEpoch()) return;
      failures++;
      try {
        const restored = await snapshot(key, runId, signal);
        if (restored && isTerminal(restored.status)) {
          publish(key, { observation: '' });
          void loadHistory();
          return;
        }
      } catch {
        if (signal.aborted || epoch !== accountEpoch()) return;
      }
      if (failures > 5) {
        publish(key, { observation: 'Connection interrupted. Resume to check the response.' });
        observer = undefined;
        return;
      }
      publish(key, { observation: 'Reconnecting…' });
      // Poll independently during the bounded retry window; neither read renews the session.
      const deadline = Date.now() + 2 ** (failures - 1) * 1000 * (0.9 + Math.random() * 0.2);
      try {
        while (Date.now() < deadline) {
          await pause(Math.min(2000, deadline - Date.now()), signal);
          const restored = await snapshot(key, runId, signal);
          if (restored && isTerminal(restored.status)) {
            publish(key, { observation: '' });
            void loadHistory();
            return;
          }
        }
      } catch {
        if (signal.aborted) return;
      }
    } finally {
      cancelFrame();
      signal.removeEventListener('abort', cancelFrame);
    }
  }
}
export async function stopResponse() {
  const view = get(conversation);
  if (!view?.run || isTerminal(view.run.status)) return;
  const epoch = accountEpoch();
  publish(view.key, { run: { ...view.run, status: 'cancelling' }, error: '' });
  try {
    const result = await cancelRun(view.run.id);
    if (epoch !== accountEpoch()) return;
    publish(view.key, { run: result.run });
    const controller = new AbortController();
    await snapshot(view.key, view.run.id, controller.signal);
    void loadHistory();
  } catch (error) {
    if (epoch === accountEpoch()) publish(view.key, { error: errorMessage(error) });
  }
}
