# Frontend UI Composition Contract

Status: Phase 1 design, 2026-12-05. Scope: [roadmap §3](../../../docs/TASKS.md#3-first-iteration-frontend-delivery), US2–US6, selected T024–T093. This specifies internal composition for the planned frontend, not implemented components or new network routes.

## Sources and boundaries

Consume canonical payload types from the future generated baseline in `src/lib/api/generated/`; use [HTTP](http.md), [events](events.md), and [data model](../data-model.md) for wire semantics. UI-only state derives from them and must not redefine server messages, authorization, model policy, or run outcomes.

Presentation components receive view state and dispatch intent. API adapters decode responses; feature stores/controllers decide state and side effects. Components do not construct idempotency keys, advance replay cursors, choose private endpoints, or maintain a second writable transcript.

## Internal interfaces by frontend story

Paths below are relative to `src/lib/`. View/action names describe responsibilities, not an additional schema or required framework abstraction.

| Story / existing component boundary | Inputs / view state | Intents and owning module | Required presentations |
| --- | --- | --- | --- |
| US2: `components/layout/AppShell.svelte`, `SidebarDrawer.svelte` | Route/view identity, theme, drawer state, session readiness, development-only demo indicator | Open/dismiss drawer belongs to shell; theme preference to `features/theme/theme-store.ts`; identity to auth lifecycle | Bootstrap/loading, ready shell, explicit demo label; no private rows while identity is unknown |
| US3: `features/auth/SignInForm.svelte`, `components/layout/UserMenu.svelte` | Form-local username/password, pending/error category; authenticated display identity/expiry; logout result | Submit/retry through `api/auth.ts` and `features/auth/session-store.ts`; restore/return path/account cleanup through `session-lifecycle.ts` | Generic credential failure, throttling, network retry, expired session, pending and unconfirmed logout; exact password retained only in transient form memory |
| US4: `features/chats/ChatHistory.svelte`, `ChatHistoryItem.svelte` | Ordered owned rows, active ID, query, cursor, initial/refresh/load-more state | Search/load-more to `chat-list-store.ts`; new/open-chat intent to route composition | Initial loading, empty account, no matches, initial/pagination error and retry; retain earlier rows after a later-page failure |
| US4: `features/chat/ConversationView.svelte` | Unsaved view or saved chat/message snapshot, older cursor, current view/request generation | `conversation-store.ts` owns abortable reads and accepted canonical snapshots; routes select context | Loading, unavailable, retryable error, blank unsaved view, read-ready transcript; no generation merely from opening a route |
| US5: `features/models/ModelSelector.svelte` | Account catalog, derived saved/default selection, local choice intent, unavailable selection, update pending, active-run lock | Choose/retry to `model-store.ts`; saved PATCH goes through `api/chats.ts` and publishes canonical metadata to the conversation store | Loading, empty/error/retry, unavailable saved choice, conflict, keyboard selection, disabled during model update or nonterminal run |
| US6: `features/chat/MessageComposer.svelte` | View-local draft/code-point count, model readiness, action status, authoritative run status | Edit/submit/retry to `submission-controller.ts`; Stop to `run-controller.ts` | Blank/oversized/model-less guards; pending/uncertain/rejected action; queued/running/cancelling; stopping until terminal acknowledgment |
| US6: `features/chat/MessageList.svelte`, `MessageContent.svelte`, `CodeBlock.svelte` | Canonical ordered message views, partial/terminal labels, recorded model, older-page state, reading position | `turn-state.ts` returns transitions; `scroll-controller.ts` owns following/position; copy is an inert UI action | Incremental content, safe Markdown/code, failed/cancelled partial text, contained code scrolling, older-page retry, jump-to-latest |
| US6: `features/chat/ChatPage.svelte` and thin route pages | Composed auth/chat/catalog/action/run/observation state for the current view | Compose existing stores/controllers; active navigation stays in route composition | Matching-chat updates, reconnecting/disconnected feedback, no forced completion on EOF and no active-run unlock on content completion alone |

## One owner for each mutable concern

`conversation-store.ts` holds canonical saved metadata/messages and materialized run state. The pure reducer returns its next turn state; it is not a second store. Model selection derives from the saved metadata while the model store holds the catalog and pending/unsaved choice intent. Submission owns immutable action identities and bodies. Run observation owns its reader/timers and dispatches reducer actions rather than changing text independently.

Key private state to the authenticated lifecycle generation plus saved chat ID or local unsaved-view identity. A fresh New chat action has a fresh identity even if the pathname remains `/`. An optimistic row reconciles through its client action/message identity and accepted server IDs, never array position or matching text.

Keep the applied cursor with the materialized assistant state. A stale snapshot cannot regress newer content merely because its chat version is unchanged; watermarks matter independently of chat versions. An explicit resynchronization may replace the base snapshot only while resetting the observer/cursor coherently, as specified in the event contract.

## Routing, mutation, and teardown

- Bootstrap identity before private features. A restoration network failure stays an unknown/error state with retry; it does not prove anonymous identity or revoke a valid server session. Protected 401 applies only if its originating lifecycle generation is still current.
- Resolve a saved chat identity/canonical address before the first turn. Replace the active route only if the originating unsaved view remains current. A late create/turn acknowledgment may update its own chat/history in the same account, but cannot move a reader back from another conversation.
- Disable Send during an unresolved submission, saved-model update, or nonterminal run, as well as for invalid input or unavailable selection. Reconnect/EOF is observation state, not permission to submit again. An intentional unchanged retry uses the original action.
- Navigation releases obsolete reads, readers, retry/poll timers, and scheduled view effects without cancelling accepted server work. Return to the chat restores snapshots/observation; it does not start generation.
- Expiry, confirmed logout, or account replacement invalidates the entire previous account generation and clears private state. Late successes, errors, and 401 responses from that generation have no authority over a newly authenticated account.
- Full reload recovers accepted server work; unsent drafts and unacknowledged in-memory retry bodies are not promised durable browser storage. A mock-process restart resets its in-memory data and cannot demonstrate production restart recovery.

## Accessibility and presentation

Support labeled controls, visible keyboard focus, readable contrast, reduced motion, and 360/768/1440px layouts. Drawer dismissal restores trigger focus; selecting a conversation closes the drawer and moves focus meaningfully into the selected view. Expose model focus/selection/disabled state and inline error associations.

Announce asynchronous state changes and final outcomes without treating every token as an alert. Retain user-controlled reading position and make jump-to-latest explicit. Render raw HTML/remote embeds as disallowed content, sanitize link destinations, and keep generated code inert. Include no controls for deferred uploads, tools, RAG, or comparison features.

## Acceptance mapping

T024–T035 validate the controlled shell, not cookie login. T036–T045 validate real HTTP mock-cookie behavior without generation. T046–T055 validate seeded history/read snapshots; T056–T064 validate selection with controlled run states. T065–T083 join these into a streamed-turn demo. T084–T088 establish local quality evidence; T089–T093 retain actual-service and release obligations. See [quickstart](../quickstart.md) for navigation/account/race scenarios.
