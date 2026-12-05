import type { SavedRun, Store } from './store';
import { terminal } from './store';
import { emit } from './events';
import { finish } from './worker';
export function cancelMockRun(store: Store, saved: SavedRun) {
  if (store.faults.cancelRace && !terminal(saved.run.status)) {
    if (saved.run.status === 'queued') {
      saved.run.status = 'running';
      emit(store, saved, { type: 'run.started' });
    }
    const message = store.chats
      .get(saved.run.chat_id)!
      .messages.find((row) => row.id === saved.run.assistant_message_id)!;
    emit(store, saved, {
      type: 'message.completed',
      message_id: message.id,
      content: message.content || 'The local demo response completed before Stop was accepted.',
    });
    finish(store, saved, 'completed');
  } else finish(store, saved, 'cancelled');
  return { run: saved.run };
}
