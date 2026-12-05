import { beforeEach, expect, it, vi } from 'vitest';
import { get } from 'svelte/store';
vi.mock('../../api/chats', () => ({ listChats: vi.fn() }));
import { listChats } from '../../api/chats';
import { history, loadHistory, resetHistory } from './chat-list-store';
import { searchHistory } from './chat-list-store';
beforeEach(() => {
  resetHistory();
  vi.clearAllMocks();
});
it('keeps newest query results when an older response arrives late', async () => {
  let first: (value: any) => void = () => {};
  vi.mocked(listChats)
    .mockReturnValueOnce(
      new Promise((resolve) => {
        first = resolve;
      }),
    )
    .mockResolvedValueOnce({ items: [], next_cursor: null });
  const old = loadHistory('old');
  await loadHistory('new');
  first({ items: [{ id: 'old' }], next_cursor: 'stale' });
  await old;
  expect(get(history).query).toBe('new');
  expect(get(history).items).toEqual([]);
});
it('debounces title searches and cancels scheduled work on account teardown', async () => {
  vi.useFakeTimers();
  try {
    vi.mocked(listChats).mockResolvedValue({ items: [], next_cursor: null });
    searchHistory('a');
    searchHistory('latest');
    await vi.advanceTimersByTimeAsync(249);
    expect(listChats).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(listChats).toHaveBeenCalledWith('latest', null, expect.any(AbortSignal));
    searchHistory('discarded');
    resetHistory();
    await vi.advanceTimersByTimeAsync(250);
    expect(listChats).toHaveBeenCalledTimes(1);
  } finally {
    vi.useRealTimers();
  }
});
it('deduplicates later pages and preserves rows after pagination failure', async () => {
  vi.mocked(listChats)
    .mockResolvedValueOnce({ items: [{ id: 'a' }] as any, next_cursor: 'next' })
    .mockResolvedValueOnce({ items: [{ id: 'a' }, { id: 'b' }] as any, next_cursor: 'last' })
    .mockRejectedValueOnce(new TypeError('offline'));
  await loadHistory();
  await loadHistory('', true);
  expect(get(history).items.map((x) => x.id)).toEqual(['a', 'b']);
  await loadHistory('', true);
  expect(get(history).items).toHaveLength(2);
  expect(get(history).error).toBeTruthy();
});
