import type { IncomingMessage } from 'node:http';
import type { Store } from './store';
import { deny } from './http';
export function canonical(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  return `{${Object.entries(value)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`)
    .join(',')}}`;
}
export function action(
  store: Store,
  req: IncomingMessage,
  scope: string,
  input: unknown,
  create: () => { status: number; value: unknown },
) {
  const key = req.headers['idempotency-key'];
  if (typeof key !== 'string' || !key || key.length > 200)
    deny(400, 'INVALID_REQUEST', 'An action identity is required.');
  const id = `${scope}:${key}`;
  const before = store.idempotency.get(id);
  const encoded = canonical(input);
  if (before && store.now() - before.created < 24 * 60 * 60_000) {
    if (before.body !== encoded)
      deny(409, 'IDEMPOTENCY_CONFLICT', 'The action identity was already used.');
    return { status: before.status, value: structuredClone(before.value) };
  }
  const result = create();
  store.idempotency.set(id, { body: encoded, ...structuredClone(result), created: store.now() });
  return result;
}
