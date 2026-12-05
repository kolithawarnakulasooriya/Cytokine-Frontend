# Cytokine Frontend Implementation Tasks

Status: local first-iteration implementation, 2026-12-05. Frontend/demo work has observed checks; live B01–B05 integration and release promotion remain pending. Checked roadmap items refer to local implementation only. See the [detailed task log](../specs/001-initialize-frontend/tasks.md) and [evidence matrix](../specs/001-initialize-frontend/validation/acceptance.md).

The Spec Kit execution checklist is [specs/001-initialize-frontend/tasks.md](../specs/001-initialize-frontend/tasks.md), based on the feature's [specification](../specs/001-initialize-frontend/spec.md) and [implementation plan](../specs/001-initialize-frontend/plan.md). It expands this roadmap into sequential T001–T093 tasks grouped by user story, with a mapping back to the original T00–T07/B00–B05 identifiers below. The [selected frontend-delivery scope](../specs/001-initialize-frontend/tasks.md#selected-scope) covers T024–T093; T001–T023 remain its setup/contract prerequisite track. Use that checklist for implementation; retain this document for release scope and deferred work.

## 1. First-iteration outcome and order

Target release: **v0.1.0**. Deliver the five requested capabilities: working frontend template, username/password cookie authentication, chat list, chat interface, and model selection. [PRD](PRD.md) defines acceptance; [APIS](APIS.md) defines the proposed contract.

Recommended sequence: `T00/B00 → T01 → T02 → T03 → T05 → T04 → T06 → T07`. Model selection precedes final chat integration because sending requires a valid model. Backend tasks B01–B05 can proceed alongside frontend work after B00, but live acceptance requires them to pass.

T01–T07 belong to `Front-End/`. B00–B05 describe required backend/platform work; record their eventual repository and owner in T00. They are not authorization to modify sibling projects during frontend-only work.

## 2. Integration prerequisites

### T00 — Record service boundaries and environment decisions

Owner: architecture/backend/platform. Dependency: none.

- [ ] Identify the application BFF repository and responsible owner; distinguish it from vLLM and the optional LiteLLM gateway.
- [ ] Confirm username directory, account provisioning, username normalization, and session storage. Keep self-registration out of v0.1.
- [ ] Define whether tenant scope exists; if single-tenant, retain per-user ownership enforcement. Do not invent a tenant chooser.
- [ ] Choose the frontend static host and same-origin routing for `/api/v1`; confirm private inference connectivity.
- [ ] Verify deployed model discovery/aliases, streaming behavior, cancellation, and context limits from a permitted server environment.
- [ ] Record compatible toolchain selection and any changes to the proposed contracts in the affected documents.

Acceptance evidence: a committed decision table with owners, environment variable names, non-secret endpoint roles, and unresolved items clearly marked. No live release while required decisions remain unresolved.

### B00 — Establish executable contracts

Owner: backend with frontend review. Dependency: T00 contract decisions.

- [x] Encode [APIS](APIS.md) in `contracts/openapi.yaml` plus event JSON schemas.
- [x] Validate representative success/error/event fixtures and define type generation/schema checks.
- [ ] Agree on session/CSRF bootstrap, pagination, model metadata, chat versions, idempotency, and event recovery.

Acceptance evidence: contract fixtures validate; frontend and BFF owners use the same version. If backend ownership is still pending, agree a provisional mock contract and record that live integration is blocked.

## 3. First iteration: frontend delivery

Selected execution scope: **70 detailed tasks, T024–T093**, covering the five frontend stories plus T06/T07 validation and candidate preparation. The [scope and acceptance table](../specs/001-initialize-frontend/tasks.md#selected-scope) distinguishes 60 story tasks, five local quality/build tasks, two actual-service verification tasks, and three acceptance/candidate evidence tasks. Preserve the 23 setup/contract prerequisites and their evidence/status; local mock development does not require pretending the live backend is ready.

### T01 — Create the working frontend template (FR-01)

Owner: frontend. Dependencies: agreed baseline from T00/B00; mock development may use the documented provisional contract.

- [x] Initialize Svelte/SvelteKit, TypeScript, Tailwind, static SPA rendering, npm lockfile, and a pinned supported Node/toolchain.
- [x] Add the planned scripts from [CODEX_GUIDE](CODEX_GUIDE.md), ESLint, Prettier, Vitest/Testing Library, and Playwright.
- [x] Create the module structure, `/auth`, `/`, and `/c/[id]` routes with a responsive shell, drawer, light/dark theme, and shared loading/empty/error components.
- [x] Add a typed API client, runtime validation, CSRF attachment, request-ID handling, and same-origin development proxy configuration.
- [x] Implement a loopback HTTP mock BFF and deterministic fixtures; use actual cookies for auth. Keep mock-only credentials/scenarios outside production bundles.
- [x] Add placeholder-only `.env.example` and a verified README setup guide. Make demo mode visible and real-backend mode fail clearly on missing configuration.

Acceptance: a clean install starts the mock-backed shell; direct saved-chat URL navigation works; type/lint/build checks pass; production output excludes mock server and credentials. This task establishes the template, not completion of all feature journeys.

### T02 — Implement username/password cookie authentication (FR-02)

Owner: frontend. Dependencies: T01 and B01 for live acceptance.

- [x] Build labeled username/password inputs, password visibility, autocomplete, validation, submission locking, and generic credential errors.
- [x] Connect pre-login CSRF, login/session rotation, session restoration, protected routes, and logout.
- [x] Clear all user-scoped caches/readers on 401 and confirmed logout. Validate return URLs and handle logout network failure honestly.
- [x] Handle rate limiting, expired CSRF, session expiry during a stream, and rejected cross-origin mutation attempts.

Acceptance: sign-in → protected chat shell → refresh → sign-out works; invalid login and expiry are covered; browser tests verify HttpOnly behavior and absence of stored auth tokens. Repeat cookie checks over HTTPS for live acceptance.

### T03 — Implement the chat list interface (FR-03)

Owner: frontend. Dependencies: T02 and B03 for live acceptance.

- [x] Build history rows, active navigation, New chat, pagination, title-only search, and empty/loading/retry states.
- [x] Keep `/` unsaved until first submission; insert accepted chats and refresh recent ordering.
- [x] Deduplicate pages, cancel obsolete requests, and reject stale search/list responses.
- [x] Restore saved conversations through direct URLs, show an unavailable state for 404, and close the mobile drawer after selection.

Acceptance: fixtures with more than 30 chats paginate; rapid search changes keep the newest results; reopening/refresh restores the chosen chat; changing accounts cannot expose the previous account's list. Verify ownership separately with the actual BFF.

### T04 — Implement the chat interface (FR-04)

Owner: frontend. Dependencies: T02, T03, T05; B03–B05 for live acceptance.

- [x] Build transcript/message rows, constrained Markdown/code rendering, composer, character feedback, and accessible Send/Stop controls.
- [x] Implement Enter/Shift+Enter and input-method composition behavior; prevent blank, duplicate, model-less, and active-run submissions.
- [x] Create the chat on first send, then submit a persisted turn using stable idempotency/message IDs and expected version.
- [x] Implement a pure turn-state reducer and fetch-based SSE adapter with incremental UTF-8/framing, typed events, deduplication, bounded buffering, and cleanup.
- [x] Implement cancellation acknowledgment, reconnect/backoff, snapshot recovery, status polling, and terminal-state reconciliation.
- [x] Preserve drafts/partial responses on errors, retain manual scroll position, and prevent events from another conversation updating the active view.
- [x] Paginate older messages and restore active runs after navigation/refresh without another generation request.

Acceptance: one submitted turn yields one stored user message and one assistant response; streaming, Stop, refresh, conversation switching, lost acknowledgments, and connection drops do not duplicate work or falsely mark completion. Unsafe HTML/URLs remain inert.

### T05 — Implement model selection (FR-05)

Owner: frontend. Dependencies: T02 and B02 for live acceptance. Implement before final T04 integration.

- [x] Fetch and validate the authorized model catalog; show names while retaining exact API IDs.
- [x] Build an accessible searchable selector with loading/error/empty/unavailable states.
- [x] Apply a valid server default for new chats, restore saved selection, and persist changes with chat-version checks.
- [x] Disable changing the model while a run is active; pin/label the model used by each response.
- [x] Require an explicit replacement when a saved model is unavailable; revalidate on backend rejection.

Acceptance: with two permitted fixture models, the selected ID reaches the accepted run; a saved chat retains selection after reload; unauthorized/unavailable models cannot be submitted. A single-model live environment remains supported.

### T06 — Validate the first iteration

Owner: frontend plus backend reviewers. Dependencies: T01–T05 and B01–B05 for live checks.

- [x] Unit/integration tests cover API/session state, stale responses, chat versions, idempotency handling, and the turn reducer.
- [x] SSE tests split UTF-8 and frames across arbitrary chunks and cover CRLF, multiline data, heartbeats, duplicate/gapped sequences, malformed payloads, EOF, replay expiry, snapshot-watermark hydration, and all terminal states.
- [x] Playwright journeys cover valid/invalid login, refresh, expiry/logout, new/saved chat, pagination/search, model choice, send/stream/Stop, navigation during generation, and recovery.
- [ ] Exercise two-user resource authorization against the actual BFF, including event streams and model policy. UI fixtures alone are insufficient evidence.
- [x] Review keyboard navigation, focus, contrast, reduced motion, safe Markdown, and 360/768/1440px layouts. Record screenshots and browser versions.
- [x] Measure startup and stream-render responsiveness under the PRD test conditions; record real inference latency separately.
- [x] Pass type, lint, formatting, unit coverage, browser tests, and production build checks; target 80% statement/branch coverage for API/stream/state modules.

Acceptance: results and material failures are recorded; required journeys pass in mock and live environments. No unresolved session/authorization/duplicate-run defects.

### T07 — Prepare v0.1.0 release candidate

Owner: frontend/platform. Dependencies: T06 and all required live dependencies.

- [ ] Complete [RELEASE](RELEASE.md) gates and record build, contract, backend, and model versions.
- [ ] Validate deep links, API error routing, cookie flags, private-data caching, and unbuffered SSE through the production-style HTTPS edge.
- [ ] Verify accepted-run recovery after backend/worker restart, bounded timeout, cancellation races, and model-unavailable behavior.
- [ ] Prepare release notes, screenshots, known limitations, configuration names, and a rollback procedure.
- [ ] Produce a reviewable artifact and staging evidence. Deployment/publishing follows the user's authorized release scope.

Acceptance: the release checklist is evidenced and the deliverable is accurately labeled. A mock-backed demonstration cannot be marked as a live v0.1 release.

## 4. Required backend/platform work

| Task | Required delivery                                                                                                                                      | Acceptance evidence                                                                                                                      |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| B01  | Provisioned username/password users, password verification, server sessions, cookie/CSRF lifecycle, rate limits, owner/tenant scope                    | Auth/rotation/revocation tests, HTTPS cookie inspection, two-user negative tests                                                         |
| B02  | Authorized model catalog and adapter to the agreed private inference route                                                                             | Actual catalog IDs/limits verified; unauthorized/unavailable IDs rejected; no credentials returned                                       |
| B03  | Durable chats/messages, title search/pagination, optimistic versions, idempotent creation/submission                                                   | Reload/restart persistence, lost-response replay, concurrent-update and ownership tests                                                  |
| B04  | Durable single-turn execution, atomic dispatch intent, duplicate-delivery protection, cancellation, 120-second initial deadline, orphan reconciliation | Accepted work survives restart; no duplicate commit; terminal failure/cancel/completion race tests                                       |
| B05  | Persisted ordered SSE events, atomic message watermarks, replay/snapshot recovery, session revalidation, same-origin HTTPS edge routing                | Late subscription and disconnect recovery without duplicated/missing text; no buffering through edge; expired/foreign subscribers denied |

These tasks are all pending. They may live in an existing service if its ownership and behavior are verified; do not infer that an inference gateway already supplies them.

## 5. Deferred backlog

### v0.2 candidates: usability and agent visibility

- [ ] F01: Chat rename/delete/archive, with retention and confirmation behavior defined.
- [ ] F02: Agent activity and durable run detail view; select a stable public event vocabulary.
- [ ] F03: Version-bound approval/rejection/expiration UI after backend checkpoint/resume semantics are specified.
- [ ] F04: Account settings and authentication expansion only after product requirements are agreed.
- [ ] F05: Optional conversation branching, sharing, folders, and multi-model comparison, prioritized separately.

### RAG increment: R01–R05

- [ ] R01: Select corpus scope, parsers, embedding model, index, access/deletion policy, and evaluation criteria.
- [ ] R02: Implement authorized uploads, immutable document versions, ingestion jobs, status, and cleanup.
- [ ] R03: Implement permission-filtered retrieval/reranking, context budgets, and provenance persistence.
- [ ] R04: Add knowledge selection and validated citations/source viewer with versioned API/event schemas.
- [ ] R05: Run the labeled retrieval evaluation and cross-user security suite in [RAG_DESIGN](RAG_DESIGN.md).

## 6. Definition of done

A checked task has implemented behavior, satisfied acceptance criteria, relevant verification evidence, and synchronized documentation/contracts. Record remaining limitations explicitly. Do not check tasks merely because scaffolding exists, mocks return success, or a design document describes the feature.
