# Data Model: Frontend and Contract Boundary

Status: design reviewed 2026-12-05, derived from [APIS](../../docs/APIS.md) and [spec.md](spec.md). These are browser representations and mock state, not production migrations. US1 introduces root executable schemas. The quoted constraint labels remain aligned with the existing tasks; the tables below clarify their scope.

## Contract baseline and examples

`ContractBaseline`: version, provisional/agreed status, source/schema/generator provenance, actual reviewer acknowledgments. `ContractExample`: operation/status/event variant, file, schema/scenario category, expected verdict, baseline version.

Constraints: **"one recorded baseline version"**; **"every declared HTTP operation/status/error and SSE event variant has positive and negative coverage"**. A semantic rejection can have a schema-valid error body. Missing examples, references, schemas, expected verdicts, or current generated output fail checks; incompatible changes require review.

## User and session

`User`: `id`, `username`, `display_name`. `SessionView`: `user`, `csrf_token`, `idle_expires_at`, `absolute_expires_at`. The opaque ID exists only in the HttpOnly cookie and server session store, never the JSON session view.

Constraints: **"30-minute idle timeout and eight-hour absolute timeout"**; **"CSRF tokens remain in memory"**; **"password bytes are preserved exactly"**. Cookie attributes and localhost exceptions remain those in APIS. Unknown session becomes authenticated/anonymous; expiry or successful logout clears private state. Failed logout stays unconfirmed.

## Model catalog

`Model`: `id`, `name`, `provider`, `available`, `context_window`, `capabilities.chat`, `capabilities.streaming`. `ModelCatalog`: `items`, `default_model_id`.

Constraints: **"context_window may be null"**; **"default_model_id may be null"**; **"a non-null default references an available authorized item"**. IDs are opaque exact identifiers. Unavailable saved selections require explicit replacement; active runs block changes.

## Chat and message pages

`Chat`: `id`, `title`, `model_id`, `version`, `active_run_id`, `created_at`, `updated_at`. A user owns many chats; a chat has ordered messages and at most one nonterminal run. Versions increment on mutations/terminal updates, not every delta.

Constraints: **"title is capped at 80 characters"**; **"active_run_id may be null"**; **"chat list limit defaults to 30, maximum 100"**; **"title query maximum is 100 characters"**; **"title search debounce is 250 ms"**. Sort by `updated_at DESC, id DESC`; cursors belong to the query. New chat remains unsaved until first send.

`Message`: `id`, `chat_id`, `sequence`, `client_message_id`, `role`, `content`, `status`, `model_id`, `run_id`, `last_event_seq`, `created_at`, `updated_at`.

Constraints: **"role is user or assistant"**; **"status is pending, streaming, complete, failed, or cancelled"**; **"client_message_id is a UUID for user messages and null for assistant messages"**; **"model_id, run_id, and last_event_seq are null for user messages"**; **"assistant last_event_seq starts at zero"**; **"message page limit defaults to 50, maximum 100"**. Accepted user messages are complete. Assistant snapshots include all effects through their watermark. Pages are ascending by sequence; older pages prepend without duplicate IDs.

## Submission identity and concurrency

`PendingAction`: stable idempotency key, client UUID, known chat ID, expected version, model ID, in-memory content, and acknowledgment state. Chat creation and turn submission use separate keys. Never persist credentials or draft/transcript content in browser storage.

Constraints: **"message content must contain non-whitespace text"**; **"message content maximum is 32,000 characters"**; **"idempotency retention is at least 24 hours"**. Authorize first, then resolve matching accepted retries before current version/active-run checks. Different content under one key conflicts. BFF enforces version/model matching and one active run, independent of UI guards.

The content limit above applies to the submitted **user text** in `SubmitTurn`, not to stored assistant output or the full transcript. Count Unicode code points consistently with the schema string limit; a browser UTF-16 code-unit count must not reject valid text earlier. Validate that input contains non-whitespace text without trimming or normalizing accepted content. Passwords likewise retain their exact submitted value.

## Run and events

`Run`: `id`, `chat_id`, `assistant_message_id`, `model_id`, `status`, `last_event_seq`, nullable `error`, UTC timestamps. One run pins one model and assistant response.

Constraints: **"run status is queued, running, cancelling, completed, failed, or cancelled"**; **"completed, failed, and cancelled are terminal"**; **"initial run deadline is 120 seconds"**. Completion can win a cancellation race; closing observation does not cancel work.

`RunEvent`: `run_id`, `seq`, `type`, event-specific APIS fields. Variants: `run.started`, `message.delta`, `message.completed`, `run.completed`, `run.failed`, `run.cancelled`.

Constraints: **"event sequences are contiguous and strictly increasing within a run"**; **"SSE id equals seq and event equals type"**; **"active events and terminal events for at least 24 hours are retained"**. Persist events, message effects, and watermarks atomically. Reconnect uses 1/2/4/8/16-second delays with jitter; fallback polling is every two seconds. Heartbeats/session checks occur at least every 15 seconds. A 1 MiB local frame-buffer cap triggers snapshot recovery when exceeded; it is a defensive client limit, not a new provider capability.

Retention means **all events while the run is active, followed by all of its events for at least 24 hours after termination**. It does not mean retaining only terminal event types. SSE `id` is a textual base-10 encoding of integer JSON `seq`; their values agree without treating the wire string as a JSON number. See [event design](contracts/events.md) for byte accounting and cursor recovery.

## Requiredness, types, and relationships

The named canonical response fields above are required unless explicitly described as nullable; omission is distinct from `null`. Model IDs, resource IDs, and cursors are opaque strings. Timestamps are ISO 8601 UTC strings. Schema/semantic validation must preserve the following relationships rather than infer them from visual state.

| Representation | Required values and nullable fields | Cross-field rule |
| --- | --- | --- |
| `SessionView` | `user`, `csrf_token`, both expiry timestamps | JSON contains no opaque cookie/session ID; the view never verifies its own authentication |
| `ModelCatalog` | `items` array and nullable `default_model_id`; model `context_window` may be null | Any selected/default ID must belong to the currently authorized catalog and be available for a new turn |
| `Chat` | Positive integer `version`; nullable `active_run_id`; exact selected `model_id` | Version reflects server mutations/terminal updates; a non-null active ID identifies this chat's nonterminal run |
| `UserMessage` | `role=user`, `status=complete`, UUID `client_message_id`; `model_id`, `run_id`, `last_event_seq` are null | Sequence is server-assigned and positive; pending optimistic rows are client state, not a different server user-message status |
| `AssistantMessage` | `role=assistant`; `client_message_id=null`; non-null `model_id`, `run_id`, integer `last_event_seq >= 0` | Its chat/run/model IDs match the accepted run, and content/status include all effects through its own watermark |
| `Run` | IDs, model, enum status, integer `last_event_seq >= 0`, required nullable `error` | Failed status carries a safe `{code, message}` error; other statuses carry null. Pinned model matches its assistant response |
| `ChatPage` / `MessagePage` | Required `items` and nullable `next_cursor` / `next_before` respectively | Cursors keep query/order scope; messages within a page remain ascending even when older pages are requested |
| `RunEvent` | `run_id`, positive integer `seq`, string `type`, discriminated event fields | Event/run/message identities agree; only the relevant assistant response receives the event |

Request-only fields such as `expected_version` and `client_message_id` identify an action; they never grant resource ownership or authorize a model. Reject unauthorized writable fields in mutations while allowing compatible additive optional response fields.

## State transitions

| State owner | Transitions | Invariants |
| --- | --- | --- |
| Browser session | unknown → authenticated/anonymous; authenticated → anonymous on expiry/401 or confirmed logout | Pending sign-in/logout are operation states. Failed logout stays unconfirmed; reauthentication never resubmits a turn |
| New conversation | unsaved draft → creating → saved chat; creating → uncertain on missing acknowledgment | A saved chat ID/URL is established before its first turn request. Failure before turn acceptance leaves a saved empty chat recoverable |
| Browser action | draft → submitting → accepted; submitting → uncertain/rejected; uncertain → accepted or intentional retry | An unchanged retry keeps its original body, expected version, client message ID, and idempotency key. New/edited actions get new identities |
| Server run | queued → running; queued/running → cancelling; queued/running/cancelling → failed; running/cancelling → completed; cancelling → cancelled | Exactly one terminal outcome. Terminal state cannot return to nonterminal. A completed result wins if committed before cancellation |
| Assistant message | pending → streaming → complete; reconcile to failed/cancelled if its run reaches that outcome | `message.completed` finalizes content but can precede the terminal run decision. Keep sending/model changes blocked until the **run** is terminal and preserve text if the authoritative outcome changes its label |
| Browser observation | attached → reconnecting → attached/disconnected; detached on route/account change | These are not server run statuses. Detachment does not request cancellation; Stop remains pending until a server outcome |

The pre-login context, successful login rotation, session restoration, valid-session logout, and absent/expired-session 204 behavior remain as defined in APIS. Protected 401 clears all account-scoped reads/subscriptions. For the provisional baseline, successful authenticated chat creation, model change, turn submission, and cancellation renew idle expiry within the absolute deadline. Reads, session/CSRF probes, status polls, and heartbeats do not; login rotates the context and logout revokes it. This makes the permitted user-activity policy concrete without adding a browser keepalive route. Include the policy in B00 agreement before live acceptance.

## Acceptance ordering and action equivalence

For a turn: authenticate/authorize the user and chat → find a scoped idempotency record → return its accepted result if the body matches → otherwise validate the new body/model/version/active-run policy → atomically commit the user message, assistant placeholder, run, and dispatch intent. Existing key plus changed body returns conflict. Concurrent identical-key requests resolve to one accepted result; a different action cannot append a second active turn.

Compare parsed request values deterministically: object member order and JSON transport whitespace are irrelevant; string content, array order, selected model, expected version, and client identity are significant. Auth/CSRF/request-ID headers are not body identity. Keep separate create-chat and submit-turn keys. If chat creation succeeded but a turn failed, retain that chat and retry only the intended turn rather than create another chat. Replayed acknowledgment metadata may be historical; merge by IDs and refetch current snapshots rather than replace a newer version.

## Client-only state and ownership

The selected frontend stories derive views from the canonical representations above. The following state remains private in browser memory and never becomes a new request field, authentication credential, or persistent transcript cache. These responsibilities refine the existing task modules; they introduce no new controller layer.

| Client concern | Owner and identity | Rule |
| --- | --- | --- |
| Authenticated lifecycle | `session-store.ts` / `session-lifecycle.ts`; current account lifecycle generation | Tag reads/actions with their originating generation. Identity reset invalidates old success/error/401 results before they can affect a new account |
| Active view | Route composition and `conversation-store.ts`; generation plus saved chat ID or local unsaved-view identity | A fresh New chat action creates a fresh local identity even at `/`. A late creation acknowledgment cannot steal another active view |
| Canonical saved state | `conversation-store.ts`; account + chat, then message/run IDs | Own saved chat version/model and message snapshots. Reject obsolete versions/watermarks unless a deliberate coordinated resynchronization replaces the base and observer together |
| Catalog and selection intent | `model-store.ts`; account catalog and current view | Derive saved selection from canonical chat metadata. Hold unsaved/pending choice separately and block Send until a saved-model mutation is resolved |
| Draft and pending action | `submission-controller.ts`; account + originating view/action | Keep text and separate create/turn identities in memory. Optimistic rows are client records reconciled with accepted IDs; they are not canonical pending `UserMessage` values |
| Applied turn state | `turn-state.ts` pure transitions over conversation-store state; chat + run + assistant message | One materialized state and applied contiguous cursor; the reducer returns the next state while effects/controllers do not append separate transcript copies |
| Observation effects | `run-controller.ts`; account/view/run subscription generation | Own reader, reconnect/poll timers, and cancellation request effects; read/dispatch reducer state rather than advancing a competing cursor |
| Reading position | `scroll-controller.ts`; transcript/view identity | Follow latest only when enabled; preserve reading position during older-page prepends and manual reading, releasing scheduled effects when the view detaches |

Route change aborts obsolete reads/readers and timers while accepted server work continues. Expiry, confirmed logout, or identity replacement additionally clears all previous-account maps, drafts, pending actions, catalog data, and CSRF. Full page reload does not promise persistence of unsent drafts or retry bodies; it recovers **accepted** work from saved server state without automatic resubmission.

If a new-chat acknowledgment arrives after navigation, transfer the originating draft/action to its saved chat identity and canonical address, update eligible history, and keep the current location. Replace the address only when that originating view remains active. This retains the saved-identity-before-turn invariant without applying stale navigation.

## Errors and evidence

`ApiError`: `error.code`, safe `message`, `request_id`, `retryable`. Pre-stream failures use HTTP JSON; generation failures after headers use `run.failed`. Neither exposes provider secrets or stack traces.

`AcceptanceRecord`: task/story IDs, actual commands/environment/baseline/build versions/results, browser screenshots, measurements, blockers, demo/live label. Write evidence under feature `validation/` only after checks execute; planning creates no passing evidence.
