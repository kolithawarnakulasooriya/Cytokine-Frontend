import type { IncomingMessage, ServerResponse } from 'node:http';
import type { SavedRun, Store, Session } from './store';
import { terminal, timestamp } from './store';
import { authenticated, sessionFor } from './sessions';
import { deny } from './http';

export function emit(store: Store, saved: SavedRun, input: Record<string, unknown>) {
  const event = { ...input, run_id: saved.run.id, seq: ++saved.run.last_event_seq };
  const chat = store.chats.get(saved.run.chat_id)!;
  const message = chat.messages.find((item) => item.id === saved.run.assistant_message_id)!;
  message.last_event_seq = event.seq;
  message.updated_at = timestamp(store);
  if (input.type === 'message.delta') {
    message.content += String(input.delta);
    message.status = 'streaming';
  }
  if (input.type === 'message.completed') {
    message.content = String(input.content);
    message.status = 'complete';
  }
  if (input.type === 'run.failed') message.status = 'failed';
  if (input.type === 'run.cancelled') message.status = 'cancelled';
  saved.run.updated_at = timestamp(store);
  saved.events.push(event);
  const encoded = encode(event);
  for (const res of saved.subscribers) {
    if (store.faults.streamEof) {
      res.end();
      continue;
    }
    if (store.faults.streamGap && event.seq === 2) continue;
    res.write(store.faults.streamMalformed ? 'data: invalid\n\n' : encoded);
    if (store.faults.streamDuplicate) res.write(encoded);
    if (terminal(saved.run.status)) res.end();
  }
}
export const encode = (event: Record<string, any>) =>
  `id: ${event.seq}\nevent: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
export function subscribe(
  store: Store,
  saved: SavedRun,
  session: Session,
  req: IncomingMessage,
  res: ServerResponse,
  url: URL,
) {
  const query = url.searchParams.get('after');
  const header = req.headers['last-event-id'];
  const raw = query ?? header ?? '0';
  if (
    typeof raw !== 'string' ||
    !/^\d+$/.test(raw) ||
    (query !== null && header !== undefined && query !== header)
  )
    deny(400, 'INVALID_EVENT_CURSOR', 'Invalid event cursor.');
  const after = Number(raw);
  if (!Number.isSafeInteger(after) || after > saved.run.last_event_seq)
    deny(400, 'INVALID_EVENT_CURSOR', 'Invalid event cursor.');
  if (
    store.faults.replayExpired ||
    (saved.terminalAt !== undefined && store.now() - saved.terminalAt > 24 * 60 * 60_000)
  )
    deny(410, 'EVENTS_EXPIRED', 'Refresh the conversation snapshot.');
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();
  for (const event of saved.events) if (event.seq > after) res.write(encode(event));
  if (terminal(saved.run.status)) {
    res.end();
    return;
  }
  saved.subscribers.add(res);
  const heartbeat = setInterval(() => {
    try {
      const current = authenticated(sessionFor(store, req));
      if (current.id !== session.id) throw Error();
      res.write(': heartbeat\n\n');
    } catch {
      res.end();
    }
  }, 15_000);
  res.on('close', () => {
    clearInterval(heartbeat);
    saved.subscribers.delete(res);
  });
}
