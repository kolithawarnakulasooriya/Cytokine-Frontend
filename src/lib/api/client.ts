import { validateApiError, validateCsrfResponse } from './generated/validators.js';
import { ApiError, serviceError } from './errors';
import type { ApiErrorBody } from './types';

let csrf = '';
let epoch = 0;
let unauthorized = () => {};
export const accountEpoch = () => epoch;
export function configureSession(token: string, onUnauthorized = unauthorized) {
  csrf = token;
  unauthorized = onUnauthorized;
}
export function invalidateSession() {
  epoch++;
  csrf = '';
}
export async function request<T>(
  path: string,
  validate: ((value: unknown) => boolean) | null,
  options: {
    method?: string;
    body?: unknown;
    key?: string;
    signal?: AbortSignal;
    allowAnonymous?: boolean;
  } = {},
): Promise<T> {
  const generation = epoch;
  const response = await fetch(`/api/v1${path}`, {
    method: options.method ?? 'GET',
    credentials: 'include',
    cache: 'no-store',
    signal: options.signal,
    headers: {
      Accept: 'application/json',
      ...(options.body !== undefined
        ? { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }
        : {}),
      ...(options.key ? { 'Idempotency-Key': options.key } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  if (generation !== epoch) throw new DOMException('Account changed', 'AbortError');
  if (response.status === 401 && !options.allowAnonymous) unauthorized();
  if (response.status === 204 && response.ok) return undefined as T;
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError(
      response.status,
      'INVALID_RESPONSE',
      'The service returned an invalid response.',
    );
  }
  if (generation !== epoch) throw new DOMException('Account changed', 'AbortError');
  if (!response.ok) {
    if (validateApiError(data)) {
      const safe = data as ApiErrorBody;
      if (
        response.status === 403 &&
        safe.error.code === 'CSRF_INVALID' &&
        options.body !== undefined
      ) {
        // Refresh verification context for the next intentional action; never replay a mutation.
        try {
          const fresh = await request<{ csrf_token: string }>('/auth/csrf', validateCsrfResponse, {
            allowAnonymous: true,
          });
          if (generation === epoch) csrf = fresh.csrf_token;
        } catch {
          /* Preserve the original rejection. */
        }
      }
      throw serviceError(response.status, safe);
    }
    throw new ApiError(
      response.status,
      'INVALID_RESPONSE',
      'The service could not complete the request.',
    );
  }
  if (validate && !validate(data))
    throw new ApiError(502, 'INVALID_RESPONSE', 'The service returned an incompatible response.');
  return data as T;
}
export async function streamResponse(path: string, signal: AbortSignal) {
  const generation = epoch;
  const response = await fetch(`/api/v1${path}`, {
    credentials: 'include',
    cache: 'no-store',
    signal,
    headers: { Accept: 'text/event-stream' },
  });
  if (generation !== epoch) throw new DOMException('Account changed', 'AbortError');
  if (response.status === 401) unauthorized();
  if (!response.ok)
    throw new ApiError(
      response.status,
      'STREAM_INTERRUPTED',
      'The response stream was interrupted.',
      true,
    );
  if (!response.headers.get('content-type')?.includes('text/event-stream'))
    throw new ApiError(502, 'INVALID_RESPONSE', 'Expected an event stream.');
  return response;
}
