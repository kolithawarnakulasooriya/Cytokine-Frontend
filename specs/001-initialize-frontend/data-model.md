# Data Model: Frontend and Contract Boundary

Status: design derived from [APIS](../../docs/APIS.md) and [spec.md](spec.md). These are browser representations and mock state, not production migrations. US1 introduces root executable schemas.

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

## Run and events

`Run`: `id`, `chat_id`, `assistant_message_id`, `model_id`, `status`, `last_event_seq`, nullable `error`, UTC timestamps. One run pins one model and assistant response.

Constraints: **"run status is queued, running, cancelling, completed, failed, or cancelled"**; **"completed, failed, and cancelled are terminal"**; **"initial run deadline is 120 seconds"**. Completion can win a cancellation race; closing observation does not cancel work.

`RunEvent`: `run_id`, `seq`, `type`, event-specific APIS fields. Variants: `run.started`, `message.delta`, `message.completed`, `run.completed`, `run.failed`, `run.cancelled`.

Constraints: **"event sequences are contiguous and strictly increasing within a run"**; **"SSE id equals seq and event equals type"**; **"active events and terminal events for at least 24 hours are retained"**. Persist events, message effects, and watermarks atomically. Reconnect uses 1/2/4/8/16-second delays with jitter; fallback polling is every two seconds. Heartbeats/session checks occur at least every 15 seconds. A 1 MiB local frame-buffer cap triggers snapshot recovery when exceeded; it is a defensive client limit, not a new provider capability.

## Errors and evidence

`ApiError`: `error.code`, safe `message`, `request_id`, `retryable`. Pre-stream failures use HTTP JSON; generation failures after headers use `run.failed`. Neither exposes provider secrets or stack traces.

`AcceptanceRecord`: task/story IDs, actual commands/environment/baseline/build versions/results, browser screenshots, measurements, blockers, demo/live label. Write evidence under feature `validation/` only after checks execute; planning creates no passing evidence.
