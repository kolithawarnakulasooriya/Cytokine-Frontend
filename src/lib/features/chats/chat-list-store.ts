import { writable, get } from 'svelte/store';
import { listChats } from '../../api/chats';
import { errorMessage } from '../../api/errors';
import { registerPrivateCleanup } from '../auth/session-store';
import type { Chat } from '../../api/types';
const initial = () => ({
  items: [] as Chat[],
  query: '',
  cursor: null as string | null,
  loading: false,
  loadingMore: false,
  error: '',
  loaded: false,
});
export const history = writable(initial());
let generation = 0;
let controller: AbortController | undefined;
let debounce: ReturnType<typeof setTimeout>;
export function resetHistory() {
  generation++;
  controller?.abort();
  clearTimeout(debounce);
  history.set(initial());
}
registerPrivateCleanup(resetHistory);
export async function loadHistory(query = get(history).query, more = false) {
  if (more && (get(history).loadingMore || !get(history).cursor)) return;
  const request = ++generation;
  controller?.abort();
  controller = new AbortController();
  const cursor = more ? get(history).cursor : null;
  history.update((value) => ({
    ...value,
    query,
    loading: !more,
    loadingMore: more,
    error: '',
    ...(!more && value.query !== query ? { items: [], cursor: null } : {}),
  }));
  try {
    const page = await listChats(query, cursor, controller.signal);
    if (request !== generation) return;
    history.update((value) => ({
      ...value,
      items: [
        ...new Map(
          [...(more ? value.items : []), ...page.items].map((row) => [row.id, row]),
        ).values(),
      ],
      cursor: page.next_cursor,
      loading: false,
      loadingMore: false,
      loaded: true,
    }));
  } catch (error) {
    if (request === generation)
      history.update((value) => ({
        ...value,
        loading: false,
        loadingMore: false,
        error: errorMessage(error),
      }));
  }
}
export function searchHistory(query: string) {
  clearTimeout(debounce);
  generation++;
  controller?.abort();
  history.update((value) => ({ ...value, query, loading: true, error: '' }));
  debounce = setTimeout(() => void loadHistory(query), 250);
}
