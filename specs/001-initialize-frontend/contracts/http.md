# HTTP Interface Design

Status: proposed Phase 1 design, 2026-12-05. Implements no endpoint or schema. [APIS](../../../docs/APIS.md) supplies the browser agreement; [data model](../data-model.md) supplies field relationships. Root `contracts/openapi.yaml` and JSON schemas remain US1 implementation tasks.

## Shared conventions

All paths below are relative to `/api/v1`; responses are private/no-store. IDs and cursors remain opaque. Stable operation IDs below become OpenAPI `operationId` values so manifests, generated consumers, and scenarios reference one inventory.

Security contexts:

- **Anonymous context**: no authenticated user required; CSRF bootstrap may create an anonymous HttpOnly cookie context.
- **Pre-login mutation**: allowed Origin, JSON body, and current context-bound CSRF token. Username/password prove identity only after backend verification.
- **Authenticated read**: valid cookie session plus current resource/model permissions. Foreign resources and nonexistent IDs share a safe 404.
- **Authenticated mutation**: authenticated read policy plus allowed Origin, JSON, and `X-CSRF-Token`. Creation/submission also require `Idempotency-Key`.
- **Logout**: valid context requires CSRF; absent/expired context may return 204 after Origin validation. No response body is returned.

The browser always includes credentials; it never supplies an owner ID or provider URL. Production uses the cookie attributes in APIS; localhost mock HTTP is the only Secure exception. For the provisional baseline, successful authenticated chat creation/model changes/turn submissions/cancellations renew idle expiry within absolute expiry. Read traffic, probes, and heartbeats cannot renew it.

## Operations

Representation names are planned schema names, not existing exports. `EmptyObject` is `{}`; `NoContent` has no JSON body. `ApiError` carries the safe error envelope in APIS.

| Operation ID | Method and path | Context / request representation | Success representation | Specific failure coverage |
| --- | --- | --- | --- | --- |
| `getCsrf` | GET `/auth/csrf` | Anonymous context; no body | 200 `CsrfResponse`: `csrf_token` | Service failure; invalid cookies may be replaced with anonymous context without authenticating |
| `login` | POST `/auth/login` | Pre-login mutation; `LoginRequest`: username/password | 200 `SessionView` and rotated cookie | Invalid credentials 401; invalid Origin/CSRF 403; field validation 422; rate limit 429 |
| `getSession` | GET `/auth/session` | Authenticated read; no body | 200 `SessionView` | Missing/expired session 401 |
| `logout` | POST `/auth/logout` | Logout policy; `EmptyObject` | 204 `NoContent`, revoked/expired cookie | Valid-context Origin/CSRF rejection 403; service/network failure must not imply revocation |
| `listModels` | GET `/models` | Authenticated read; no body | 200 `ModelCatalog` | Catalog/service unavailable 503; an empty authorized catalog is valid success |
| `listChats` | GET `/chats` | Authenticated read; query `limit`, `cursor`, `q` | 200 `ChatPage` | Invalid query/cursor 400 or well-formed constraint failure 422 |
| `createChat` | POST `/chats` | Authenticated mutation + key; `CreateChatRequest`: model ID | 201 `Chat` | Forbidden model 403; key/body conflict 409; invalid input 422; unavailable model 503 |
| `getChat` | GET `/chats/{chat_id}` | Authenticated owner read; no body | 200 `Chat` | Missing/foreign resource 404 |
| `updateChatModel` | PATCH `/chats/{chat_id}` | Authenticated owner mutation; `UpdateChatModelRequest`: model ID/expected version | 200 updated `Chat` | Missing/foreign 404; forbidden model 403; active run/stale version 409; invalid input 422; unavailable model 503 |
| `listMessages` | GET `/chats/{chat_id}/messages` | Authenticated owner read; query `limit`, `before` | 200 `MessagePage` | Missing/foreign 404; invalid query/cursor 400/422 |
| `submitTurn` | POST `/chats/{chat_id}/messages` | Authenticated owner mutation + key; `SubmitTurnRequest`: client message UUID/content/model ID/expected version | 202 `AcceptedTurn`: chat/user_message/assistant_message/run | Missing/foreign 404; forbidden model 403; active run/version/key conflict 409; validation/context 422; rate limit 429; inference/model admission failure 502/503 |
| `getRun` | GET `/runs/{run_id}` | Authenticated owner read; no body | 200 `Run` | Missing/foreign 404 |
| `streamRunEvents` | GET `/runs/{run_id}/events` | Authenticated owner read; optional `after` or `Last-Event-ID` | 200 `text/event-stream`; six known `RunEvent` variants | Missing/foreign 404; conflicting/invalid/future cursor 400; expired replay 410; admission failure 503 |
| `cancelRun` | POST `/runs/{run_id}/cancel` | Authenticated owner mutation; `EmptyObject` | 202 `RunResponse`: `{run}` | Missing/foreign 404; invalid request 400/422; completed runs return the existing terminal snapshot |

Authenticated operations also declare `AUTH_REQUIRED`/`SESSION_EXPIRED` 401. Mutations declare `CSRF_INVALID` 403 where required. Declare malformed-request 400 and safe service 503 outcomes only where supported by the agreed handler contract. Map declared error codes to the matching APIS status; do not attach the whole global error catalog to every route. Apply rate limits where documented by the baseline, not an invented universal quota.

After a turn has been accepted, inference failure becomes the run's durable failed outcome rather than a second HTTP response to the original submission. Before acceptance, admission errors append no user message/run. Once stream headers are committed, outcome events/snapshot reconciliation replace HTTP JSON errors.

## Payload and envelope rules

- All required/nullable fields follow the data model. `SessionView` includes identity, CSRF token, and both expiry timestamps; never a browser authentication token.
- `CreateChatRequest` contains only `model_id`. `UpdateChatModelRequest` adds `expected_version` and cannot replace history or ownership.
- `SubmitTurnRequest` contains only `client_message_id`, `content`, `model_id`, `expected_version`. The 32,000 Unicode-code-point limit applies here to user text; it does not constrain assistant output.
- `ChatPage` contains `items` and nullable `next_cursor`; `MessagePage` contains `items` and nullable `next_before`. Preserve the distinct cursors and ordering rather than force one generic pagination shape.
- A 204 logout response is bodyless, including its positive manifest example. Cancellation uses a JSON `{}` request and `{run}` response even when the run is already terminal.
- Mutation schemas reject unexpected writable fields. Response schemas validate known fields and tolerate compatible additive optional information. Server authorization never relies on that client validation.

## Idempotency and optimistic concurrency

Scope accepted action records to user, operation/resource, key, and deterministic request value. Object-key order/JSON transport whitespace are irrelevant; string content, array order, model, version, and client identity are significant. Current session/CSRF/request-ID headers are not the body hash.

Authenticate/authorize first, then resolve an accepted matching key before current version/active-run checks. A changed body under an existing key conflicts. Serialize/reserve competing same-key acceptance so only one result commits. A newly rejected request appends no turn. Atomic production acceptance includes dispatch intent; in-memory mock acceptance demonstrates semantics but cannot establish restart durability.

Create-chat and submit-turn use different keys. Store the saved chat URL before its first turn request. After uncertain acknowledgment, reuse the unchanged action or inspect its stored state; never create a new generation merely because a response was lost. Reconcile a historical replay against current snapshots before replacing newer local metadata.

## Schema/consumer mapping

The future OpenAPI components reference the root entity/error/event JSON Schema definitions. Include the event union in components even though the streaming HTTP media type is text; this lets a single generation process expose event types. HTTP adapters consume these definitions; behavioral guards remain separately tested. See [validation design](validation.md).
