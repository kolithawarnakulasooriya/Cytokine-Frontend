import { request, streamResponse } from './client';
import { validateRunResponse } from './generated/validators.js';
import type { Run } from './types';
export const getRun = (id: string, signal?: AbortSignal) =>
  request<{ run: Run }>(`/runs/${encodeURIComponent(id)}`, validateRunResponse, { signal });
export const cancelRun = (id: string) =>
  request<{ run: Run }>(`/runs/${encodeURIComponent(id)}/cancel`, validateRunResponse, {
    method: 'POST',
    body: {},
  });
export const runEvents = (id: string, after: number, signal: AbortSignal) =>
  streamResponse(`/runs/${encodeURIComponent(id)}/events?after=${after}`, signal);
