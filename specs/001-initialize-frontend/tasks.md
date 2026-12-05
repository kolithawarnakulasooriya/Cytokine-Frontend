# Tasks: Initialize Cytokine Frontend and Executable Contracts

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [HTTP](contracts/http.md), [events](contracts/events.md), [validation](contracts/validation.md), [quickstart.md](quickstart.md), and [docs/TASKS.md §3](../../docs/TASKS.md#3-first-iteration-frontend-delivery).

**Regenerated**: 2026-12-05, focused on the requested “First iteration: frontend delivery” section. Task IDs and checkbox states are preserved.

**Governance**: Constitution v1.0.0 and [AGENTS.md](../../AGENTS.md). Local implementation tasks are complete with the evidence linked below; T089, T090, and T093 remain pending on external live prerequisites. This file is the executable breakdown; `docs/TASKS.md` remains the release roadmap with its original T00–T07/B00–B05 identifiers.

**Tests**: Explicitly required by spec FR-003/FR-025, SC-001–SC-009, and the constitution. Write story tests before their implementation, observe the relevant failures, then make them pass. Do not use no-tests success flags or equate mocks with live evidence.

## Selected scope

The requested roadmap section selects **T01–T07 frontend delivery**, represented by **70 tasks, T024–T093**. Keep **T001–T023 (23 setup/contract tasks)** as the prerequisite track: they are not additional frontend product stories or evidence of completed work. The existing feature specification's labels remain US2–US6 for the five frontend stories; US1 remains their contract prerequisite.

| Roadmap capability | Spec story | Task range | Count | Independent acceptance |
| --- | --- | --- | --- | --- |
| T01 working template | US2, P1 | T024–T035 | 12 | Clean startup, responsive demo shell, controlled deep links, explicit modes, clean production output |
| T02 cookie sign-in | US3, P1 | T036–T045 | 10 | Real HTTP cookie login/refresh/expiry/logout, two-user state isolation |
| T03 chat list | US4, P2 | T046–T055 | 10 | More than 30 chats, pagination/latest search, saved read snapshots, unavailable URLs |
| T05 model selection | US5, P2 | T056–T064 | 9 | Exact IDs/defaults, saved selection, unavailable/empty states, active-run lock |
| T04 chat interface | US6, P2 | T065–T083 | 19 | One accepted turn, streaming/Stop, snapshot recovery, no duplicated work or text |
| T06/T07 quality, evidence, candidate | Cross-cutting | T084–T093 | 10 | Local checks plus explicit actual-service and release evidence gates |

**Entry condition**: Finish or provide acceptance evidence for T001–T023 before their consumers. A documented provisional B00 baseline can unblock local frontend work; missing backend ownership or deployments cannot be silently treated as complete. The local template and executable provisional baseline are implemented; live agreement remains pending.

**Delivery boundaries**: T024–T083 implement/test the five frontend capabilities; T084–T088 establish local quality/build evidence; T089–T090 require actual service access and authorized owner coordination; T091–T093 assemble acceptance and candidate evidence. Actual B01–B05 service implementations remain external dependencies. Review-checklist markers are independent of this selection and remain unchanged.

**Frontend MVP**: US2 working template, T024–T035, after the prerequisite track. Add US3 → US4 → US5 → US6 for the complete interactive demo; live v0.1 additionally requires the final actual-service gates.

## Format and path conventions

Task format is `- [ ] Tnnn [P?] [USn?] Description with exact file paths`. `[P]` permits concurrent work only within the ready groups specified below, on distinct files. Shared wiring, package/lockfile edits, schema generation, and feature integration stay sequential.

Paths are relative to the repository root. Source, contract, test, and evidence paths describe the implemented local delivery and pending live verification boundary. No task authorizes sibling-repository changes, infrastructure deployment, or invented backend approval.

## Phase 1: Setup — minimal shared tooling

**Track**: Prerequisite to the selected frontend delivery.

**Purpose**: Establish local contract tooling before the UI, preserving the roadmap's dependency-equivalent B00 → T01 order. Exact compatible toolchain versions are selected here, not guessed from the reference application.

- [X] T001 Create the T00 decision register in `docs/INTEGRATION_DECISIONS.md`, recording actual known owners/configuration and explicitly unresolved BFF, account, tenant, host, model, and durability decisions; adopt only a provisional local contract while live dependencies remain unresolved.
- [X] T002 Initialize `package.json`, `package-lock.json`, `.node-version`, and `tsconfig.json` with mutually supported Node/npm/Svelte/SvelteKit/adapter/Vite/TypeScript and contract/test dependencies; record exact engine/peer metadata, source dates, resolved versions, and later clean-install/check/build evidence in `docs/INTEGRATION_DECISIONS.md` before describing compatibility as verified.
- [X] T003 [P] Configure two-space/single-quote formatting and non-mutating lint checks in `eslint.config.js`, `.prettierrc`, and `.prettierignore`, following the naming/style rules in `AGENTS.md`.
- [X] T004 [P] Add `.gitignore` and placeholder-only `.env.example` for loopback mock credentials and development-only `CYTOKINE_BFF_ORIGIN`; exclude secrets, generated build/cache output, and private browser configuration.
- [X] T005 Document the verified toolchain/bootstrap boundary in `README.md`, distinguishing planned app scripts from commands available after each increment and keeping missing live configuration explicit.

**Checkpoint**: Minimal npm tooling and provisional integration scope are recorded; no application feature is complete.

## Phase 2: Foundational — shared validation/test infrastructure

**Track**: Prerequisite to the selected frontend delivery.

**Purpose**: Complete these prerequisites before any story. Keep foundations generic; business schemas and application behavior belong to their stories.

- [X] T006 Configure fail-on-missing-tests Vitest execution in `vitest.config.ts` and contract test setup in `tests/contract/setup.ts`; wire the initial test command in `package.json` and update `package-lock.json` sequentially.
- [X] T007 [P] Implement reusable JSON/YAML loading, reference resolution, and strict JSON Schema 2020-12 compilation helpers in `scripts/contracts/schema-registry.ts`; expose clear nonzero errors without authoring story schemas here.
- [X] T008 [P] Implement the cookie-aware Node HTTP test helper in `tests/helpers/bff-client.ts`, supporting request origins, JSON/CSRF headers, status inspection, and request IDs without embedding credentials or implementing auth policy.
- [X] T009 [P] Add isolated loopback-port, test-user environment, and controllable-clock helpers in `tests/helpers/environment.ts` and `tests/helpers/clock.ts`; prohibit pointing mock test controls at real-service environments.
- [X] T010 Define validation/generation/compatibility command expectations and evidence rules in `docs/CONTRACT_WORKFLOW.md`, including explicit initial-baseline adoption and blocked live checks; do not advertise unimplemented scripts as passing.

**Checkpoint**: Generic checking and test infrastructure is ready. T007–T009 may run together after T006; story dependencies still apply.

## Phase 3: US1 — Agree on a Checkable Service Contract (P1, prerequisite)

**Track**: Contract prerequisite, outside the selected five frontend product stories. Keep its pending tasks visible because generated adapters and HTTP mock consumers depend on them.

**Goal**: Make the complete proposed browser boundary versioned, machine-checkable, and consumable before UI delivery.

**Independent test**: Run the contract checker on all valid/invalid examples, deliberately remove a required variant, corrupt a payload, and change a required contract incompatibly in a disposable copy. Each defect must fail; deterministic generation must be current. Record provisional status when actual backend agreement is unavailable.

### Tests first

- [X] T011 [P] [US1] Add checker/coverage tests in `tests/contract/manifest.test.ts` for all 14 operations, declared status/header/error variants, six SSE variants, missing files/examples, malformed references, unexpected verdicts, and schema-valid error responses in rejection scenarios.
- [X] T012 [P] [US1] Add generation/compatibility tests in `tests/contract/generation.test.ts` and `tests/contract/compatibility.test.ts`, covering stale output, required-field/enum breakage, explicit initial adoption, and a shared baseline revision across consumers.

### Implementation

- [X] T013 [US1] Introduce `contracts/baseline.json` with "one recorded baseline version", provisional/agreed status, source and generator provenance, actual acknowledgments only, and unresolved T00/live blockers; link the version from `docs/INTEGRATION_DECISIONS.md`.
- [X] T014 [P] [US1] Define auth/error payloads and safe error codes in `contracts/schemas/auth.schema.json` and `contracts/schemas/errors.schema.json`; enforce "The named canonical response fields above are required unless explicitly described as nullable; omission is distinct from `null`."; `SessionView` requires "`user`, `csrf_token`, both expiry timestamps" and excludes the opaque cookie ID. Document "30-minute idle timeout and eight-hour absolute timeout" as behavior requiring separate scenario evidence.
- [X] T015 [P] [US1] Define catalog schemas and semantic example rules in `contracts/schemas/models.schema.json`: "context_window may be null", "default_model_id may be null", and "a non-null default references an available authorized item"; require "`items` array and nullable `default_model_id`; model `context_window` may be null" and preserve opaque exact model IDs.
- [X] T016 [P] [US1] Define chat/message/page/mutation schemas in `contracts/schemas/chats.schema.json`: "title is capped at 80 characters", "active_run_id may be null", "role is user or assistant", "status is pending, streaming, complete, failed, or cancelled", "client_message_id is a UUID for user messages and null for assistant messages", "model_id, run_id, and last_event_seq are null for user messages", and "assistant last_event_seq starts at zero". Enforce "Positive integer `version`; nullable `active_run_id`; exact selected `model_id`", "Sequence is server-assigned and positive", user "`role=user`, `status=complete`, UUID `client_message_id`; `model_id`, `run_id`, `last_event_seq` are null", and assistant "`role=assistant`; `client_message_id=null`; non-null `model_id`, `run_id`, integer `last_event_seq >= 0`"; keep optimistic rows outside canonical server-message variants.
- [X] T017 [P] [US1] Define run snapshots and six event schemas in `contracts/schemas/runs.schema.json` and `contracts/schemas/events.schema.json`: "run status is queued, running, cancelling, completed, failed, or cancelled", "completed, failed, and cancelled are terminal", "IDs, model, enum status, integer `last_event_seq >= 0`, required nullable `error`", and "Failed status carries a safe `{code, message}` error; other statuses carry null." Require event "`run_id`, positive integer `seq`, string `type`, discriminated event fields", enforce "Timestamps are ISO 8601 UTC strings.", and check matching run/chat/message/pinned-model identities.
- [X] T018 [US1] Encode all 14 operations in `contracts/openapi.yaml` with the stable operation IDs, request/success representations, security contexts, and applicable failure matrix from `specs/001-initialize-frontend/contracts/http.md`; retain query bounds, required/nullable fields, bodyless 204 logout, cancellation `{}`/`{run}`, and event components. Enforce "Model IDs, resource IDs, and cursors are opaque strings." Reject unauthorized mutation fields while tolerating compatible additive response fields.
- [X] T019 [US1] Create `contracts/examples/manifest.json` and referenced fixtures under `contracts/examples/`, ensuring "every declared HTTP operation/status/error and SSE event variant has positive and negative coverage"; distinguish `schema` expected-valid/invalid payloads from `scenario` expected-denial/effect cases, include all field relations/bounds, and represent a 204 response as absent content rather than JSON.
- [X] T020 [US1] Implement inventory, manifest, and expected-verdict checking in `scripts/contracts/check.ts` and `scripts/contracts/semantic-checks.ts` per `specs/001-initialize-frontend/contracts/validation.md`; derive required coverage from the declared baseline, fail missing/duplicate/stale cases or malformed local references, and check nullable/default/identity relations. A described semantic scenario is not a passing service observation.
- [X] T021 [US1] Implement deterministic type/standalone-validator generation in `scripts/contracts/generate.ts`, producing `src/lib/api/generated/contracts.ts`, `src/lib/api/generated/validators.js`, and `src/lib/api/generated/validators.d.ts`; add check-only mode and avoid runtime browser schema compilation or handwritten duplicate types.
- [X] T022 [US1] Implement conservative directed compatibility checks in `scripts/contracts/check-compatibility.ts` against an explicit immutable prior baseline: reject supported known breaking request/response changes, flag unsupported schema or session/idempotency/order/cancellation changes for review plus scenario evidence, and require recorded initial adoption when no prior baseline exists; never claim static comparison proves arbitrary behavior.
- [X] T023 [US1] Wire `contracts:check`, `contracts:generate`, `contracts:check-generated`, and `contracts:compat` in `package.json`, run T011–T012, and record observed results plus actual agreement/provisional status in `specs/001-initialize-frontend/validation/us1.md` and `docs/CONTRACT_WORKFLOW.md`.

**Checkpoint**: US1 is independently reviewable without a running frontend. Schema and generator work does not mark backend policy or UI delivery complete. After T013, T014–T017 are a separate ready parallel group; join before T018.

## Phase 4: US2 — Start a Repeatable Working Frontend (P1)

**Track**: Selected frontend delivery; first frontend MVP.

**Goal**: Run a responsive static app and real HTTP demo environment from documented clean-copy setup.

**Independent test**: Install/start the demo, inspect themes and narrow/wide layouts, and open a saved-chat route using controlled responses. Missing real-service configuration must fail. Production artifacts must exclude mocks/private configuration. Controlled shell responses do not establish cookie auth.

### Tests first

Author T024–T025 first. The Node mode tests use Foundation's runner. T026–T028 bootstrap the browser runner/host; then observe the missing-shell assertions fail before T029–T031 add their behavior. Final harness/coverage integration in T033 extends that bootstrap rather than being a prerequisite hidden after the tests.

- [X] T024 [P] [US2] Add mode/configuration tests in `scripts/dev/config.test.ts` for explicit mock/real mode, loopback-only controls, required real origin, production rejection of test-only modes, and absence of provider/private values in public definitions.
- [X] T025 [P] [US2] Add shell/deep-link browser tests in `tests/e2e/shell.spec.ts`, using test-only controlled session/chat responses for unfinished stories; assert demo labeling, theme, responsive navigation, loading/empty/error states, and saved-route shell resolution. Write tests before UI behavior, then observe relevant failures once T026–T028 provide their runner/host; cookie login and full saved content remain US3–US5 acceptance.

### Implementation

- [X] T026 [US2] Scaffold the static SvelteKit app in `vite.config.ts` (SvelteKit 3 replaces the legacy `svelte.config.js`), `src/app.html`, `src/app.css`, and `src/routes/+layout.ts`; configure browser rendering, SPA fallback, strict typing, Tailwind, and the initial Svelte/Playwright harness in `vitest.config.ts` and `playwright.config.ts`. Pin supported UI/test dependencies and bootstrap scripts in `package.json`/`package-lock.json` before implementing shell behavior.
- [X] T027 [US2] Create the loopback Node HTTP entry/router and isolated development state in `mocks/server/index.ts`, `mocks/server/router.ts`, and `mocks/server/store.ts`; apply no-store/error/request-ID handling and keep server/fixture imports outside browser source.
- [X] T028 [US2] Implement explicit startup and Vite proxy loading in `scripts/dev/start.ts`, `scripts/dev/config.ts`, and `vite.config.ts`; wire `dev:mock`/`dev` in `package.json`, process cleanup, a development-only demo flag, and clear missing-real-configuration failure without fallback. Configure fault modes through test/process fixtures only; run T025 against the ready host and observe missing-shell failures before T029–T031.
- [X] T029 [P] [US2] Implement design tokens/theme preferences and responsive shell primitives in `src/lib/components/layout/AppShell.svelte`, `src/lib/components/layout/SidebarDrawer.svelte`, `src/lib/features/theme/theme-store.ts`, and `src/lib/styles/tokens.css`, including focus management and reduced motion.
- [X] T030 [P] [US2] Implement reusable labeled buttons/inputs and loading/empty/error/retry views in `src/lib/components/ui/Button.svelte`, `src/lib/components/ui/TextField.svelte`, and `src/lib/components/ui/AsyncState.svelte`; keep deferred-feature controls absent.
- [X] T031 [US2] Wire thin shell routes in `src/routes/+layout.svelte`, `src/routes/auth/+page.svelte`, `src/routes/(app)/+layout.svelte`, `src/routes/(app)/+page.svelte`, and `src/routes/(app)/c/[id]/+page.svelte`, with explicit unknown/fixture states and no production authentication bypass.
- [X] T032 [US2] Implement the generated-schema-aware HTTP/error boundary in `src/lib/api/client.ts` and `src/lib/api/errors.ts`, with relative `/api/v1`, included cookies, in-memory CSRF attachment, request IDs, abort support, known required/nullable payload validation with additive response tolerance, and unauthorized callbacks; keep identity, routing, and turn state in their feature controllers.
- [X] T033 [US2] Finalize Svelte Testing Library, Playwright fixtures, and production-style static routing in `vitest.config.ts`, `playwright.config.ts`, and `scripts/serve-static.ts`, extending the T026 bootstrap harness; complete check/lint/format/unit/coverage/e2e/build/preview scripts in `package.json`, verify their failure behavior, and exclude test/mock imports from production.
- [X] T034 [US2] Update `README.md` and `.env.example` with observed setup commands, browser installation, demo credentials supplied through local environment, real-BFF proxy configuration, mock reset limitations, and production routing requirements.
- [X] T035 [US2] Run clean-copy setup, shell tests, type/lint/format checks, and static build; record commands, results, screenshots, missing integrations, and demo-output inspection in `specs/001-initialize-frontend/validation/us2.md`.

**Checkpoint**: A working shell is available. T029–T030 can run together after T028; route/client/config/package integration remains sequential. Private live data is still gated by US3.

## Phase 5: US3 — Sign In and Keep Private Work Private (P1)

**Goal**: Implement provisioned username/password login, restoration, session expiry, and honest logout through real HTTP cookies.

**Independent test**: With two throwaway users, exercise correct/incorrect credentials, throttling, refresh, CSRF/origin rejection, expiry, logout failure/retry, and account switching. Inspect HttpOnly cookie behavior and verify zero auth-token/browser transcript storage. Live verification additionally requires B01.

### Tests first

- [X] T036 [P] [US3] Add auth contract/adapter/state and HTTP-policy tests in `src/lib/api/auth.test.ts`, `src/lib/features/auth/session-store.test.ts`, and `mocks/server/auth.test.ts`, consuming US1's auth operation/fixture baseline; cover schema-valid denial responses, CSRF rotation, cookie/bootstrap behavior, idle renewal exclusions, identity clearing, invalid origins, request locking, and unconfirmed logout.
- [X] T037 [P] [US3] Add sign-in/refresh/logout/expiry/account-switch browser journeys in `tests/e2e/auth.spec.ts`, inspecting HttpOnly/SameSite/path flags, absent script-readable auth storage, safe return paths, and private-state clearing.

### Implementation

- [X] T038 [US3] Implement the four auth routes and mock sessions in `mocks/server/auth.ts` and `mocks/server/sessions.ts` with environment-provided throwaway users, rotation, Origin/CSRF validation, production cookie attributes, and localhost-only HTTP exceptions. Enforce "30-minute idle timeout and eight-hour absolute timeout": only successful authenticated chat creation/model change/turn submission/cancellation renew idle expiry within the absolute deadline; reads, session/CSRF probes, status polling, and heartbeats do not. Keep logout 204 bodyless.
- [X] T039 [US3] Implement typed auth calls and session state in `src/lib/api/auth.ts` and `src/lib/features/auth/session-store.ts`; enforce "CSRF tokens remain in memory" and "password bytes are preserved exactly", preserve generic credential feedback, and expose anonymous/authenticated/unknown states.
- [X] T040 [US3] Build the sign-in form in `src/lib/features/auth/SignInForm.svelte` and connect `src/routes/auth/+page.svelte`, including labels, autocomplete, password visibility, pending lock, Enter submission, throttling/network feedback, and no signup controls.
- [X] T041 [US3] Implement protected bootstrap/return-path validation and user-scope teardown in `src/lib/features/auth/session-lifecycle.ts`, `src/routes/+layout.svelte`, and `src/routes/(app)/+layout.svelte`; load private features only after validation and clear readers/caches on 401 without replaying turns.
- [X] T042 [US3] Add the user/logout menu in `src/lib/components/layout/UserMenu.svelte`, handling confirmed revocation separately from network failure, providing retry, and notifying the session lifecycle to clear private data only as appropriate.
- [X] T043 [US3] Add isolated credential/rate-limit/CSRF/expiry/logout-failure scenarios in `mocks/server/auth-scenarios.ts` and register them in `mocks/server/router.ts`; controls must remain mock-process-only and must not reveal account existence.
- [X] T044 [US3] Run T036–T037 and extend `tests/e2e/auth.spec.ts` as needed to verify repeated activation, cross-origin mutations, no private data before restoration, and expiry during a controlled response; keep HTTPS/live-cookie acceptance explicitly pending until the final live gate.
- [X] T045 [US3] Record actual auth/demo evidence and unresolved B01/HTTPS checks in `specs/001-initialize-frontend/validation/us3.md`, including commands and redacted cookie-attribute observations without credentials/session values.

**Checkpoint**: Cookie-backed demo auth works independently of the later chat features. Real BFF auth acceptance remains separate.

## Phase 6: US4 — Find and Reopen Conversations (P2)

**Goal**: Restore owned history and saved-chat addresses with pagination, title search, and stale-result protection.

**Independent test**: Use more than 30 seeded chats, rapidly change searches with reversed response order, paginate without duplicates, refresh a known chat URL, inspect unavailable/empty states, and switch accounts. Sending and model-changing may remain controlled until later stories. Live ownership requires B03.

### Tests first

- [X] T046 [P] [US4] Add baseline-backed read-adapter/list-state tests in `src/lib/api/chats.test.ts` and `src/lib/features/chats/chat-list-store.test.ts` for history/message operation payloads and rejection variants, query/cursor encoding, required nullable page fields, stale generations, deduplication, account reset, and ascending older-page order.
- [X] T047 [P] [US4] Add title search/pagination/deep-link/mobile selection browser tests in `tests/e2e/history.spec.ts`, using more than 30 chats and asserting unavailable foreign URLs disclose no fixture metadata.

### Implementation

- [X] T048 [US4] Implement owner-filtered mock history/metadata/message reads in `mocks/server/chats.ts` with deterministic seeds in `mocks/fixtures/chats.ts`, honoring "chat list limit defaults to 30, maximum 100", "title query maximum is 100 characters", and "message page limit defaults to 50, maximum 100"; return "Required `items` and nullable `next_cursor` / `next_before` respectively", preserving query-scoped opaque cursors and distinct newest-first chat versus ascending message order.
- [X] T049 [US4] Implement typed read/pagination adapters in `src/lib/api/chats.ts` using generated schemas, opaque cursors, server ordering, abortable requests, and safe 404/error handling; keep creation/submission for US6.
- [X] T050 [US4] Implement user-scoped history state in `src/lib/features/chats/chat-list-store.ts` with "title search debounce is 250 ms", query-bound cursors, stale-response rejection, deduplication, and page-one refresh after accepted changes.
- [X] T051 [US4] Build history rows/search/load-more/empty/error/retry controls in `src/lib/features/chats/ChatHistory.svelte` and `src/lib/features/chats/ChatHistoryItem.svelte`, with keyboard selection, active-route state, and New chat navigation.
- [X] T052 [US4] Restore saved metadata/message snapshots in `src/lib/features/chat/conversation-store.ts` and `src/lib/features/chat/ConversationView.svelte`, wiring the saved route without generating or altering a conversation; initialize a blank unsaved view at `/`.
- [X] T053 [US4] Add delayed-list/empty/error/unavailable read scenarios in `mocks/server/chat-scenarios.ts` and register history/navigation in `src/routes/(app)/+layout.svelte`, `src/routes/(app)/+page.svelte`, and `src/routes/(app)/c/[id]/+page.svelte`.
- [X] T054 [US4] Run T046–T047 and verify pagination/search/account teardown, saved URL refresh, and drawer closure using `tests/e2e/history.spec.ts`; ensure obsolete reads cannot populate another account or conversation.
- [X] T055 [US4] Record observed history/demo results and unresolved live ownership/persistence checks in `specs/001-initialize-frontend/validation/us4.md`.

**Checkpoint**: Saved history is independently navigable; New chat remains unsaved. Generation is not needed to validate this increment.

## Phase 7: US5 — Choose an Authorized Model (P2)

**Goal**: Select exact authorized IDs, persist per-chat choices, and clearly block unavailable choices or active-run changes.

**Independent test**: Use two permitted models, a valid/no default, a saved unavailable model, an empty catalog, and controlled active-run metadata. Keyboard-search/select, reopen the chat, and confirm rejected unauthorized IDs. Verify selected-ID transmission when US6 lands. Live policy requires B02.

### Tests first

- [X] T056 [P] [US5] Add baseline-backed catalog/selection/version tests in `src/lib/api/models.test.ts` and `src/lib/features/models/model-store.test.ts` for model discovery and chat PATCH variants, nullable defaults/context windows, required available catalog membership, unavailable saved selections, active-run locks, and exact ID/pinned-response preservation.
- [X] T057 [P] [US5] Add keyboard selection/default/empty/error/reload/active-run browser tests in `tests/e2e/models.spec.ts`, confirming explicit replacement and no silent fallback.

### Implementation

- [X] T058 [US5] Implement authorized mock model discovery and chat model PATCH in `mocks/server/models.ts` and `mocks/server/chats.ts`, rejecting unauthorized/unavailable IDs, active runs, and stale versions while keeping existing assistant model metadata unchanged.
- [X] T059 [US5] Implement catalog and model-patch adapters in `src/lib/api/models.ts` and `src/lib/api/chats.ts`, preserving exact IDs and translating permission/unavailable/version errors without automatic mutation replay.
- [X] T060 [US5] Implement selection state in `src/lib/features/models/model-store.ts`, using only a valid server default for new chats, requiring explicit replacement of unavailable saved models, and disabling selection for nonterminal runs.
- [X] T061 [US5] Build an accessible searchable selector in `src/lib/features/models/ModelSelector.svelte`, including loading/empty/error/retry states, names/availability labels, keyboard navigation, and single-model behavior.
- [X] T062 [US5] Integrate per-chat selection and response model labels in `src/lib/features/chat/ConversationView.svelte` and `src/lib/features/models/model-store.ts`; persist saved-chat changes with expected versions and keep new-chat choices unsaved until first send.
- [X] T063 [US5] Run T056–T057 with two permitted, unavailable, empty/error, and single-model scenarios in `tests/e2e/models.spec.ts` and `mocks/fixtures/models.ts`, confirming catalog filtering does not substitute for server-side rejection.
- [X] T064 [US5] Record selection/demo evidence and unresolved actual catalog/adapter checks in `specs/001-initialize-frontend/validation/us5.md`.

**Checkpoint**: Model selection is independently testable with controlled runs; US6 will verify the actual accepted turn uses the selected ID.

## Phase 8: US6 — Send, Stop, and Recover a Conversation Turn (P2)

**Goal**: Submit one persisted turn, observe safe incremental output, stop intentionally, and recover without duplicate work or text.

**Independent test**: Submit once, then exercise normal completion, lost acknowledgment, unchanged retry, changed-body key conflict, reload/navigation, duplicate/gapped events, EOF, expired replay, timeout, Stop/completion races, and session expiry. Inspect exactly one stored user message/assistant/run per accepted action. Actual restart durability requires B03–B05.

### Tests first

- [X] T065 [P] [US6] Add transport contract tests in `src/lib/api/stream.test.ts` for split UTF-8, arbitrary chunks, CRLF/LF, multiline data, comments, all six known variants and failures, unknown optional envelopes, duplicate/gapped sequences, EOF, and cleanup; measure the 1 MiB bound per unfinished frame in UTF-8 bytes rather than per network chunk or assistant message.
- [X] T066 [P] [US6] Add reducer/action tests in `src/lib/features/chat/turn-state.test.ts` and `src/lib/features/chat/submission-controller.test.ts`, covering stable parsed-body identities, pending/uncertain/rejected states, chat versions, same-key concurrency, message/run ID agreement, duplicate/gapped events, message-watermark hydration, historical acknowledgments, content completion before run completion, and terminal cancellation races.
- [X] T067 [P] [US6] Add send/stream/Stop/recovery browser journeys in `tests/e2e/chat.spec.ts`, including Enter/Shift+Enter/IME, draft preservation, exact model ID, navigation, reload, expired session, malicious content, and scroll/older-message behavior.

### Implementation

- [X] T068 [US6] Implement mock chat creation/turn acceptance in `mocks/server/chat-mutations.ts`, `mocks/server/idempotency.ts`, and `mocks/server/store.ts`, enforcing "message content must contain non-whitespace text", "message content maximum is 32,000 characters", and "idempotency retention is at least 24 hours". Apply the limit to submitted user text in Unicode code points only; preserve string content and array order while ignoring object member order and JSON transport whitespace for action equivalence. Authorize before key replay, replay before current version/model/active-run checks, reserve concurrent identical keys once, keep create/turn keys distinct, and commit accepted mock message/placeholder/run intent atomically.
- [X] T069 [US6] Implement deterministic mock execution/cancellation in `mocks/server/runs.ts` and `mocks/server/worker.ts`, honoring "initial run deadline is 120 seconds", one active run per chat, pinned model/message identities, deterministic first-message titles capped at 80 Unicode code points, terminal error/null relationships, and exactly one authoritative outcome. Content-complete does not unlock the run; mock memory reset remains outside production durability proof.
- [X] T070 [US6] Implement mock event replay/subscriptions in `mocks/server/events.ts`, atomically updating event/message/watermark state; enforce "event sequences are contiguous and strictly increasing within a run", "SSE id equals seq and event equals type", and "active events and terminal events for at least 24 hours are retained", meaning all events while active and all events for at least 24 hours after termination. Use textual decimal SSE IDs, 15-second heartbeats/session checks, equal dual cursors, 400 invalid/future cursor and 410 expired replay outcomes with controlled clocks.
- [X] T071 [US6] Extend mutation adapters in `src/lib/api/chats.ts` and add snapshots/cancellation in `src/lib/api/runs.ts`, using exact catalog IDs, current expected versions/CSRF, stable action identities, safe run errors, and explicit server cancellation separate from request abort.
- [X] T072 [US6] Implement `src/lib/api/stream.ts` using generated validators, incremental UTF-8/SSE framing, known-event and common unknown-optional-envelope validation, and replay cursor agreement. Cap buffered unfinished frames at 1 MiB of UTF-8 bytes including framing, not entire chunks or message length; on malformed/oversized frames or nonterminal EOF report interruption and recover snapshots without silently losing text.
- [X] T073 [US6] Implement `src/lib/features/chat/turn-state.ts` as a pure chat/run/message-keyed reducer with one-time contiguous application, gap recovery, and assistant-snapshot watermark hydration. Replace content on `message.completed` but retain the active-run lock until terminal run status; reconcile failed/cancelled labels while preserving text and prevent stale/foreign identities from changing the current conversation.
- [X] T074 [US6] Implement `src/lib/features/chat/submission-controller.ts` for lazy chat creation, saved URL establishment before submission, separate create/turn keys, immutable unchanged-retry bodies/versions/IDs, and in-memory draft recovery. Retain a successfully created empty chat when its turn fails; reconcile historical acknowledgments by IDs/current snapshots instead of regressing newer metadata or automatically regenerating after refresh/authentication.
- [X] T075 [US6] Implement observation/recovery in `src/lib/features/chat/run-controller.ts` with 1/2/4/8/16-second jittered reconnects, five failed reconnections followed by manual retry, two-second fallback status/message polling, snapshot watermark reset, 401 teardown, 410 recovery, and navigation detachment without cancellation.
- [X] T076 [US6] Implement safe formatted content and inert copyable code in `src/lib/features/chat/MessageContent.svelte` and `src/lib/features/chat/CodeBlock.svelte`, disabling raw HTML/remote embeds, sanitizing links, and containing horizontal code overflow.
- [X] T077 [US6] Build `src/lib/features/chat/MessageComposer.svelte` with labeled Send/Stop, non-whitespace/valid-model/nonterminal-run/32,000-Unicode-code-point guards for submitted text, Enter/Shift+Enter/IME handling, duplicate locks, recoverable in-memory drafts, and stopping state until terminal acknowledgment; do not apply the submission limit to assistant output.
- [X] T078 [US6] Build ordered transcript/older-page controls in `src/lib/features/chat/MessageList.svelte` and `src/lib/features/chat/scroll-controller.ts`, preserving reading position, batching deltas per animation frame, showing partial failure/cancel status and model labels, and offering jump-to-latest.
- [X] T079 [US6] Integrate controllers, composer, transcript, and model/history updates in `src/lib/features/chat/ChatPage.svelte`, `src/lib/features/chat/conversation-store.ts`, and both app page routes; refresh recent ordering after acceptance/termination and reject stale chat/account events.
- [X] T080 [US6] Add deterministic lost-response/duplicate/gap/malformed/410/429/503/timeout/cancel-race/session-expiry scenarios in `mocks/server/run-scenarios.ts` and register the five turn/run operations in `mocks/server/router.ts`, keeping fault controls local to the mock.
- [X] T081 [US6] Run T065–T067 and HTTP semantic assertions in `tests/integration/turns.test.ts`, proving unchanged retries return one turn, changed keys conflict, model/version ownership is checked, partial output remains accurate, and accepted demo work resumes observation without another generation.
- [X] T082 [US6] Measure pending/delta rendering and inspect long-transcript navigation/scroll/keyboard behavior in `tests/e2e/chat.spec.ts`, separating browser responsiveness from controlled queue/generation delays and avoiding logs of user content.
- [X] T083 [US6] Record observed turn/demo evidence and unresolved durability/inference/edge-stream checks in `specs/001-initialize-frontend/validation/us6.md`; do not classify mock restart resets as successful live restart recovery.

**Checkpoint**: All five requested frontend capabilities work together in a clearly labeled demo. A live release still requires the cross-cutting and external gates below.

## Phase 9: Polish and Cross-Cutting Acceptance

**Track**: Selected T06/T07 frontend validation and candidate preparation.

**Purpose**: Finish local quality evidence in T084–T088, actual-service gates in T089–T090, and acceptance/candidate records in T091–T093. Missing services keep dependent live tasks pending while a clearly labeled demo remains reviewable; they do not block earlier independent local story checks or authorize backend implementation.

- [X] T084 Wire contract validation/generation/compatibility, type/lint/format/unit/e2e/build checks into `package.json` and `.github/workflows/ci.yml`, requiring tests to exist and generated artifacts to match the recorded baseline; CI configuration alone does not imply GitHub execution occurred.
- [X] T085 Configure and achieve 80% statement/branch coverage for API/stream/state modules in `vitest.config.ts`; record actual results and meaningful uncovered behavior in `specs/001-initialize-frontend/validation/coverage.md`.
- [X] T086 [P] Review primary keyboard journeys, focus, contrast, reduced motion, and 360/768/1440px layouts using `tests/e2e/accessibility.spec.ts`; save redacted screenshots/browser versions/findings in `specs/001-initialize-frontend/validation/accessibility.md` and fix material defects before acceptance.
- [X] T087 [P] Implement reproducible startup/pending/delta measurements in `tests/e2e/performance.spec.ts` and record workload/hardware/browser and two-second/100-ms results in `specs/001-initialize-frontend/validation/performance.md`, separating service latency.
- [X] T088 Validate production SPA fallback, API-first routing, missing-asset 404s, cache/security headers, and exclusion of mocks/fixtures/private values in `tests/integration/static-host.test.ts` and `specs/001-initialize-frontend/validation/build.md`; record actual bundle inspection rather than assuming tree shaking.
- [ ] T089 Add explicitly configured two-user live boundary tests in `tests/integration/live-bff.test.ts` for B01/B02/B03 auth, CSRF, private-resource/model rejection, durable reads, versions, and idempotency; document missing prerequisites as blocked in `specs/001-initialize-frontend/validation/live.md`, not a passing skip.
- [ ] T090 Complete actual HTTPS/edge/inference and owner-coordinated restart checks for B04/B05 in `tests/e2e/live-release.spec.ts` and `specs/001-initialize-frontend/validation/live.md`, including unbuffered SSE, revocation, accepted-run recovery, timeout/cancellation races, and no duplicate commits; obtain separate authorization before any external mutation/restart outside existing scope.
- [X] T091 Build the FR-001–FR-026/SC-001–SC-009 evidence matrix in `specs/001-initialize-frontend/validation/acceptance.md`, linking actual story/check results, baseline/build/model/backend versions, and unresolved owners; require US1–US6 plus live evidence for v0.1 acceptance.
- [X] T092 Synchronize implemented behavior, actual scripts, contract decisions, and evidence links in `AGENTS.md`, `docs/CODEX_GUIDE.md`, `docs/APIS.md`, `docs/Architecture.md`, `docs/PRD.md`, `docs/TASKS.md`, and `docs/RELEASE.md`; mark only acceptance-backed roadmap/task items complete and retain deferred RAG/agent work.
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

The selected frontend path is T024–T035 → T036–T045 → T046–T055 → T056–T064 → T065–T083 → T084–T093, after T001–T023 prerequisites. All stories depend on Foundation and follow their specification priority/order. They are independently **testable increments**, not a claim that their integration dependencies disappear. Isolated tests may use contract-controlled responses; production code must not gain bypasses. Within each story, tests precede implementation, schemas/state precede adapters/controllers, and integration/evidence follow the relevant units.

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

Within the selected T024–T093 scope, **15 tasks are marked [P] across seven ready groups**. The prerequisite track retains its 11 parallel-marked tasks across four groups. No group bypasses a dependency or shares a mutable file.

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

1. **Establish prerequisites**: Complete T001–T023 or verify equivalent accepted outputs. US1 remains the full feature's contract milestone; selecting frontend delivery does not erase the unimplemented baseline or require a live backend before permitted mock development.
2. **Frontend MVP (US2)**: Complete T024–T035 and independently validate the working template. Prove the controlled shell, modes, routing, and output separation; cookie login and restored private content remain later story acceptance.
3. **Incremental frontend delivery**: Add US3 cookie auth → US4 history → US5 model selection → US6 streamed turns. Run story-specific failure/recovery checks at each checkpoint and retain earlier tests. The five-story demo requires all 60 story tasks, T024–T083.
4. **Local quality and live release**: Complete T084–T088 locally. T089–T090 require actual services and permitted owner coordination; record unavailable prerequisites as blocked. T091–T093 must accurately distinguish a demo from a live candidate and cannot claim full v0.1 acceptance without the required evidence.
5. **Deferred work**: RAG, uploads, approvals, tools, sharing, rename/delete, and multi-model comparison remain in the roadmap's deferred backlog. No such implementation is added by this selection.

**Selected totals**: 70 frontend-delivery tasks: US2 12, US3 10, US4 10, US5 9, US6 19, cross-cutting 10. Fifteen selected tasks are parallel-marked in seven dependency-safe groups.

**Retained full-feature totals**: 93 tasks: Setup 5, Foundation 5, US1 13, US2 12, US3 10, US4 10, US5 9, US6 19, cross-cutting 10. All remain pending. Generation of this scoped checklist establishes no implementation completion or reviewer approval.

## Implementation checkpoint — 2026-12-05

**90/93 detailed tasks complete; 67/70 selected frontend tasks complete.** All five local frontend stories and their contract/tooling prerequisites are implemented. The [command record](validation/validation-results.json), [acceptance matrix](validation/acceptance.md), [per-file coverage](validation/coverage.md), [screenshots](validation/accessibility.md), and [artifact identity](validation/build-artifact.json) provide the observed boundary.

T089 and T090 require actual BFF/accounts/models/HTTPS and owner-coordinated restart evidence. T093 has a local demo candidate record but lacks live acceptance and a proven compatible rollback artifact. These three tasks stay pending. Reviewer-owned checklists were not modified; implementation proceeded under the user’s explicit approval. No deployment, external service mutation, implementation commit, or release tag was performed.
