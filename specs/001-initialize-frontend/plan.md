# Implementation Plan: Initialize Cytokine Frontend and Executable Contracts

**Feature context**: `001-initialize-frontend` | **Date**: 2026-12-05 | **Spec**: [spec.md](spec.md)

**Git branch at planning**: `main`; no branch was created or checked out. Setup resolved the existing feature directory independently of the current branch.

**Input**: [Specification](spec.md), [roadmap](../../docs/TASKS.md), [architecture](../../docs/Architecture.md), [API agreement](../../docs/APIS.md), and constitution v1.0.0.

**Status**: Design only. Runtime code, executable schemas, package scripts, and services remain unimplemented.

## Summary

Deliver all six specification stories: a checkable service contract; a runnable static frontend; username/password cookie authentication; saved-chat navigation; authorized model selection; and recoverable streamed turns. Use an independent SvelteKit SPA and loopback HTTP mock BFF for local delivery. Production identity, persistence, execution, and model access remain in a separate BFF/runtime.

US1 is the contract MVP. US1–US2 provide a reviewable shell; US1–US6 plus live evidence are required for v0.1. The roadmap remains the release-level source; [tasks.md](tasks.md) supplies implementation granularity.

## Technical Context

**Language/Version**: Strict TypeScript and Svelte. Setup task T002 selects mutually supported Node/npm/Svelte/SvelteKit/adapter/Vite releases from their published engine/peer requirements, records the compatibility table and source date, and pins resolved versions in `.node-version`, `package.json`, and `package-lock.json`. A clean install plus checks/build is required before calling the combination verified. This mechanical pinning gate does not defer a product or architecture decision.

**Primary Dependencies**: SvelteKit static adapter, Tailwind, npm, ESLint, Prettier; OpenAPI 3.1/JSON Schema 2020-12; Ajv with formats and standalone validator generation; `openapi-typescript`; Vitest, Svelte Testing Library, and Playwright. Use Node HTTP for the mock and feature-scoped stores instead of another state framework. Choose compatible releases during Setup.

**Storage**: Browser feature state in memory; only non-sensitive preferences persist locally. Mock sessions/chats/runs/events use isolated in-memory storage with a documented restart reset. Production persistence/dispatch durability belong to the BFF/worker.

**Testing**: Required by spec FR-003/FR-025 and constitution III/V: contract checker tests, colocated unit/component tests, HTTP mock integration, Playwright, and separately configured live-service evidence. API/stream/state modules require 80% statement and branch coverage.

**Target Platform**: Same-origin HTTPS browser app; 360/768/1440px layouts. CI Chromium plus recorded Chrome/Firefox/Safari smoke evidence. Static assets and `/api/v1` route through one edge.

**Project Type**: Frontend SPA, contract tooling, and development HTTP service; no production backend, SvelteKit server routes, database migrations, or cloud deployment implementation.

**Performance Goals**: Usable mock-backed shell within two seconds under recorded conditions; pending feedback and received-delta rendering within 100 ms. Measure queue/inference latency separately.

**Constraints**: HttpOnly cookie, CSRF/origin enforcement, no browser auth-token storage, no private browser endpoints/secrets, no transcript caching, safe Markdown, stable idempotency keys, one active run per chat, message-watermark recovery, and accurate terminal status.

**Scale/Scope**: Six stories, three routes (`/auth`, `/`, `/c/[id]`), 14 HTTP operations and six known events. Test more than 30 chats, older pages, two users, and two selectable fixture models. No live inference capacity promise is inferred.

## Constitution Check

| Principle/gate | Before research | After design |
| --- | --- | --- |
| I: independent frontend/service boundaries | Pass: existing architecture adopted | Pass: static SPA, thin routes, BFF-only browser calls, no sibling changes |
| II: security/privacy | Pass: cookie/CSRF baseline retained | Pass: mock models the contract; actual authorization remains a live gate |
| III: contracts/recoverability | Pass: API agreement retained | Pass: canonical schemas/generation, stable actions, ordered events/message watermarks |
| IV: accessible/honest UI | Pass: PRD journeys retained | Pass: story states/tests, keyboard review, explicit demo/live labels |
| V: evidence-based completion | Pass: planning is not implementation | Pass: all tasks pending; mock results cannot satisfy live dependencies |
| Technology/workflow | Pass: stack/order retained | Pass: npm, prescribed paths/style/tests; no deployment or source reuse |

No amendment or exception is needed. Splitting minimal npm/contract infrastructure into Setup before US1 is dependency-equivalent to B00 → T01: it enables contract checks without implementing the UI early. Delivery remains contracts → template → auth → history → models → turns → validation → release.

## Project Structure

### Documentation for this feature

```text
specs/001-initialize-frontend/
  spec.md
  plan.md
  research.md
  data-model.md
  quickstart.md
  contracts/README.md          # design map, not a second executable baseline
  tasks.md
  validation/                 # later observed evidence only
```

### Planned source and executable artifacts

```text
contracts/
  baseline.json
  openapi.yaml
  schemas/{auth,models,chats,runs,events,errors}.schema.json
  examples/manifest.json
scripts/contracts/            # validation, generation, compatibility checks
src/
  routes/{+layout.ts,+layout.svelte,auth/,(app)/}
  lib/
    api/{generated/,client.ts,auth.ts,chats.ts,models.ts,runs.ts,stream.ts}
    components/{ui/,layout/}
    features/{auth/,chats/,models/,chat/}
    assets/
static/
mocks/{server/,fixtures/}
tests/{contract/,helpers/,integration/,e2e/}
```

**Structure Decision**: Preserve repository-root paths. Executable contracts live only in root `contracts/`; the feature contract map describes that target. Generate client types and validators instead of maintaining divergent definitions.

### Module responsibilities

| Module | Owns | Must delegate |
| --- | --- | --- |
| `src/lib/api/client.ts` | Relative HTTP requests, included cookies, in-memory CSRF attachment, runtime payload validation, safe errors/request IDs | User identity, routing, and generation state |
| `src/lib/api/stream.ts` | Incremental bytes/SSE frames, envelope validation, event decoding, buffer/reader lifecycle | Reconnect policy, cancellation, and transcript updates |
| `src/lib/features/auth/session-store.ts` and `session-lifecycle.ts` | Identity/expiry, protected bootstrap, coordinated user-scope cleanup | Credential verification and resource authorization to BFF |
| `src/lib/features/chats/chat-list-store.ts` | Query/cursor generations, page deduplication, account scoping | HTTP decoding to API adapters |
| `src/lib/features/models/model-store.ts` | Valid default/saved selection, unavailable state, per-chat model changes | Catalog authorization and version checks to BFF |
| `src/lib/features/chat/turn-state.ts` | Pure message/run transitions, contiguous applied cursor, terminal reconciliation | Network effects and DOM updates |
| `src/lib/features/chat/submission-controller.ts` | Draft/action IDs, lazy chat creation, intentional retries, acceptance reconciliation | Streaming observation to run controller |
| `src/lib/features/chat/run-controller.ts` | Subscriptions, backoff/polling, message-watermark recovery, explicit Stop | Parsing to stream adapter; authoritative outcomes to BFF |
| Route pages and `ChatPage.svelte` | Composition, accessible presentation, dispatch of user intent | Transport, persistence, and business state to the modules above |

Use the filenames already assigned in T001–T093; these refinements do not rename tasks or add another controller layer.

## Research and implementation decisions

See [research.md](research.md). Author schemas once, generate consumer types/static validators, and fail stale-generation checks. Examples establish payload compatibility; behavior tests establish cookie, ownership, idempotency, and recovery behavior. Neither substitutes for the other.

The mock uses real HTTP, server-held sessions, environment-provided throwaway credentials, controlled clocks/scenarios, and no production import path. US2 shell tests may control responses; those controls belong only to tests and do not satisfy US3 cookie acceptance.

The Phase 1 contract design is now specified in [HTTP operations](contracts/http.md), [event transport and recovery](contracts/events.md), and [validation/generation](contracts/validation.md). These are design documents for the future root executable baseline; they do not claim implemented schemas or services. Keep submitted user-text limits separate from assistant output validation, and permit compatible additive response fields while rejecting unauthorized mutation fields.

## Delivery and validation boundaries

| Increment | Independently demonstrated outcome | Acceptance still deferred |
| --- | --- | --- |
| US1 / B00 | Complete payload/scenario inventory, generated definitions, conservative compatibility verdict | Actual backend agreement/policy until evidenced |
| US2 / T01 | Repeatable shell, controlled deep-link route, explicit mode/configuration, production output separation | Real cookie lifecycle in US3; full saved content/model restoration in US4–US5 |
| US3 / T02 | Real HTTP mock-cookie login/restore/expiry/logout and account reset | Production HTTPS/resource enforcement in B01/live gates |
| US4 / T03 | Paginated/searchable history and read-only saved snapshots | Model mutation and generation in US5–US6 |
| US5 / T05 | Exact authorized fixture-model selection and saved/default rules | Accepted generation using that ID in US6; actual B02 catalog policy |
| US6 / T04 | Idempotent mock turns, incremental answers, Stop, recovery, and partial-outcome labels | Production durability, private inference, and real edge behavior in B03–B05 |

Write story tests first. Node contract tests are runnable after Foundation; browser/component checks become runnable after their Svelte/Playwright host setup exists. An expected failure must eventually exercise the missing behavior rather than be recorded solely as an absent test runner. Test-only controlled responses are isolated from the application build and do not introduce a production auth bypass.

Phase 0 research resolves the local design path; Phase 1 specifies models/interfaces/validation. This planning command ends there. The existing 93 tasks and reviewer-owned checklist markers remain unchanged, and no implementation or review acceptance is inferred from design-conformance gates.

## Integration decisions and live gates

Adopt a **provisional** contract based on the existing API agreement for local work. Record actual T00 owners, user directory, tenant source, host, inference aliases, and durable dispatcher in `docs/INTEGRATION_DECISIONS.md` when its task executes. Do not invent approvals, endpoints, accounts, or service availability.

This resolves the local design path without private infrastructure. B01–B05 and owner acknowledgments remain mandatory before live acceptance. Missing live configuration must be blocked/unverified, never a passing skip. Coordinate service restarts within authorized backend scope.

## Complexity Tracking

No constitutional violations. Contract tooling and the HTTP mock validate the specified boundary; no extra production BFF, state framework, or agent/RAG capability is introduced.

The post-design gate includes the expanded operation/event models and command lifecycle. It passes at design level because all work retains the same service boundaries, required controls, and evidence distinctions. Backend availability and review approval remain separate live/reviewer gates.
