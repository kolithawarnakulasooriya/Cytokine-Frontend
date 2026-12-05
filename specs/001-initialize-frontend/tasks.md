# Tasks: Initialize Cytokine Frontend and Executable Contracts

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [contract design map](contracts/README.md), [quickstart.md](quickstart.md), and [docs/TASKS.md](../../docs/TASKS.md).

**Governance**: Constitution v1.0.0 and [AGENTS.md](../../AGENTS.md). All tasks are pending. This file is the executable breakdown; `docs/TASKS.md` remains the release roadmap with its original T00–T07/B00–B05 identifiers.

**Tests**: Explicitly required by spec FR-003/FR-025, SC-001–SC-009, and the constitution. Write story tests before their implementation, observe the relevant failures, then make them pass. Do not use no-tests success flags or equate mocks with live evidence.

## Format and path conventions

Task format is `- [ ] Tnnn [P?] [USn?] Description with exact file paths`. `[P]` permits concurrent work only within the ready groups specified below, on distinct files. Shared wiring, package/lockfile edits, schema generation, and feature integration stay sequential.

Paths are relative to the repository root. Source, contract, test, and evidence paths named below are targets to introduce, not claims that those files already exist. No task authorizes sibling-repository changes, infrastructure deployment, or invented backend approval.

## Phase 1: Setup — minimal shared tooling

**Purpose**: Establish local contract tooling before the UI, preserving the roadmap's dependency-equivalent B00 → T01 order. Exact compatible toolchain versions are selected here, not guessed from the reference application.

- [ ] T001 Create the T00 decision register in `docs/INTEGRATION_DECISIONS.md`, recording actual known owners/configuration and explicitly unresolved BFF, account, tenant, host, model, and durability decisions; adopt only a provisional local contract while live dependencies remain unresolved.
- [ ] T002 Initialize `package.json`, `package-lock.json`, `.node-version`, and `tsconfig.json` with pinned supported Node/npm/TypeScript and compatible contract/test dependencies from the plan; record the compatibility evidence in `docs/INTEGRATION_DECISIONS.md` without creating a UI or backend service yet.
- [ ] T003 [P] Configure two-space/single-quote formatting and non-mutating lint checks in `eslint.config.js`, `.prettierrc`, and `.prettierignore`, following the naming/style rules in `AGENTS.md`.
- [ ] T004 [P] Add `.gitignore` and placeholder-only `.env.example` for loopback mock credentials and development-only `CYTOKINE_BFF_ORIGIN`; exclude secrets, generated build/cache output, and private browser configuration.
- [ ] T005 Document the verified toolchain/bootstrap boundary in `README.md`, distinguishing planned app scripts from commands available after each increment and keeping missing live configuration explicit.

**Checkpoint**: Minimal npm tooling and provisional integration scope are recorded; no application feature is complete.

## Phase 2: Foundational — shared validation/test infrastructure

**Purpose**: Complete these prerequisites before any story. Keep foundations generic; business schemas and application behavior belong to their stories.

- [ ] T006 Configure fail-on-missing-tests Vitest execution in `vitest.config.ts` and contract test setup in `tests/contract/setup.ts`; wire the initial test command in `package.json` and update `package-lock.json` sequentially.
- [ ] T007 [P] Implement reusable JSON/YAML loading, reference resolution, and strict JSON Schema 2020-12 compilation helpers in `scripts/contracts/schema-registry.ts`; expose clear nonzero errors without authoring story schemas here.
- [ ] T008 [P] Implement the cookie-aware Node HTTP test helper in `tests/helpers/bff-client.ts`, supporting request origins, JSON/CSRF headers, status inspection, and request IDs without embedding credentials or implementing auth policy.
- [ ] T009 [P] Add isolated loopback-port, test-user environment, and controllable-clock helpers in `tests/helpers/environment.ts` and `tests/helpers/clock.ts`; prohibit pointing mock test controls at real-service environments.
- [ ] T010 Define validation/generation/compatibility command expectations and evidence rules in `docs/CONTRACT_WORKFLOW.md`, including explicit initial-baseline adoption and blocked live checks; do not advertise unimplemented scripts as passing.

**Checkpoint**: Generic checking and test infrastructure is ready. T007–T009 may run together after T006; story dependencies still apply.

## Phase 3: US1 — Agree on a Checkable Service Contract (P1, contract MVP)

**Goal**: Make the complete proposed browser boundary versioned, machine-checkable, and consumable before UI delivery.

**Independent test**: Run the contract checker on all valid/invalid examples, deliberately remove a required variant, corrupt a payload, and change a required contract incompatibly in a disposable copy. Each defect must fail; deterministic generation must be current. Record provisional status when actual backend agreement is unavailable.

### Tests first

- [ ] T011 [P] [US1] Add checker/coverage tests in `tests/contract/manifest.test.ts` for all 14 operations, declared status/header/error variants, six SSE variants, missing files/examples, malformed references, unexpected verdicts, and schema-valid error responses in rejection scenarios.
- [ ] T012 [P] [US1] Add generation/compatibility tests in `tests/contract/generation.test.ts` and `tests/contract/compatibility.test.ts`, covering stale output, required-field/enum breakage, explicit initial adoption, and a shared baseline revision across consumers.

### Implementation

- [ ] T013 [US1] Introduce `contracts/baseline.json` with "one recorded baseline version", provisional/agreed status, source and generator provenance, actual acknowledgments only, and unresolved T00/live blockers; link the version from `docs/INTEGRATION_DECISIONS.md`.
- [ ] T014 [P] [US1] Define auth/error payloads and safe declared error codes in `contracts/schemas/auth.schema.json` and `contracts/schemas/errors.schema.json`; exclude the opaque cookie ID from JSON and document "30-minute idle timeout and eight-hour absolute timeout" without pretending payload schemas enforce session policy.
- [ ] T015 [P] [US1] Define catalog schemas and semantic example rules in `contracts/schemas/models.schema.json`: "context_window may be null", "default_model_id may be null", and "a non-null default references an available authorized item"; preserve opaque exact model IDs.
- [ ] T016 [P] [US1] Define chat/message/page/mutation schemas in `contracts/schemas/chats.schema.json`: "title is capped at 80 characters", "active_run_id may be null", "role is user or assistant", "status is pending, streaming, complete, failed, or cancelled", "client_message_id is a UUID for user messages and null for assistant messages", "model_id, run_id, and last_event_seq are null for user messages", and "assistant last_event_seq starts at zero".
- [ ] T017 [P] [US1] Define snapshots and six event schemas in `contracts/schemas/runs.schema.json` and `contracts/schemas/events.schema.json`: "run status is queued, running, cancelling, completed, failed, or cancelled", "completed, failed, and cancelled are terminal", safe errors, UTC timestamps, and integer sequence/watermark fields.
- [ ] T018 [US1] Encode all 14 operations from the contract design map in `contracts/openapi.yaml`, referencing the authored schemas and declaring cookie security, CSRF/origin/idempotency headers, pagination/input bounds, applicable statuses, SSE transport, and cancellation semantics from `docs/APIS.md`.
- [ ] T019 [US1] Create `contracts/examples/manifest.json` and referenced JSON examples under `contracts/examples/`, ensuring "every declared HTTP operation/status/error and SSE event variant has positive and negative coverage"; distinguish schema-invalid payloads from semantic failure scenarios and include field-relation/boundary cases.
- [ ] T020 [US1] Implement exhaustive inventory and expected-verdict checks in `scripts/contracts/check.ts` and `scripts/contracts/semantic-checks.ts`; fail missing coverage/references, malformed examples, nullable/default inconsistencies, and undocumented variants without claiming schema checks prove server authorization or durability.
- [ ] T021 [US1] Implement deterministic type/standalone-validator generation in `scripts/contracts/generate.ts`, producing `src/lib/api/generated/contracts.ts`, `src/lib/api/generated/validators.js`, and `src/lib/api/generated/validators.d.ts`; add check-only mode and avoid runtime browser schema compilation or handwritten duplicate types.
- [ ] T022 [US1] Implement explicit-prior-baseline compatibility checks in `scripts/contracts/check-compatibility.ts`, rejecting unsupported required-field/type/enum/behavior changes and requiring an explicit recorded initial-adoption case when no earlier baseline exists.
- [ ] T023 [US1] Wire `contracts:check`, `contracts:generate`, `contracts:check-generated`, and `contracts:compat` in `package.json`, run T011–T012, and record observed results plus actual agreement/provisional status in `specs/001-initialize-frontend/validation/us1.md` and `docs/CONTRACT_WORKFLOW.md`.

**Checkpoint**: US1 is independently reviewable without a running frontend. Schema and generator work does not mark backend policy or UI delivery complete. After T013, T014–T017 are a separate ready parallel group; join before T018.

## Phase 4: US2 — Start a Repeatable Working Frontend (P1)

**Goal**: Run a responsive static app and real HTTP demo environment from documented clean-copy setup.

**Independent test**: Install/start the demo, inspect themes and narrow/wide layouts, and open a saved-chat route using controlled responses. Missing real-service configuration must fail. Production artifacts must exclude mocks/private configuration. Controlled shell responses do not establish cookie auth.

### Tests first

- [ ] T024 [P] [US2] Add mode/configuration tests in `scripts/dev/config.test.ts` for explicit mock/real mode, loopback-only controls, required real origin, production rejection of test-only modes, and absence of provider/private values in public definitions.
- [ ] T025 [P] [US2] Add shell/deep-link browser tests in `tests/e2e/shell.spec.ts`, using test-controlled responses only for unfinished stories; assert demo labeling, theme, responsive navigation, loading/empty/error states, and direct saved-route rendering.

### Implementation

- [ ] T026 [US2] Scaffold the static SvelteKit app in `svelte.config.js`, `vite.config.ts`, `src/app.html`, `src/app.css`, and `src/routes/+layout.ts`; configure browser rendering, a dedicated SPA fallback, strict typing, Tailwind, and supported pinned UI dependencies in `package.json` and `package-lock.json`.
- [ ] T027 [US2] Create the loopback Node HTTP entry/router and isolated development state in `mocks/server/index.ts`, `mocks/server/router.ts`, and `mocks/server/store.ts`; apply no-store/error/request-ID handling and keep server/fixture imports outside browser source.
- [ ] T028 [US2] Implement explicit startup orchestration and Vite proxy loading in `scripts/dev/start.ts`, `scripts/dev/config.ts`, and `vite.config.ts`; add `dev:mock`/`dev` scripts in `package.json`, a development-only visible demo flag, process cleanup, and clear missing-configuration failure without silent fallback.
- [ ] T029 [P] [US2] Implement design tokens/theme preferences and responsive shell primitives in `src/lib/components/layout/AppShell.svelte`, `src/lib/components/layout/SidebarDrawer.svelte`, `src/lib/features/theme/theme-store.ts`, and `src/lib/styles/tokens.css`, including focus management and reduced motion.
- [ ] T030 [P] [US2] Implement reusable labeled buttons/inputs and loading/empty/error/retry views in `src/lib/components/ui/Button.svelte`, `src/lib/components/ui/TextField.svelte`, and `src/lib/components/ui/AsyncState.svelte`; keep deferred-feature controls absent.
- [ ] T031 [US2] Wire thin shell routes in `src/routes/+layout.svelte`, `src/routes/auth/+page.svelte`, `src/routes/(app)/+layout.svelte`, `src/routes/(app)/+page.svelte`, and `src/routes/(app)/c/[id]/+page.svelte`, with explicit unknown/fixture states and no production authentication bypass.
- [ ] T032 [US2] Implement the generated-schema-aware fetch/error boundary in `src/lib/api/client.ts` and `src/lib/api/errors.ts`, using relative `/api/v1`, included credentials, an in-memory CSRF attachment interface, safe errors/request IDs, abort support, and unauthorized callbacks for later auth integration.
- [ ] T033 [US2] Configure Svelte Testing Library, Chromium Playwright, and production-style static routing helpers in `vitest.config.ts`, `playwright.config.ts`, and `tests/helpers/static-host.ts`; wire check/lint/format/unit/coverage/e2e/build/preview scripts in `package.json` and verify test setup does not import mock code into production.
- [ ] T034 [US2] Update `README.md` and `.env.example` with observed setup commands, browser installation, demo credentials supplied through local environment, real-BFF proxy configuration, mock reset limitations, and production routing requirements.
- [ ] T035 [US2] Run clean-copy setup, shell tests, type/lint/format checks, and static build; record commands, results, screenshots, missing integrations, and demo-output inspection in `specs/001-initialize-frontend/validation/us2.md`.

**Checkpoint**: A working shell is available. T029–T030 can run together after T028; route/client/config/package integration remains sequential. Private live data is still gated by US3.

## Phase 5: US3 — Sign In and Keep Private Work Private (P1)

**Goal**: Implement provisioned username/password login, restoration, session expiry, and honest logout through real HTTP cookies.

**Independent test**: With two throwaway users, exercise correct/incorrect credentials, throttling, refresh, CSRF/origin rejection, expiry, logout failure/retry, and account switching. Inspect HttpOnly cookie behavior and verify zero auth-token/browser transcript storage. Live verification additionally requires B01.

### Tests first

- [ ] T036 [P] [US3] Add auth adapter/store and HTTP policy tests in `src/lib/api/auth.test.ts`, `src/lib/features/auth/session-store.test.ts`, and `mocks/server/auth.test.ts`, covering CSRF rotation, identity clearing, invalid origins, expiry, request locking, and unconfirmed logout.
- [ ] T037 [P] [US3] Add sign-in/refresh/logout/expiry/account-switch browser journeys in `tests/e2e/auth.spec.ts`, inspecting HttpOnly/SameSite/path flags, absent script-readable auth storage, safe return paths, and private-state clearing.

### Implementation

- [ ] T038 [US3] Implement the four auth routes and server-held mock sessions in `mocks/server/auth.ts` and `mocks/server/sessions.ts`, using throwaway environment credentials, rotation, origin/CSRF validation, production cookie attributes, localhost-only HTTP exceptions, and "30-minute idle timeout and eight-hour absolute timeout" with background activity excluded.
- [ ] T039 [US3] Implement typed auth calls and session state in `src/lib/api/auth.ts` and `src/lib/features/auth/session-store.ts`; enforce "CSRF tokens remain in memory" and "password bytes are preserved exactly", preserve generic credential feedback, and expose anonymous/authenticated/unknown states.
- [ ] T040 [US3] Build the sign-in form in `src/lib/features/auth/SignInForm.svelte` and connect `src/routes/auth/+page.svelte`, including labels, autocomplete, password visibility, pending lock, Enter submission, throttling/network feedback, and no signup controls.
- [ ] T041 [US3] Implement protected bootstrap/return-path validation and user-scope teardown in `src/lib/features/auth/session-lifecycle.ts`, `src/routes/+layout.svelte`, and `src/routes/(app)/+layout.svelte`; load private features only after validation and clear readers/caches on 401 without replaying turns.
- [ ] T042 [US3] Add the user/logout menu in `src/lib/components/layout/UserMenu.svelte`, handling confirmed revocation separately from network failure, providing retry, and notifying the session lifecycle to clear private data only as appropriate.
- [ ] T043 [US3] Add isolated credential/rate-limit/CSRF/expiry/logout-failure scenarios in `mocks/server/auth-scenarios.ts` and register them in `mocks/server/router.ts`; controls must remain mock-process-only and must not reveal account existence.
- [ ] T044 [US3] Run T036–T037 and extend `tests/e2e/auth.spec.ts` as needed to verify repeated activation, cross-origin mutations, no private data before restoration, and expiry during a controlled response; keep HTTPS/live-cookie acceptance explicitly pending until the final live gate.
- [ ] T045 [US3] Record actual auth/demo evidence and unresolved B01/HTTPS checks in `specs/001-initialize-frontend/validation/us3.md`, including commands and redacted cookie-attribute observations without credentials/session values.

**Checkpoint**: Cookie-backed demo auth works independently of the later chat features. Real BFF auth acceptance remains separate.

## Phase 6: US4 — Find and Reopen Conversations (P2)

**Goal**: Restore owned history and saved-chat addresses with pagination, title search, and stale-result protection.

**Independent test**: Use more than 30 seeded chats, rapidly change searches with reversed response order, paginate without duplicates, refresh a known chat URL, inspect unavailable/empty states, and switch accounts. Sending and model-changing may remain controlled until later stories. Live ownership requires B03.

### Tests first

- [ ] T046 [P] [US4] Add read-adapter/list-store tests in `src/lib/api/chats.test.ts` and `src/lib/features/chats/chat-list-store.test.ts`, covering query/cursor encoding, stale generations, deduplication, account reset, and older-page order.
- [ ] T047 [P] [US4] Add title search/pagination/deep-link/mobile selection browser tests in `tests/e2e/history.spec.ts`, using more than 30 chats and asserting unavailable foreign URLs disclose no fixture metadata.

### Implementation

- [ ] T048 [US4] Implement owner-filtered mock list/metadata/message reads in `mocks/server/chats.ts` and deterministic seed data in `mocks/fixtures/chats.ts`, honoring "chat list limit defaults to 30, maximum 100", "title query maximum is 100 characters", and "message page limit defaults to 50, maximum 100".
- [ ] T049 [US4] Implement typed read/pagination adapters in `src/lib/api/chats.ts` using generated schemas, opaque cursors, server ordering, abortable requests, and safe 404/error handling; keep creation/submission for US6.
- [ ] T050 [US4] Implement user-scoped history state in `src/lib/features/chats/chat-list-store.ts` with "title search debounce is 250 ms", query-bound cursors, stale-response rejection, deduplication, and page-one refresh after accepted changes.
- [ ] T051 [US4] Build history rows/search/load-more/empty/error/retry controls in `src/lib/features/chats/ChatHistory.svelte` and `src/lib/features/chats/ChatHistoryItem.svelte`, with keyboard selection, active-route state, and New chat navigation.
- [ ] T052 [US4] Restore saved metadata/message snapshots in `src/lib/features/chat/conversation-store.ts` and `src/lib/features/chat/ConversationView.svelte`, wiring the saved route without generating or altering a conversation; initialize a blank unsaved view at `/`.
- [ ] T053 [US4] Add delayed-list/empty/error/unavailable read scenarios in `mocks/server/chat-scenarios.ts` and register history/navigation in `src/routes/(app)/+layout.svelte`, `src/routes/(app)/+page.svelte`, and `src/routes/(app)/c/[id]/+page.svelte`.
- [ ] T054 [US4] Run T046–T047 and verify pagination/search/account teardown, saved URL refresh, and drawer closure using `tests/e2e/history.spec.ts`; ensure obsolete reads cannot populate another account or conversation.
- [ ] T055 [US4] Record observed history/demo results and unresolved live ownership/persistence checks in `specs/001-initialize-frontend/validation/us4.md`.

**Checkpoint**: Saved history is independently navigable; New chat remains unsaved. Generation is not needed to validate this increment.

## Phase 7: US5 — Choose an Authorized Model (P2)

**Goal**: Select exact authorized IDs, persist per-chat choices, and clearly block unavailable choices or active-run changes.

**Independent test**: Use two permitted models, a valid/no default, a saved unavailable model, an empty catalog, and controlled active-run metadata. Keyboard-search/select, reopen the chat, and confirm rejected unauthorized IDs. Verify selected-ID transmission when US6 lands. Live policy requires B02.

### Tests first

- [ ] T056 [P] [US5] Add catalog/selection/version-conflict tests in `src/lib/api/models.test.ts` and `src/lib/features/models/model-store.test.ts`, including nullable defaults/context windows, unavailable saved selections, and exact ID preservation.
- [ ] T057 [P] [US5] Add keyboard selection/default/empty/error/reload/active-run browser tests in `tests/e2e/models.spec.ts`, confirming explicit replacement and no silent fallback.

### Implementation

- [ ] T058 [US5] Implement authorized mock model discovery and chat model PATCH in `mocks/server/models.ts` and `mocks/server/chats.ts`, rejecting unauthorized/unavailable IDs, active runs, and stale versions while keeping existing assistant model metadata unchanged.
- [ ] T059 [US5] Implement catalog and model-patch adapters in `src/lib/api/models.ts` and `src/lib/api/chats.ts`, preserving exact IDs and translating permission/unavailable/version errors without automatic mutation replay.
- [ ] T060 [US5] Implement selection state in `src/lib/features/models/model-store.ts`, using only a valid server default for new chats, requiring explicit replacement of unavailable saved models, and disabling selection for nonterminal runs.
- [ ] T061 [US5] Build an accessible searchable selector in `src/lib/features/models/ModelSelector.svelte`, including loading/empty/error/retry states, names/availability labels, keyboard navigation, and single-model behavior.
- [ ] T062 [US5] Integrate per-chat selection and response model labels in `src/lib/features/chat/ConversationView.svelte` and `src/lib/features/models/model-store.ts`; persist saved-chat changes with expected versions and keep new-chat choices unsaved until first send.
- [ ] T063 [US5] Run T056–T057 with two permitted, unavailable, empty/error, and single-model scenarios in `tests/e2e/models.spec.ts` and `mocks/fixtures/models.ts`, confirming catalog filtering does not substitute for server-side rejection.
- [ ] T064 [US5] Record selection/demo evidence and unresolved actual catalog/adapter checks in `specs/001-initialize-frontend/validation/us5.md`.

**Checkpoint**: Model selection is independently testable with controlled runs; US6 will verify the actual accepted turn uses the selected ID.

## Phase 8: US6 — Send, Stop, and Recover a Conversation Turn (P2)

**Goal**: Submit one persisted turn, observe safe incremental output, stop intentionally, and recover without duplicate work or text.

**Independent test**: Submit once, then exercise normal completion, lost acknowledgment, unchanged retry, changed-body key conflict, reload/navigation, duplicate/gapped events, EOF, expired replay, timeout, Stop/completion races, and session expiry. Inspect exactly one stored user message/assistant/run per accepted action. Actual restart durability requires B03–B05.

### Tests first

- [ ] T065 [P] [US6] Add transport tests in `src/lib/api/stream.test.ts` for split UTF-8, arbitrary chunk boundaries, CRLF/LF, multiline data, comments, known-event validation, unknown optional types, oversized frames, EOF, replay sequences, and reader cleanup.
- [ ] T066 [P] [US6] Add reducer/action tests in `src/lib/features/chat/turn-state.test.ts` and `src/lib/features/chat/submission-controller.test.ts`, covering stable keys, pending/uncertain state, chat versions, duplicate/gapped events, message-watermark hydration, historical idempotent responses, and terminal races.
- [ ] T067 [P] [US6] Add send/stream/Stop/recovery browser journeys in `tests/e2e/chat.spec.ts`, including Enter/Shift+Enter/IME, draft preservation, exact model ID, navigation, reload, expired session, malicious content, and scroll/older-message behavior.

### Implementation

- [ ] T068 [US6] Implement mock chat creation/turn acceptance in `mocks/server/chat-mutations.ts`, `mocks/server/idempotency.ts`, and `mocks/server/store.ts`, enforcing "message content must contain non-whitespace text", "message content maximum is 32,000 characters", "idempotency retention is at least 24 hours", separate create/turn keys, authorization before idempotency replay, and replay before current version/active-run checks.
- [ ] T069 [US6] Implement deterministic mock execution/cancel behavior in `mocks/server/runs.ts` and `mocks/server/worker.ts`, honoring "initial run deadline is 120 seconds", one active run per chat, fixed run model, deterministic 80-character first-message titles, and one authoritative terminal outcome; document that memory reset cannot prove production durability.
- [ ] T070 [US6] Implement mock event replay/stream subscriptions in `mocks/server/events.ts`, atomically updating in-memory event/message/watermark state; enforce "event sequences are contiguous and strictly increasing within a run", "SSE id equals seq and event equals type", and "active events and terminal events for at least 24 hours are retained", plus 15-second heartbeats/session checks and 410 recovery responses using controlled clocks.
- [ ] T071 [US6] Extend mutation adapters in `src/lib/api/chats.ts` and add snapshots/cancellation in `src/lib/api/runs.ts`, using exact catalog IDs, current expected versions/CSRF, stable action identities, safe run errors, and explicit server cancellation separate from request abort.
- [ ] T072 [US6] Implement the fetch SSE decoder in `src/lib/api/stream.ts` with generated event validation, incremental UTF-8/framing, replay cursors, a 1 MiB frame-buffer cap, bounded cleanup, protocol-error reporting, and EOF-as-interruption behavior.
- [ ] T073 [US6] Implement the pure reducer in `src/lib/features/chat/turn-state.ts`, keyed by chat/run/message, appending each event once, recovering gaps, hydrating from the assistant snapshot's own watermark, replacing text on message completion, and accepting only authoritative terminal outcomes.
- [ ] T074 [US6] Implement action orchestration in `src/lib/features/chat/submission-controller.ts`: create on first send, update the saved-chat URL before turn submission, reuse unchanged uncertain-action keys, preserve rejected/uncertain drafts in memory, and reconcile historical replay results without overwriting newer metadata or automatically regenerating after refresh/authentication.
- [ ] T075 [US6] Implement observation/recovery in `src/lib/features/chat/run-controller.ts` with 1/2/4/8/16-second jittered reconnects, five-failure stop/manual retry, two-second fallback status/message polling, snapshot watermark reset, 401 teardown, 410 recovery, and navigation detachment without cancellation.
- [ ] T076 [US6] Implement safe formatted content and inert copyable code in `src/lib/features/chat/MessageContent.svelte` and `src/lib/features/chat/CodeBlock.svelte`, disabling raw HTML/remote embeds, sanitizing links, and containing horizontal code overflow.
- [ ] T077 [US6] Build `src/lib/features/chat/MessageComposer.svelte` with labeled Send/Stop, whitespace/model/active-run/32,000-character guards, Enter/Shift+Enter/IME handling, duplicate locks, recoverable drafts, and stopping state until terminal acknowledgment.
- [ ] T078 [US6] Build ordered transcript/older-page controls in `src/lib/features/chat/MessageList.svelte` and `src/lib/features/chat/scroll-controller.ts`, preserving reading position, batching deltas per animation frame, showing partial failure/cancel status and model labels, and offering jump-to-latest.
- [ ] T079 [US6] Integrate controllers, composer, transcript, and model/history updates in `src/lib/features/chat/ChatPage.svelte`, `src/lib/features/chat/conversation-store.ts`, and both app page routes; refresh recent ordering after acceptance/termination and reject stale chat/account events.
- [ ] T080 [US6] Add deterministic lost-response/duplicate/gap/malformed/410/429/503/timeout/cancel-race/session-expiry scenarios in `mocks/server/run-scenarios.ts` and register the five turn/run operations in `mocks/server/router.ts`, keeping fault controls local to the mock.
- [ ] T081 [US6] Run T065–T067 and HTTP semantic assertions in `tests/integration/turns.test.ts`, proving unchanged retries return one turn, changed keys conflict, model/version ownership is checked, partial output remains accurate, and accepted demo work resumes observation without another generation.
- [ ] T082 [US6] Measure pending/delta rendering and inspect long-transcript navigation/scroll/keyboard behavior in `tests/e2e/chat.spec.ts`, separating browser responsiveness from controlled queue/generation delays and avoiding logs of user content.
- [ ] T083 [US6] Record observed turn/demo evidence and unresolved durability/inference/edge-stream checks in `specs/001-initialize-frontend/validation/us6.md`; do not classify mock restart resets as successful live restart recovery.

**Checkpoint**: All five requested frontend capabilities work together in a clearly labeled demo. A live release still requires the cross-cutting and external gates below.

## Phase 9: Polish and Cross-Cutting Acceptance

**Purpose**: Finish T06/T07 evidence, production safety, and explicit B01–B05 live acceptance. Tasks requiring unprovided services remain pending rather than fabricating a passing result.

- [ ] T084 Wire contract validation/generation/compatibility, type/lint/format/unit/e2e/build checks into `package.json` and `.github/workflows/ci.yml`, requiring tests to exist and generated artifacts to match the recorded baseline; CI configuration alone does not imply GitHub execution occurred.
- [ ] T085 Configure and achieve 80% statement/branch coverage for API/stream/state modules in `vitest.config.ts`; record actual results and meaningful uncovered behavior in `specs/001-initialize-frontend/validation/coverage.md`.
- [ ] T086 [P] Review primary keyboard journeys, focus, contrast, reduced motion, and 360/768/1440px layouts using `tests/e2e/accessibility.spec.ts`; save redacted screenshots/browser versions/findings in `specs/001-initialize-frontend/validation/accessibility.md` and fix material defects before acceptance.
- [ ] T087 [P] Implement reproducible startup/pending/delta measurements in `tests/e2e/performance.spec.ts` and record workload/hardware/browser and two-second/100-ms results in `specs/001-initialize-frontend/validation/performance.md`, separating service latency.
- [ ] T088 Validate production SPA fallback, API-first routing, missing-asset 404s, cache/security headers, and exclusion of mocks/fixtures/private values in `tests/integration/static-host.test.ts` and `specs/001-initialize-frontend/validation/build.md`; record actual bundle inspection rather than assuming tree shaking.
- [ ] T089 Add explicitly configured two-user live boundary tests in `tests/integration/live-bff.test.ts` for B01/B02/B03 auth, CSRF, private-resource/model rejection, durable reads, versions, and idempotency; document missing prerequisites as blocked in `specs/001-initialize-frontend/validation/live.md`, not a passing skip.
- [ ] T090 Complete actual HTTPS/edge/inference and owner-coordinated restart checks for B04/B05 in `tests/e2e/live-release.spec.ts` and `specs/001-initialize-frontend/validation/live.md`, including unbuffered SSE, revocation, accepted-run recovery, timeout/cancellation races, and no duplicate commits; obtain separate authorization before any external mutation/restart outside existing scope.
- [ ] T091 Build the FR-001–FR-026/SC-001–SC-009 evidence matrix in `specs/001-initialize-frontend/validation/acceptance.md`, linking actual story/check results, baseline/build/model/backend versions, and unresolved owners; require US1–US6 plus live evidence for v0.1 acceptance.
- [ ] T092 Synchronize implemented behavior, actual scripts, contract decisions, and evidence links in `AGENTS.md`, `docs/CODEX_GUIDE.md`, `docs/APIS.md`, `docs/Architecture.md`, `docs/PRD.md`, `docs/TASKS.md`, and `docs/RELEASE.md`; mark only acceptance-backed roadmap/task items complete and retain deferred RAG/agent work.
- [ ] T093 Prepare the reviewable release-candidate record in `specs/001-initialize-frontend/validation/release-candidate.md` and `docs/RELEASE.md`, including immutable artifact/build IDs, known limitations, compatible rollback version, and precise demo/live label; promotion/publishing requires its authorized release scope and is not performed by this task list.

## Dependencies and Execution Order

```mermaid
flowchart LR
  S[Setup T001–T005] --> F[Foundation T006–T010]
  F --> U1[US1 T011–T023: contract MVP]
  U1 --> U2[US2 T024–T035: template]
  U2 --> U3[US3 T036–T045: auth]
  U3 --> U4[US4 T046–T055: history]
  U4 --> U5[US5 T056–T064: models]
  U5 --> U6[US6 T065–T083: turns]
  U6 --> P[Cross-cutting T084–T088]
  B[Actual T00 / B01–B05 dependencies] --> L[Live gates T089–T090]
  P --> L
  L --> R[Evidence / candidate T091–T093]
```

All stories depend on Foundation and follow their specification priority/order. They are independently **testable increments**, not a claim that their integration dependencies disappear. Isolated tests may use contract-controlled responses; production code must not gain bypasses. Within each story, tests precede implementation, schemas/state precede adapters/controllers, and integration/evidence follow the relevant units.

| Roadmap item | Detailed tasks |
| --- | --- |
| T00 integration decisions | T001–T002; actual unresolved decisions close at T089–T091 |
| B00 executable baseline | T006–T023 / US1 |
| T01 working template | T024–T035 / US2; shared package setup in T002–T005 |
| T02 authentication | T036–T045 / US3 |
| T03 history | T046–T055 / US4 |
| T05 models | T056–T064 / US5 |
| T04 turns | T065–T083 / US6 |
| T06/T07 verification/candidate | T084–T093 |
| B01–B05 actual services | Separate owners/repositories; prerequisites/evidence in T089–T091, never implemented by modifying siblings here |

### Ready parallel groups and examples

Run only the tasks in a row together after its prerequisite. These are execution examples, not instructions to spawn agents now. Other tasks remain sequential unless a new dependency-safe split is documented.

| Scope | Prerequisite | Parallel tasks and distinct files |
| --- | --- | --- |
| Setup | T002 | T003 formatting/lint config; T004 environment/ignore files |
| Foundation | T006 | T007 schema registry; T008 HTTP helper; T009 environment/clock helpers |
| US1 | Foundation | T011 manifest tests; T012 generation/compatibility tests |
| US1 schema work | T013 and test-first checkpoint | T014 auth/errors; T015 models; T016 chats; T017 runs/events; join before T018 |
| US2 | US1 | T024 mode tests; T025 shell browser tests |
| US2 components | T028 and test-first checkpoint | T029 shell/theme; T030 generic UI; join before T031 |
| US3 | US2 | T036 adapter/session/mock auth tests; T037 browser auth tests |
| US4 | US3 | T046 adapter/history state tests; T047 history browser tests |
| US5 | US4 | T056 adapter/model state tests; T057 selector browser tests |
| US6 | US5 | T065 byte/event parser tests; T066 reducer/action tests; T067 chat browser tests |
| Cross-cutting | T085 | T086 accessibility evidence; T087 performance evidence |

Never run package/lockfile wiring or shared route/store/router edits concurrently. US2/US3/US4/US5/US6 integration tasks intentionally reuse those files after their predecessors finish.

## Requirement Coverage

| Specification requirements | Principal tasks |
| --- | --- |
| FR-001–FR-005: baseline, variants, compatibility, provisional ownership | T001, T011–T023, T089–T091 |
| FR-006–FR-008: reproducibility, shell, demo/output separation | T002–T010, T024–T035, T088 |
| FR-009–FR-012: auth, security, privacy | T036–T045, T076, T088–T090 |
| FR-013–FR-015: history, lazy creation, stale state, older pages | T046–T055, T068, T074–T075, T078–T079 |
| FR-016–FR-017: exact authorized models and persistence | T056–T064, T069, T071, T079, T089 |
| FR-018–FR-020: drafts, atomic acceptance, idempotency/concurrency | T065–T069, T071, T073–T074, T077, T081, T089–T090 |
| FR-021–FR-023: streaming, recovery, cancellation, safe rendering | T065–T067, T070–T083, T090 |
| FR-024: accessibility/responsiveness | T029–T031, T040, T051, T061, T076–T078, T086 |
| FR-025–FR-026: honest evidence and delivery order | Per-story evidence tasks; T084–T093; dependency graph |

## Implementation Strategy

1. **Contract MVP**: Complete Setup, Foundation, and US1 (T001–T023). Validate the baseline independently and retain explicit provisional/live blockers. This MVP delivers agreement tooling, not an end-user chat app.
2. **Reviewable UI**: Add US2, then US3; validate the shell and real mock-cookie lifecycle. Keep controlled responses confined to tests and the local mock.
3. **Incremental user value**: Add history, models, then turns in US4 → US5 → US6 order. Validate each story at its checkpoint without discarding earlier tests.
4. **Live v0.1**: Complete cross-cutting checks and actual B01–B05 evidence before the candidate record. Missing services may leave these tasks pending while a correctly labeled demo is reviewable.
5. **Deferred work**: RAG, uploads, approvals, tools, sharing, rename/delete, and multi-model comparison stay in the roadmap's deferred backlog. They are not first-iteration execution tasks.

**Planned totals**: 93 tasks: Setup 5, Foundation 5, US1 13, US2 12, US3 10, US4 10, US5 9, US6 19, cross-cutting 10. Completion requires implemented behavior and observed acceptance evidence; generating this document completes none of these checkboxes.
