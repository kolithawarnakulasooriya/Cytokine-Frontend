import type { Store, SavedChat } from './store';
import { deny } from './http';
export function ownedChat(store: Store, userId: string, id: string): SavedChat {
  const item = store.chats.get(id);
  if (!item || item.owner !== userId)
    deny(404, 'RESOURCE_NOT_FOUND', 'Conversation is unavailable.');
  return item;
}
export function limit(url: URL, fallback: number) {
  const raw = url.searchParams.get('limit');
  const value = raw === null ? fallback : Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > 100)
    deny(422, 'VALIDATION_ERROR', 'Invalid page size.');
  return value;
}
export function listChats(store: Store, userId: string, url: URL) {
  const q = url.searchParams.get('q') ?? '';
  if ([...q].length > 100) deny(422, 'VALIDATION_ERROR', 'Search is too long.');
  const size = limit(url, 30);
  if (store.faults.emptyHistory) return { items: [], next_cursor: null };
  let offset = 0;
  const cursor = url.searchParams.get('cursor');
  if (cursor) {
    try {
      const decoded = JSON.parse(Buffer.from(cursor, 'base64url').toString());
      if (
        decoded.q !== q ||
        decoded.owner !== userId ||
        !Number.isInteger(decoded.offset) ||
        decoded.offset < 0
      )
        throw Error();
      offset = decoded.offset;
    } catch {
      deny(400, 'INVALID_REQUEST', 'Invalid page cursor.');
    }
  }
  const rows = [...store.chats.values()]
    .filter((row) => row.owner === userId && row.chat.title.toLowerCase().includes(q.toLowerCase()))
    .map((row) => row.chat)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at) || b.id.localeCompare(a.id));
  return {
    items: rows.slice(offset, offset + size),
    next_cursor:
      offset + size < rows.length
        ? Buffer.from(JSON.stringify({ q, owner: userId, offset: offset + size })).toString(
            'base64url',
          )
        : null,
  };
}
export function listMessages(saved: SavedChat, url: URL) {
  const size = limit(url, 50);
  const raw = url.searchParams.get('before');
  let before = Infinity;
  if (raw) {
    try {
      const data = JSON.parse(Buffer.from(raw, 'base64url').toString());
      if (data.chat !== saved.chat.id || !Number.isInteger(data.sequence) || data.sequence < 1)
        throw Error();
      before = data.sequence;
    } catch {
      deny(400, 'INVALID_REQUEST', 'Invalid message cursor.');
    }
  }
  const rows = saved.messages.filter((row) => row.sequence < before);
  const items = rows.slice(-size);
  return {
    items,
    next_before:
      rows.length > size
        ? Buffer.from(
            JSON.stringify({ chat: saved.chat.id, sequence: items[0].sequence }),
          ).toString('base64url')
        : null,
  };
}
