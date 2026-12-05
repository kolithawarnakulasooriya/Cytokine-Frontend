import type { ApiErrorBody } from './types';
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public retryable = false,
    public requestId?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
export function serviceError(status: number, data: ApiErrorBody) {
  return new ApiError(
    status,
    data.error.code,
    data.error.message,
    data.error.retryable,
    data.error.request_id,
  );
}
export function errorMessage(error: unknown) {
  return error instanceof ApiError
    ? error.message
    : 'Unable to connect. Check your connection and retry.';
}
