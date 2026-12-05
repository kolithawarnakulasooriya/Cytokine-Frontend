import { expect, it } from 'vitest';
import { parseEvents } from './stream';
import { readFileSync } from 'node:fs';

function response(text: string, size = 1) {
  const bytes = new TextEncoder().encode(text);
  return new Response(
    new ReadableStream({
      start(controller) {
        for (let i = 0; i < bytes.length; i += size) controller.enqueue(bytes.slice(i, i + size));
        controller.close();
      },
    }),
  );
}
it('decodes split UTF-8, comments, CRLF and multiline JSON', async () => {
  const payload = { type: 'message.delta', seq: 1, run_id: 'r', message_id: 'm', delta: '你好 🧬' };
  const text = `: heartbeat\r\n\r\nid: 1\r\nevent: message.delta\r\ndata: ${JSON.stringify(payload)}\r\n\r\n`;
  const events = [];
  for await (const event of parseEvents(response(text))) events.push(event);
  expect(events).toEqual([payload]);
});
it('rejects malformed, mismatched and oversized unfinished frames', async () => {
  for (const text of [
    'id: 1\nevent: run.started\ndata: {}\n\n',
    'id: 2\nevent: run.started\ndata: {"run_id":"r","seq":1,"type":"run.started"}\n\n',
    'data: ' + '🧬'.repeat(270_000),
  ]) {
    await expect(async () => {
      for await (const event of parseEvents(response(text, 65536))) void event;
    }).rejects.toThrow();
  }
});
it('limits frames rather than aggregate chunks and permits optional unknown events', async () => {
  const frame =
    'id: 1\nevent: optional.metric\ndata: {"run_id":"r","seq":1,"type":"optional.metric"}\n\n';
  let count = 0;
  for await (const event of parseEvents(response(frame.repeat(15000), 2_000_000))) {
    expect(event.seq).toBe(1);
    count++;
  }
  expect(count).toBe(15000);
});
it('joins multiline data, ignores empty frames, detects incomplete EOF and missing bodies', async () => {
  const frame =
    ': heartbeat\n\nignored: field\n\nid: 1\nevent: run.started\ndata: {"type":"run.started",\ndata: "run_id":"r","seq":1}\n\n';
  const results = [];
  for await (const event of parseEvents(response(frame, 3))) results.push(event);
  expect(results).toHaveLength(1);
  for (const res of [
    new Response(null),
    response('data: unfinished'),
    response('id: 1\nevent: x\ndata: nope\n\n'),
  ])
    await expect(async () => {
      for await (const event of parseEvents(res)) void event;
    }).rejects.toThrow();
});
it('validates every canonical known event fixture and includes undecoded UTF-8 bytes in the frame bound', async () => {
  const names = [
    'run.started',
    'message.delta',
    'message.completed',
    'run.completed',
    'run.failed',
    'run.cancelled',
  ];
  for (const name of names) {
    const value = JSON.parse(readFileSync(`contracts/examples/event.${name}.valid.json`, 'utf8'));
    const text = `id: ${value.seq}\nevent: ${value.type}\ndata: ${JSON.stringify(value)}\n\n`;
    const values = [];
    for await (const event of parseEvents(response(text, 5))) values.push(event);
    expect(values).toEqual([value]);
  }
  const raw = new Uint8Array(1_048_577).fill(97);
  raw[raw.length - 2] = 0xe2;
  raw[raw.length - 1] = 0x82;
  const partialResponse = new Response(
    new ReadableStream({
      start(controller) {
        controller.enqueue(raw);
        controller.close();
      },
    }),
  );
  await expect(async () => {
    for await (const event of parseEvents(partialResponse)) void event;
  }).rejects.toThrow('1 MiB');
});
