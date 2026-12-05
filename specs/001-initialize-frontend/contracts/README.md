# Contract Design Map

This directory records Phase 1 design, reviewed 2026-12-05, not a second executable contract. [APIS](../../../docs/APIS.md) remains the proposed agreement until US1 introduces the root baseline.

## Interface design documents

- [HTTP operations](http.md): all 14 stable operation IDs, request/success representations, security context, and applicable failures.
- [Events and recovery](events.md): event fields, ordering, message watermarks, subscription cursors, and termination/recovery semantics.
- [Validation and generation](validation.md): schema dialect, manifest categories, coverage inventory, generated artifacts, command lifecycle, and compatibility limits.
- [Frontend UI composition](ui.md): the five selected frontend stories, component inputs/intents, client-state ownership, account/view isolation, and accessible asynchronous states.

These documents refine the planned root artifacts below; implementing them remains US1 and the later consumer/mock stories.

The UI document consumes the wire baseline and specifies internal composition for selected T024–T093 work. It does not add an endpoint, event type, generated wire field, or another executable schema location.

## Canonical targets

| Planned artifact | Responsibility |
| --- | --- |
| `contracts/baseline.json` | Version, provisional/agreed status, provenance, actual reviews and live blockers |
| `contracts/openapi.yaml` | OpenAPI 3.1 operations, headers, cookie security, bodies, status variants, references |
| `contracts/schemas/auth.schema.json` | User/session/CSRF/login; cookie ID excluded from JSON |
| `contracts/schemas/models.schema.json` | Catalog, nullable metadata/default, exact IDs |
| `contracts/schemas/chats.schema.json` | Chat/message/pages/create/patch/submit and field relationships |
| `contracts/schemas/runs.schema.json` | Run/cancel snapshots and terminal states |
| `contracts/schemas/events.schema.json` | Six known events and their common envelope |
| `contracts/schemas/errors.schema.json` | Safe error payloads/codes |
| `contracts/examples/manifest.json` | Exhaustive positive/negative schema cases and semantic scenarios |
| `scripts/contracts/` | Inventory, validation, compatibility and generation |
| `src/lib/api/generated/` | Derived types/standalone validators; never hand-edited |

## Operations mapped to consumers

| Story | Required operations |
| --- | --- |
| US3 auth | GET `/auth/csrf`; POST `/auth/login`; GET `/auth/session`; POST `/auth/logout` |
| US4 history | GET `/chats`; GET `/chats/{chat_id}`; GET `/chats/{chat_id}/messages` |
| US5 models | GET `/models`; PATCH `/chats/{chat_id}` |
| US6 turns | POST `/chats`; POST `/chats/{chat_id}/messages`; GET `/runs/{run_id}`; GET `/runs/{run_id}/events`; POST `/runs/{run_id}/cancel` |

Base path: `/api/v1`. US1 defines all operations before consumers; US2 provides shell/transport. Cover each declared request/response/header variant, applicable error, and event. Do not declare every error applicable to every route merely to fill a matrix.

## Validation layers

1. Parse/lint OpenAPI, resolve references, compile schemas, validate the manifest.
2. Derive operation/status/error/event inventory from the baseline and fail missing manifest coverage.
3. Validate expected-valid/invalid payloads. Behavioral scenarios can return valid error JSON and must not be misclassified as schema-invalid responses.
4. Generate types/static validators deterministically and fail stale-output checks.
5. Compare against an explicitly selected prior baseline; fail unsupported required changes. Record initial adoption explicitly when no prior baseline exists.
6. Run semantic scenarios against HTTP mocks and separately against actual services. Schemas cannot prove ownership, CSRF, idempotency, dispatch, restart recovery, or stream authorization.

Malformed known events are protocol failures. Unknown future optional types follow APIS compatibility policy. Hydration resumes from the assistant's own watermark. Byte framing and stream sequencing require transport/behavior tests beyond payload schemas.

## Planned commands

US1 introduces `npm run contracts:check`, `npm run contracts:generate`, `npm run contracts:check-generated`, and `npm run contracts:compat`, documenting prerequisites/nonzero failures in `docs/CONTRACT_WORKFLOW.md`. These commands do not exist yet.
