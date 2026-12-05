# Codex Implementation Guide

Status: local implementation guide, 2026-12-05. The five frontend capabilities and mock HTTP service are available. Use [README](../README.md) for exact startup instructions and [validation](../specs/001-initialize-frontend/validation/acceptance.md) for observed checks; live acceptance remains blocked on service access.

## 1. Read and establish context

Read [AGENTS.md](../AGENTS.md), [PRD](PRD.md), [Architecture](Architecture.md), [APIS](APIS.md), and [TASKS](TASKS.md) in that order. Read [RAG_DESIGN](RAG_DESIGN.md) before retrieval work and [RELEASE](RELEASE.md) before packaging.

Inspect the current worktree before editing. Preserve user changes and check for more specific contributor instructions. Keep changes within `Front-End/` unless the user authorizes a cross-repository change. Do not initialize/push a Git repository, modify sibling infrastructure, or deploy as an incidental part of frontend scaffolding.

The OpenWebUI reference lives at `/Users/kolithawarnakulasooriya/Projects/open-webui`; the inspected commit and source map are recorded in Architecture. Use it to understand interaction patterns and API separation. Do not transplant its large chat coordinator, application dependencies, branding, auth token storage, or unrelated features.

## 2. Implementation sequence

1. Resolve T00/B00 integration decisions and record any assumptions. Frontend work may proceed against the agreed mock contract while backend delivery proceeds separately.
2. T01 introduces the SvelteKit static application, npm lockfile, tooling, shell, and development HTTP backend.
3. T02 implements cookie/CSRF sign-in, restoration, protected navigation, and logout.
4. T03 implements chat navigation and pagination. T05 establishes the model catalog/selector needed for sending.
5. T04 connects persisted turns, state transitions, SSE, stopping, and recovery.
6. T06 validates the integrated journeys; T07 prepares the release candidate and evidence.

Commit small coherent changes by task. Use task IDs in descriptions and leave unchecked acceptance items visible. User instructions take precedence over these workflow defaults.

## 3. Toolchain and target commands

T01 must choose supported compatible Svelte/SvelteKit, Vite, Node, TypeScript, and test versions; record exact versions in `package.json`, the lockfile, and a Node-version file. Use one package manager, npm, for this repository. Configure strict TypeScript, ESLint, Prettier, Vitest/Testing Library, and Playwright.

| Available local command | Required behavior                                                                               |
| ----------------------- | ----------------------------------------------------------------------------------------------- |
| `npm ci`                | Install the locked dependency graph from the lockfile                                           |
| `npm run dev:mock`      | Start Vite and the local HTTP BFF together, with a visible demo indicator                       |
| `npm run dev`           | Start Vite against the configured real development BFF; fail clearly if configuration is absent |
| `npm run check`         | Generate required SvelteKit types and run TypeScript/Svelte checks                              |
| `npm run lint`          | Run ESLint without modifying files; fail on errors                                              |
| `npm run format:check`  | Check Prettier formatting without rewriting files                                               |
| `npm run format`        | Apply Prettier formatting intentionally                                                         |
| `npm run test:unit`     | Run Vitest once and fail if required tests are absent                                           |
| `npm run test:coverage` | Run unit coverage for API, event parsing, and state transitions                                 |
| `npm run test:e2e`      | Run Playwright against a controlled app + HTTP mock setup                                       |
| `npm run build`         | Type-compatible production static build, excluding mock server/fixtures                         |
| `npm run preview`       | Serve the built frontend for local inspection; not a production server                          |

Playwright browser binaries must be installed as a separate documented setup step, for example `npx playwright install chromium`. The package scripts and README agree with this table. `npm run test:host` verifies the existing static build; contract checks use `contracts:check`, `contracts:check-generated`, and `contracts:compat`. Do not inherit OpenWebUI's `--passWithNoTests` behavior for required checks.

## 4. Local backend and configuration

Introduce `CYTOKINE_BFF_ORIGIN` as a development-server-only setting for the Vite `/api` proxy. Read it in server-side Vite configuration; never export it into the browser bundle. Production browser requests remain relative `/api/v1` URLs and use edge routing.

Keep the mock BFF in `mocks/server/`, bound to loopback. Use an actual HTTP server for auth so the browser receives real HttpOnly `Set-Cookie` headers through the same-origin proxy. A service-worker interception or localStorage login flag cannot prove cookie authentication. Configure demo credentials through local environment variables and use throwaway users in tests.

The mock must implement the agreed endpoint/event schemas, session expiry, CSRF checks, ownership failures, pagination, model availability, idempotency, streaming/replay, and cancellation. Its in-memory persistence may reset on restart; label that limitation. Production BFF persistence must survive restart. Keep fixtures deterministic and support deliberate 401/403/409/429/503 and mid-stream failure scenarios.

Provide `.env.example` with placeholders and a description of mock versus real mode. Keep environment files untracked. Never point browser code at the private inference endpoint, expose gateway keys with `PUBLIC_`/`VITE_` variables, or run privileged sibling deployment scripts for frontend setup.

## 5. Implementation rules

- Use `src/lib/api/` for HTTP and event decoding; presentation components receive data/actions rather than constructing raw requests.
- Keep wire schemas and generated types aligned. Validate runtime payloads; TypeScript alone does not validate an HTTP response.
- Keep per-chat state keyed by chat ID. Cancel obsolete reads and use request-generation guards for late responses.
- Use explicit state transitions for submission, reconnect, and cancellation. A network failure is not proof that the server rejected a mutation.
- Reuse the original idempotency key when retrying an uncertain action. Never generate a new turn automatically during reconnect.
- Preserve server/model metadata and use exact catalog IDs. Do not accept user-controlled provider URLs.
- Release event readers, timers, subscriptions, and object URLs when no longer used. Navigation detaches observation; Stop requests backend cancellation.
- Disable raw HTML and remote embeds in initial Markdown rendering. Avoid logging message text, credentials, or full provider responses.
- Use feature-scoped stores/controllers and existing Svelte facilities before introducing another state library.

## 6. Verification and completion evidence

Test observable behavior and failure boundaries. Required unit/integration areas include CSRF/session handling, stale response rejection, SSE framing across arbitrary byte chunks, replay deduplication, terminal-state recovery, and idempotent submission. Prefer focused behavioral assertions over snapshots that mirror implementation.

Required browser journeys are listed in T06. Authentication tests must inspect cookie flags, confirm no browser auth-token storage, and exercise refresh/logout/expiry. Frontend mocks cannot prove production resource authorization; run separate BFF integration tests with at least two users.

For an implementation change, run relevant checks from the command table. When preparing a release, run all required gates in RELEASE. For documentation-only changes, verify links, filenames, terminology, and contract consistency; do not invent successful application test results.

The target coverage gate is at least 80% statement and branch coverage for API/stream/state modules, with no numeric threshold for presentation-only components. Coverage does not replace the listed critical journeys.

Report changed behavior, task IDs, commands actually run, results, and unresolved backend dependencies. Update TASKS only when its acceptance criteria are met. Describe the deliverable accurately as documentation, a mock-backed template, or a live integrated release.

## 8. Implemented toolchain and local acceptance

The pinned application uses SvelteKit 3.5.0, Svelte 5.60.2, TypeScript 6.0.3, Vite 8.4.1, and adapter-static 4.0.1. Kit configuration is embedded in `vite.config.ts`; do not introduce a legacy `svelte.config.js`. Use `#lib/` imports with explicit `.ts`/`.svelte` extensions. A private workspace isolates the TypeScript 5 OpenAPI generator.

All private state is account-scoped and in memory. Faults are configured through `CYTOKINE_MOCK_SCENARIO`, never HTTP control routes. Production output has no mock service or credentials; a real BFF is still required. Live test commands require explicitly configured throwaway accounts and an authorized operator; they are excluded from the local CI suite.
