import type { IncomingMessage, ServerResponse } from 'node:http';
import { randomUUID } from 'node:crypto';
import type { ApiErrorBody } from '../../src/lib/api/types';
export class HttpError extends Error {
  constructor(
    public status: number,
    public code: ApiErrorBody['error']['code'],
    message: string,
    public retryable = false,
  ) {
    super(message);
  }
}
export function deny(status: number, code: ApiErrorBody['error']['code'], message: string): never {
  throw new HttpError(status, code, message);
}
export function json(res: ServerResponse, status: number, value?: unknown) {
  res.statusCode = status;
  if (status === 204) return res.end();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(value));
}
export async function body(req: IncomingMessage): Promise<unknown> {
  if (!req.headers['content-type']?.startsWith('application/json'))
    deny(400, 'INVALID_REQUEST', 'JSON is required.');
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 1_048_576) deny(422, 'VALIDATION_ERROR', 'Request is too large.');
    chunks.push(Buffer.from(chunk));
  }
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks));
    return JSON.parse(text);
  } catch {
    return deny(400, 'INVALID_REQUEST', 'Invalid JSON.');
  }
}
export function validated<T>(value: unknown, validate: (value: unknown) => boolean): T {
  if (!validate(value)) deny(422, 'VALIDATION_ERROR', 'Check the submitted fields.');
  return value as T;
}
export function failure(res: ServerResponse, error: unknown) {
  if (res.headersSent) {
    res.end();
    return;
  }
  const safe =
    error instanceof HttpError
      ? error
      : new HttpError(503, 'SERVICE_UNAVAILABLE', 'The service is temporarily unavailable.', true);
  if (safe.status === 429) res.setHeader('Retry-After', '60');
  json(res, safe.status, {
    error: {
      code: safe.code,
      message: safe.message,
      retryable: safe.retryable,
      request_id: String(res.getHeader('X-Request-ID') ?? randomUUID()),
    },
  });
}
