import type { SavedRun, Store } from './store';
import { terminal, timestamp } from './store';
import { emit } from './events';
import { expireSessions } from './auth-scenarios';
export function finish(
  store: Store,
  saved: SavedRun,
  status: 'completed' | 'cancelled' | 'failed',
  error?: { code: 'RUN_TIMEOUT' | 'INFERENCE_UNAVAILABLE'; message: string },
) {
  if (terminal(saved.run.status)) return;
  clearTimeout(saved.timer);
  clearTimeout(saved.deadline);
  const chat = store.chats.get(saved.run.chat_id)!;
  saved.run.status = status;
  saved.run.error = status === 'failed' ? error! : null;
  saved.terminalAt = store.now();
  chat.chat.active_run_id = null;
  chat.chat.version++;
  chat.chat.updated_at = timestamp(store);
  emit(store, saved, {
    type: `run.${status}`,
    message_id: saved.run.assistant_message_id,
    ...(status === 'failed' ? { error } : { chat_version: chat.chat.version }),
  });
}
export function startWorker(store: Store, saved: SavedRun) {
  saved.deadline = setTimeout(
    () =>
      finish(store, saved, 'failed', { code: 'RUN_TIMEOUT', message: 'The response timed out.' }),
    120_000,
  );
  saved.timer = setTimeout(() => {
    if (terminal(saved.run.status)) return;
    if (store.faults.expireDuringRun) expireSessions(store);
    saved.run.status = 'running';
    emit(store, saved, { type: 'run.started' });
    if (store.faults.inferenceFailure) {
      finish(store, saved, 'failed', {
        code: 'INFERENCE_UNAVAILABLE',
        message: 'The model is temporarily unavailable.',
      });
      return;
    }
    if (store.faults.timeout) {
      finish(store, saved, 'failed', { code: 'RUN_TIMEOUT', message: 'The response timed out.' });
      return;
    }
    const text =
      'Here’s a useful starting point.\n\n**Cytokines are signaling proteins** that coordinate communication between cells. A structured investigation connects the signal, receptor, pathway, and cellular response.\n\n1. **Define the context** — identify the cell types and conditions.\n2. **Trace the pathway** — follow receptor binding through downstream signaling.\n3. **Evaluate the evidence** — compare methods, controls, and limitations.\n\n```python\n# A simple structure for your research notes\nquestion = {\n    "signal": "cytokine",\n    "context": "your experimental system",\n    "evidence": []\n}\n```\n\nWhat part would you like to explore further?\n\n*This is a local demo response, not a model inference.*';
    const chunks = Array.from(text.matchAll(/[\s\S]{1,22}/g), (match) => match[0]);
    let index = 0;
    const tick = () => {
      if (terminal(saved.run.status)) return;
      if (index < chunks.length) {
        emit(store, saved, {
          type: 'message.delta',
          message_id: saved.run.assistant_message_id,
          delta: chunks[index++],
        });
        saved.timer = setTimeout(tick, 35);
      } else {
        emit(store, saved, {
          type: 'message.completed',
          message_id: saved.run.assistant_message_id,
          content: text,
        });
        finish(store, saved, 'completed');
      }
    };
    tick();
  }, 80);
}
