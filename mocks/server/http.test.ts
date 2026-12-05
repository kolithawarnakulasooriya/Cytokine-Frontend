import { expect, it } from 'vitest';
import { Readable } from 'node:stream';
import type { IncomingMessage } from 'node:http';
import { body } from './http';
function request(chunks: Buffer[]) {
  return Object.assign(Readable.from(chunks), {
    headers: { 'content-type': 'application/json' },
  }) as unknown as IncomingMessage;
}
it('preserves password/message Unicode when a network chunk splits a UTF-8 character', async () => {
  const value = { password: ' unchanged 🧬 你好 ', content: 'Research 🧬' };
  const encoded = Buffer.from(JSON.stringify(value));
  const split = encoded.indexOf(Buffer.from('🧬')) + 1;
  expect(await body(request([encoded.subarray(0, split), encoded.subarray(split)]))).toEqual(value);
});
it('rejects invalid UTF-8 and bounds the JSON request body', async () => {
  const malformed = Buffer.concat([
    Buffer.from('{"content":"'),
    Buffer.from([255]),
    Buffer.from('"}'),
  ]);
  await expect(body(request([malformed]))).rejects.toMatchObject({ status: 400 });
  await expect(body(request([Buffer.alloc(1_048_577)]))).rejects.toMatchObject({ status: 422 });
});
