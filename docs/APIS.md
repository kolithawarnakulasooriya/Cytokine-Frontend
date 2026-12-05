# Cytokine Browser API Contracts

Status: executable provisional baseline `0.1.0-provisional.1`, 2026-12-05. All 14 routes and six event variants are implemented by the local HTTP mock and consumed by generated frontend validators/types. Actual BFF agreement and live conformance remain pending. See [contract workflow](CONTRACT_WORKFLOW.md) and [Architecture](Architecture.md).

## 1. Reference mapping and transport

The inspected OpenWebUI frontend uses `/api/v1/auths/signin`, `/api/v1/auths/`, `/api/v1/chats/`, `/api/v1/chats/new`, `/api/models`, and `/api/chat/completions`. Its API modules pass bearer tokens, and some auth calls also include cookies. Cytokine deliberately defines a smaller cookie-only browser contract; the routes below are not drop-in OpenWebUI endpoints.

- Browser base path: `/api/v1`, relative to the application origin in development and production.
- Use JSON with UTF-8, `snake_case` fields, opaque string IDs, and ISO 8601 UTC timestamps. UUID-looking examples do not authorize client inference about ID structure.
- Send `credentials: 'include'` on requests. No browser `Authorization` header or readable authentication token is required.
- JSON mutations require `Content-Type: application/json` and `X-CSRF-Token`. Do not put secrets or tokens in URLs.
- Private responses use `Cache-Control: no-store`. Expose `X-Request-ID` for support; redact sensitive error details.
- The server applies session, tenant/owner, model, and resource authorization to every relevant route. A foreign or nonexistent resource returns 404 to avoid resource enumeration.

## 2. Endpoint inventory

All paths in this table are relative to `/api/v1`. In v0.1, resource access is owner-only; membership-based access is reserved for a later sharing contract.

| Method | Path                                            | Access                      | Success    | Purpose                                                    |
| ------ | ----------------------------------------------- | --------------------------- | ---------- | ---------------------------------------------------------- |
| GET    | `/auth/csrf`                                    | Anonymous or authenticated  | 200        | Establish pre-login context if needed; return a CSRF token |
| POST   | `/auth/login`                                   | Pre-login CSRF context      | 200        | Authenticate username/password and rotate the session      |
| GET    | `/auth/session`                                 | Authenticated               | 200        | Restore user identity, expiry, and CSRF token              |
| POST   | `/auth/logout`                                  | Session + CSRF when present | 204        | Revoke the current session and expire its cookie           |
| GET    | `/models`                                       | Authenticated               | 200        | List authorized, browser-usable models                     |
| GET    | `/chats?limit=30&cursor=...&q=...`              | Authenticated               | 200        | Paginated title search and chat history                    |
| POST   | `/chats`                                        | Authenticated + CSRF        | 201        | Create a saved conversation                                |
| GET    | `/chats/{chat_id}`                              | Owner                       | 200        | Retrieve chat metadata and active run ID                   |
| PATCH  | `/chats/{chat_id}`                              | Owner + CSRF                | 200        | Change the model for future turns                          |
| GET    | `/chats/{chat_id}/messages?limit=50&before=...` | Owner                       | 200        | Retrieve the latest or older message page                  |
| POST   | `/chats/{chat_id}/messages`                     | Owner + CSRF                | 202        | Persist a turn and schedule generation                     |
| GET    | `/runs/{run_id}`                                | Owner                       | 200        | Retrieve authoritative run status                          |
| GET    | `/runs/{run_id}/events?after=0`                 | Owner                       | 200 stream | Subscribe/replay SSE events                                |
| POST   | `/runs/{run_id}/cancel`                         | Owner + CSRF                | 202        | Request cancellation or return an existing terminal result |

Signup, password reset, chat sharing, archive/delete/rename, file upload, retrieval, and approvals are outside v0.1. They must not appear as working UI controls.

## 3. Cookie session and CSRF

Production session cookie:

```http
Set-Cookie: __Host-cytokine_session=<opaque-id>; Path=/; HttpOnly; Secure; SameSite=Lax
```

Do not set `Domain`. Store the session record server-side; issue a fresh unpredictable identifier after authentication and privilege changes. Initial policy: 30-minute idle timeout and eight-hour absolute timeout, enforced by the BFF. User activity may renew idle expiry within the absolute limit; background polling and SSE heartbeats do not renew it. The response exposes effective expiry times. These are design defaults, not existing configuration.

For HTTP localhost only, the mock uses `cytokine_session` without `Secure`; keep `HttpOnly`, `SameSite=Lax`, and `Path=/`. Production startup must reject that development configuration. Test the production cookie over HTTPS before release.

### Login sequence

1. `GET /auth/csrf` returns `{ "csrf_token": "<token>" }`. If no valid session context exists, the server sets a short-lived anonymous session cookie. If an authenticated session exists, this request preserves it.
2. `POST /auth/login` sends that token in `X-CSRF-Token` with the following body:

   ```json
   { "username": "analyst", "password": "<user-entered-password>" }
   ```

3. The server validates the allowed request origin and token, authenticates credentials, revokes the anonymous/previous context, rotates session and CSRF identifiers, and returns:

   ```json
   {
     "user": { "id": "usr-01", "username": "analyst", "display_name": "Analyst" },
     "csrf_token": "<rotated-token>",
     "idle_expires_at": "2026-12-04T19:30:00Z",
     "absolute_expires_at": "2026-12-05T03:00:00Z"
   }
   ```

`GET /auth/session` returns the same shape for an authenticated session and 401 otherwise. Keep the CSRF token in memory. Authentication credentials and session identifiers never appear in JSON responses, browser storage, analytics, or logs. The CSRF token is not an authentication credential.

Username login is required; do not silently substitute OpenWebUI's email field. Trim surrounding username whitespace, preserve password bytes exactly, and let the backend own username normalization and account provisioning policy. Disable self-registration for v0.1. The backend uses established password hashing/authentication tooling and rate limits login attempts; the frontend does not implement hashing or maintain a user database.

Every mutation, including login/logout, checks the allowed `Origin` and a synchronizer CSRF token bound to its current context. Reject missing/untrusted origins for browser mutation routes; any non-browser exceptions require a separate service authentication policy. Require JSON and do not enable wildcard credentialed CORS. An absent/expired session may log out with 204 after origin validation; a valid session requires its CSRF token. A successful logout clears the cookie with matching name/path and `Max-Age=0` and revokes the server record.

SameSite is additional protection; it does not replace CSRF validation. See the [OWASP CSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).

On `CSRF_INVALID`, refresh the current session/token and ask the user to retry the mutation; do not silently replay a turn. On 401, clear user state and subscriptions. If logout cannot reach the server, report that logout could not be confirmed and allow retry.

## 4. Models

`GET /models`:

```json
{
  "items": [
    {
      "id": "qwen3-coder",
      "name": "Qwen3 Coder",
      "provider": "Cytokine",
      "available": true,
      "context_window": 8192,
      "capabilities": { "chat": true, "streaming": true }
    }
  ],
  "default_model_id": "qwen3-coder"
}
```

The alias above is illustrative, based on the sibling service README; runtime discovery is authoritative. `context_window` may be null when unknown. `default_model_id` may be null and must otherwise reference an available authorized item. Return no internal endpoint, credential, or unauthorized model metadata.

Select the saved chat model when valid, otherwise a valid server default for a new chat. If neither exists, require explicit selection. An unavailable saved model remains visible as unavailable until the user chooses a replacement; do not silently switch it. An empty catalog or catalog error disables sending and displays a recoverable explanation.

The BFF validates the model again at submission. Store its exact ID on the run and assistant message. The selector is disabled during an active run in that chat. Single-model operation is required; comparison is deferred.

## 5. Chats and messages

### Metadata and list pagination

Canonical chat metadata:

```json
{
  "id": "chat-01",
  "title": "New chat",
  "model_id": "qwen3-coder",
  "version": 1,
  "active_run_id": null,
  "created_at": "2026-12-04T19:00:00Z",
  "updated_at": "2026-12-04T19:00:00Z"
}
```

The list response is `{ "items": [<chat metadata>], "next_cursor": null }`. `limit` defaults to 30, maximum 100; `q` is an optional trimmed title substring, maximum 100 characters. Results sort by `updated_at DESC, id DESC`; cursors are opaque and scoped to the current query. Deduplicate IDs across pages and refresh from page one after local changes, since updates can move chats between pages. Debounce title searches by 250 ms and discard stale responses.

`POST /chats` requires `Idempotency-Key` and `{ "model_id": "qwen3-coder" }`; return chat metadata with 201. The frontend creates the chat only on first send. The backend sets a deterministic title from the first user message, capped at 80 characters; automatic model-generated titles are deferred.

`PATCH /chats/{id}` accepts `{ "model_id": "replacement-id", "expected_version": 1 }` and returns updated metadata. It validates model access and rejects an active run or version mismatch with 409. No ownership or history fields are writable.

### Message pages

`GET /chats/{id}/messages` returns `{ "items": [<message>], "next_before": null }`. Default page size is 50, maximum 100. Without `before`, return the latest page; within each page, messages are in ascending `sequence` order. `next_before` requests the immediately older page. Deduplicate when prepending and retain the reader's scroll position.

Canonical message fields:

| Field                       | Meaning                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `id`, `chat_id`, `sequence` | Stable identity and server-assigned order within a chat                                                                   |
| `client_message_id`         | Client-generated UUID for user-message reconciliation; null on assistant messages                                         |
| `role`                      | `user` or `assistant` in the v0.1 browser contract                                                                        |
| `content`                   | Plain text or constrained Markdown; never trusted executable HTML                                                         |
| `status`                    | `pending`, `streaming`, `complete`, `failed`, or `cancelled`; user messages are `complete` after acceptance               |
| `model_id`, `run_id`        | Pinned generation metadata on assistant messages; null on user messages                                                   |
| `last_event_seq`            | Assistant snapshot watermark: all events through this sequence are reflected in its content/status; null on user messages |
| `created_at`, `updated_at`  | UTC timestamps                                                                                                            |

Internal system prompts/tool messages are not exposed as user-editable conversation messages.

### Submit a turn

```http
POST /api/v1/chats/chat-01/messages
Content-Type: application/json
X-CSRF-Token: <current-token>
Idempotency-Key: <uuid-for-this-submission>
```

```json
{
  "client_message_id": "71ea4200-e494-400c-a89b-0e87bd5bbf73",
  "content": "Explain the architecture of this application.",
  "model_id": "qwen3-coder",
  "expected_version": 1
}
```

Reject whitespace-only content. Initial text limit: 32,000 characters; apply server token/context limits separately and return 422 `CONTEXT_LIMIT` rather than silently dropping conversation history. Do not trim or alter accepted message content beyond validating that it contains non-whitespace text.

Success 202 returns `{ "chat": <updated metadata>, "user_message": <message>, "assistant_message": <pending message>, "run": <run snapshot> }`. The selected model must match the saved chat model; a stale selection returns 409 `CHAT_VERSION_CONFLICT`. User message, assistant placeholder, queued run, and dispatch intent must be committed atomically. Queue delivery uses stable run identities and duplicate-delivery protection.

The backend assembles model context from stored, authorized messages and server policy. Request JSON must not accept a browser-supplied owner, system prompt, arbitrary provider URL, or replacement history. Permit only one nonterminal run per chat; competing submissions return 409 `RUN_ACTIVE` without appending another turn.

Chat versions increment on accepted user/model mutations and terminal run updates, not on every token. Refetch after a version conflict and require user confirmation before resubmission.

## 6. Idempotency and uncertain outcomes

Require `Idempotency-Key` for chat creation and turn submission. Scope records to authenticated user, route/resource, and key; bind each to the request-body hash and retain for at least 24 hours. Repeating the same request returns the original status and result without another chat, message, or run. Reusing a key with different content returns 409 `IDEMPOTENCY_CONFLICT`. After authenticating and authorizing the caller, resolve an existing idempotency record before checking current chat version or active-run conflicts; an accepted request's unchanged retry must still succeed.

The UI creates keys before network submission and retains them through retries of that action. A timeout is not proof of rejection: retry the unchanged request with the same key or reconcile server state. A new user-requested turn after a terminal failure uses a new key and message ID; never automatically regenerate after reconnect or reauthentication.

## 7. Runs and streaming

Run snapshot:

```json
{
  "id": "run-01",
  "chat_id": "chat-01",
  "assistant_message_id": "msg-02",
  "model_id": "qwen3-coder",
  "status": "queued",
  "last_event_seq": 0,
  "error": null,
  "created_at": "2026-12-04T19:00:01Z",
  "updated_at": "2026-12-04T19:00:01Z"
}
```

Statuses: `queued`, `running`, `cancelling`, `completed`, `failed`, `cancelled`. The last three are terminal. The initial backend run deadline is 120 seconds; timeout becomes a durable failed run with `RUN_TIMEOUT`. Confirm capacity and deadline behavior against the actual model before release.

### SSE wire format

Subscribe with fetch to `GET /runs/{id}/events?after=0` and `Accept: text/event-stream`. Response headers include `Content-Type: text/event-stream`, `Cache-Control: no-store`, and edge buffering disabled. Use UTF-8 and standard blank-line frame boundaries; an HTTP read chunk is not an event. Comments such as `: heartbeat` may be sent every 15 seconds. This follows the [SSE framing described by MDN](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events).

```text
id: 1
event: run.started
data: {"run_id":"run-01","seq":1,"type":"run.started"}

id: 2
event: message.delta
data: {"run_id":"run-01","seq":2,"type":"message.delta","message_id":"msg-02","delta":"Cytokine "}

id: 3
event: message.completed
data: {"run_id":"run-01","seq":3,"type":"message.completed","message_id":"msg-02","content":"Cytokine separates presentation from execution."}

id: 4
event: run.completed
data: {"run_id":"run-01","seq":4,"type":"run.completed","message_id":"msg-02","chat_version":3}

```

Each event has the common `run_id`, integer `seq`, and `type` envelope. SSE `id` equals `seq`; `event` equals `type`. Sequences are strictly increasing and contiguous within one run. Persist each event, its materialized message/run changes, and the assistant message's `last_event_seq` watermark atomically before publishing. This includes non-text and terminal events; a new placeholder starts at watermark zero.

| Event               | Additional fields                        | Client behavior                                               |
| ------------------- | ---------------------------------------- | ------------------------------------------------------------- |
| `run.started`       | None                                     | Display generating state                                      |
| `message.delta`     | `message_id`, `delta` string             | Append once to the matching assistant message                 |
| `message.completed` | `message_id`, full `content`             | Replace accumulated text with committed content               |
| `run.completed`     | `message_id`, `chat_version`             | Mark terminal; reconcile chat/message snapshots               |
| `run.failed`        | `message_id`, `error: { code, message }` | Preserve partial text; show failure; reconcile snapshots      |
| `run.cancelled`     | `message_id`, `chat_version`             | Preserve partial text and mark cancelled; reconcile snapshots |

For a cancelled/failed run, its assistant message must be persisted with matching terminal status before the terminal event is emitted. Completion persists the full assistant content before `message.completed` and commits terminal run status before `run.completed`. Emit exactly one terminal run outcome. A terminal snapshot remains authoritative if its last event could not be observed.

### Replay and recovery

- On initial hydration or snapshot recovery, replace local assistant content/status with the message snapshot and subscribe after that message's `last_event_seq`. Do not combine a partial message snapshot with replay from zero, or use a separately fetched run's newer watermark to skip events.
- During normal reconnect, subscribe after the last locally applied sequence, using `after` or `Last-Event-ID`. If both are supplied, they must agree. Invalid/negative/future cursors return 400 `INVALID_EVENT_CURSOR`.
- Replay all retained events after that sequence, then continue live without a gap. Duplicates can occur on reconnect and must be ignored. A sequence gap requires resubscription from the last contiguous event.
- Reconnect at 1, 2, 4, 8, and 16 seconds with jitter, stopping after five failures. Provide manual retry; poll `GET /runs/{id}` every two seconds while the run remains nonterminal and SSE is unavailable. Refresh the latest message page to recover stored partial/final output and its watermark. Do not start a new run.
- Retain active-run events and at least 24 hours of events after termination. An older cursor returns 410 `EVENTS_EXPIRED`; refetch the run and message page, display its stored partial/final content, and use status polling if still active.
- A clean EOF without a terminal event is an interruption. Fetch the run snapshot; never infer success from connection closure. A terminal stream replays remaining events and closes.
- Authorize the initial subscription and revalidate session/authorization at least every 15 seconds. Expiry/revocation closes the subscriber; reconnect then receives 401/404. Session expiry does not authorize cancelling someone else's run.
- Aborting a subscription on navigation or logout detaches the reader. Accepted work may continue server-side and is recovered from snapshots after the user signs in again.

Implement incremental UTF-8 decoding, CRLF/LF handling, multiline `data`, comment handling, payload validation, and bounded frame buffering. An oversized frame or malformed known event is a protocol error with snapshot recovery, not silently dropped text. Unknown future event types may be ignored after their sequence is recorded; known event schemas must still validate. The parser must not execute model-produced content.

### Cancellation

`POST /runs/{id}/cancel` requires JSON `{}` and CSRF. Return 202 with `{ "run": <snapshot> }`; repeated cancellation is safe. A queued/running run enters `cancelling`, then the worker persists `cancelled`. If completion already won the race, return that terminal snapshot unchanged. The UI shows stopping until a terminal snapshot/event is received. Never equate `AbortController.abort()` with server cancellation.

## 8. Errors and client policy

```json
{
  "error": {
    "code": "MODEL_UNAVAILABLE",
    "message": "This model is temporarily unavailable.",
    "request_id": "req-01",
    "retryable": true
  }
}
```

| HTTP    | Representative codes                                                | Required behavior                                                            |
| ------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 400     | `INVALID_REQUEST`, `INVALID_EVENT_CURSOR`                           | Show a safe validation/protocol error                                        |
| 401     | `AUTH_REQUIRED`, `INVALID_CREDENTIALS`, `SESSION_EXPIRED`           | Sign-in errors stay on the form; protected-data failures clear session state |
| 403     | `CSRF_INVALID`, `MODEL_FORBIDDEN`                                   | Refresh CSRF or explain denied action; do not auto-repeat mutations          |
| 404     | `RESOURCE_NOT_FOUND`                                                | Show unavailable chat/run without exposing other users' data                 |
| 409     | `RUN_ACTIVE`, `CHAT_VERSION_CONFLICT`, `IDEMPOTENCY_CONFLICT`       | Reconcile state; require an intentional retry                                |
| 410     | `EVENTS_EXPIRED`                                                    | Recover from snapshots                                                       |
| 422     | `VALIDATION_ERROR`, `CONTEXT_LIMIT`                                 | Preserve draft and show actionable input/context feedback                    |
| 429     | `RATE_LIMITED`                                                      | Honor `Retry-After`; prevent rapid repeat submissions                        |
| 502/503 | `INFERENCE_UNAVAILABLE`, `MODEL_UNAVAILABLE`, `SERVICE_UNAVAILABLE` | Preserve state and expose a retry action                                     |

Before SSE headers are sent, failures use HTTP JSON. After streaming begins, generation failures use durable `run.failed` events; an expired subscriber is disconnected. Avoid leaking provider responses, stack traces, credentials, or prompts in error bodies. Login failures use a generic message regardless of account existence.

## 9. Backend adapters and future contracts

The BFF/runtime model adapter may translate approved catalog IDs and stored context into an OpenAI-compatible request to private vLLM or an agreed gateway. Verify discovery, model aliases, stream deltas, cancellation, limits, and error translation in integration tests. vLLM alone supplies neither user sessions nor chat persistence.

Future knowledge/upload/citation/run-approval APIs are described conceptually in [RAG_DESIGN](RAG_DESIGN.md). They are not part of this v0.1 contract. Add a versioned schema and authorization tests before enabling those features.

Task B00 will encode these contracts in `contracts/openapi.yaml` and event JSON schemas. Until those artifacts are introduced and checked against this document, this document is the proposed source of truth. Contract changes must update schemas, mocks, consumers, and acceptance tests together.
