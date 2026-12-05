# US4 — Conversation history

Each local test account starts with 38 owned conversations. Browser tests load more than 30 rows, search titles, open/refresh saved URLs, show unavailable routes, and close the mobile drawer after selection. Unit tests exercise 250-ms debounce, reversed response order, page deduplication, preserved earlier rows after errors, and account teardown.

Saved reads validate required nullable cursors and ascending message order. Opening a conversation never starts generation. New chat remains unsaved until first send. Unavailable foreign resources return 404 without metadata; live database/ownership proof remains pending.

See [checks](validation-results.json), [auth evidence](us3.md), and [live blockers](live.md). The suite creates additional throwaway chats, so total history rows may exceed the initial seed count.
