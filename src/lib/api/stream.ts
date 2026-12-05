import { validateRunEvent } from './generated/validators.js';
export type EventEnvelope = { run_id: string; seq: number; type: string; [key: string]: any };
const known = new Set([
  'run.started',
  'message.delta',
  'message.completed',
  'run.completed',
  'run.failed',
  'run.cancelled',
]);
const encoder = new TextEncoder();
export const maxFrameBytes = 1_048_576;
function decode(frame: string): EventEnvelope | null {
  frame = frame.replace(/^\uFEFF/, '');
  let id = '',
    event = 'message';
  const data: string[] = [];
  for (const line of frame.split(/\r\n|\n|\r/)) {
    if (!line || line.startsWith(':')) continue;
    const at = line.indexOf(':');
    const field = at < 0 ? line : line.slice(0, at);
    const value = at < 0 ? '' : line.slice(at + 1).replace(/^ /, '');
    if (field === 'id') id = value;
    if (field === 'event') event = value;
    if (field === 'data') data.push(value);
  }
  if (!data.length) return null;
  let value: EventEnvelope;
  try {
    value = JSON.parse(data.join('\n'));
  } catch {
    throw new Error('Malformed stream JSON');
  }
  if (
    !value ||
    typeof value.run_id !== 'string' ||
    !value.run_id ||
    !Number.isSafeInteger(value.seq) ||
    value.seq < 1 ||
    typeof value.type !== 'string' ||
    !value.type ||
    id !== String(value.seq) ||
    event !== value.type
  )
    throw new Error('Invalid stream envelope');
  if (known.has(value.type) && !validateRunEvent(value)) throw new Error('Invalid stream event');
  return value;
}
export async function* parseEvents(response: Response): AsyncGenerator<EventEnvelope> {
  if (!response.body) throw new Error('Missing response body');
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  let buffer = '';
  let pendingBytes = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      pendingBytes += value?.byteLength ?? 0;
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      for (;;) {
        const match = /\r\n\r\n|\n\n|\r\r/.exec(buffer);
        if (!match) break;
        const end = match.index + match[0].length;
        const frameBytes = encoder.encode(buffer.slice(0, end)).length;
        if (frameBytes > maxFrameBytes) throw new Error('Stream frame exceeds 1 MiB');
        const event = decode(buffer.slice(0, match.index));
        buffer = buffer.slice(end);
        pendingBytes -= frameBytes;
        if (event) yield event;
      }
      if (pendingBytes > maxFrameBytes) throw new Error('Stream frame exceeds 1 MiB');
      if (done) {
        if (buffer.trim() && !buffer.startsWith(':')) throw new Error('Incomplete stream frame');
        break;
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
