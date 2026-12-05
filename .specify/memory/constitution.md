<!--
Sync Impact Report — temporary amendment review material; remove before committing.
Version change: unversioned scaffold → 1.0.0 (initial ratification).
Modified principles:
- Scaffold principle 1 → I. Independent Frontend and Explicit Service Boundaries
- Scaffold principle 2 → II. Server-Enforced Security and Privacy
- Scaffold principle 3 → III. Contract-Driven, Recoverable Conversations
- Scaffold principle 4 → IV. Accessible and Honest Interaction
- Scaffold principle 5 → V. Evidence-Based Delivery
Added sections: five project-specific Core Principles; Technology and Scope Constraints;
Development Workflow and Quality Gates; Governance.
Removed sections: none; unused scaffold examples and placeholders replaced.
Follow-up TODOs: none; all constitution placeholders resolved.
Initial adoption uses 2026-12-04 because the existing file was an unfilled scaffold.
Only the constitution is updated. Dependent templates and commands read it at runtime.
Integration decisions and backend dependencies remain tracked in docs/TASKS.md.
-->
# Cytokine Frontend Constitution

## Core Principles

### I. Independent Frontend and Explicit Service Boundaries

Cytokine MUST implement its own Svelte/SvelteKit frontend, components, styling, and identity.
The local OpenWebUI checkout MUST remain a read-only behavioral and architectural reference.
Any proposed source or asset reuse MUST include review of its `LICENSE` and `LICENSE_NOTICE`.

The frontend MUST be a static SPA. Navigation, presentation, accessibility, and client state
belong here; session validation, authorization, persistence, inference credentials, and agent
execution belong to the separate application BFF and workers. Browser code MUST access the
same-origin BFF through relative `/api/v1` URLs. It MUST NOT contact private inference,
orchestration, or storage services directly or introduce SvelteKit server routes or actions.

Routes MUST remain thin. Feature controllers, API/stream adapters, state transitions, and
presentation MUST have separate responsibilities. This boundary keeps backend trust and
execution policy independent of browser code and avoids inheriting reference-app complexity.

### II. Server-Enforced Security and Privacy

Authentication MUST use a server-managed opaque session cookie. Production cookies MUST use
`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, and no `Domain`. The BFF MUST validate allowed
origins and context-bound CSRF tokens for mutations, rotate session identifiers after login,
and enforce expiry and revocation. CSRF tokens MUST remain in memory. Development HTTP cookie
exceptions MUST be restricted to localhost and rejected by production configuration.

The BFF MUST authorize every chat, message, run, event subscription, and model using the
session's owner/tenant scope. Browser guards MUST NOT substitute for resource authorization.
Foreign resources MUST return an unavailable response without leaking metadata. Session
expiry and confirmed logout MUST clear user-scoped state and subscriptions; a failed logout
request MUST report that server revocation could not be confirmed.

Passwords, authentication tokens, session identifiers, prompts, and transcripts MUST NOT be
persisted in browser storage. Provider secrets and internal service configuration MUST remain
server-side and MUST NOT enter public environment variables or bundles. Private API responses
MUST use `no-store`; v0.1 MUST NOT cache transcripts offline. Markdown MUST disable raw HTML
and remote embeds, sanitize links, and render code as inert text. Logs and analytics MUST
exclude credentials and conversation/document content by default. Diagnostics MUST use
request/run IDs and operational metadata instead.

### III. Contract-Driven, Recoverable Conversations

HTTP and SSE payloads MUST have runtime validation and typed adapters aligned with
[the API contracts](../../docs/APIS.md). Changes MUST synchronize the contract, executable
schemas when introduced, mocks, consumers, and affected acceptance tests. Wire fields MUST
retain `snake_case` at API boundaries. Model selection MUST use exact authorized catalog IDs,
persist the chat selection, and retain the answering model on each assistant message.
An unavailable saved model MUST require explicit replacement, and selection MUST remain
disabled while that chat has an active run.

Chat creation and turn submission MUST retain stable idempotency keys through uncertain
outcomes and retries. The server MUST enforce chat versions and one active run per chat,
persist accepted messages/runs and dispatch intent atomically, and recover accepted work
after restart. Reconnect, refresh, and reauthentication MUST NOT automatically generate a
new turn. State and subscriptions MUST be keyed to the correct chat/run, reject stale
responses, and release obsolete readers, timers, and subscriptions.

The fetch-based SSE adapter MUST decode incremental UTF-8 and frame boundaries, validate
known events, bound buffering, deduplicate replay, and recover sequence gaps. Snapshot
hydration MUST resume from the assistant message's own event watermark. Server terminal
state MUST determine completion; EOF or a closed browser connection MUST NOT imply success.
Navigation MUST detach observation without cancelling accepted work. Stop MUST request
server cancellation and show a stopping state until a terminal outcome is acknowledged.
Failed or cancelled output MUST retain its partial text and accurate status.

### IV. Accessible and Honest Interaction

Primary sign-in, history, model-selection, and chat journeys MUST be keyboard-complete, with
labeled controls, visible focus, managed drawer/dialog focus, readable contrast, and
reduced-motion support. Layouts MUST be reviewed at 360px, 768px, and 1440px widths, with no
page-wide overflow; code blocks MAY scroll within their own containers.

Each asynchronous feature MUST expose applicable loading, empty, error, retry, and pending
states. The composer MUST preserve drafts on validation or network failure, prevent duplicate
and invalid submissions, respect input-method composition, and preserve the reader's scroll
position when they leave the bottom. Pending and streamed updates MUST be measured against
responsiveness targets and recorded test conditions in [the PRD](../../docs/PRD.md).

Demo mode MUST be visible. Unavailable models and unconfirmed operations MUST be described
accurately. Controls for deferred capabilities MUST NOT appear as working features or disabled
future-feature placeholders. Usability requires working state transitions as well as visual
presentation; a static screen alone does not satisfy feature acceptance.

### V. Evidence-Based Delivery

Work MUST map to task IDs and explicit acceptance criteria. Tasks MUST be marked complete
only after implemented behavior, relevant checks, and synchronized documentation provide
acceptance evidence. Reports MUST distinguish planned artifacts, a documentation baseline,
a mock-backed demonstration, a live release candidate, and a deployed release. This repository
is documentation-only at initial ratification; planned commands, APIs, and directories MUST
NOT be reported as implemented or verified until observed.

Verification MUST exercise behavior and failure boundaries: session expiry, ownership
failures, stale responses, stream interruption/recovery, duplicate submissions, cancellation,
and model selection. Mock success MUST NOT establish production authorization, persistence,
or inference integration. A live release MUST pass actual BFF/inference journeys, two-user
authorization checks, HTTPS cookie/edge-stream checks, and accepted-run restart recovery.
Unresolved session/authorization failures, data loss, duplicate accepted turns, or false
completion MUST block release.

## Technology and Scope Constraints

- The target stack MUST use Svelte, SvelteKit, strict TypeScript, Tailwind CSS, and npm.
  T01 MUST pin compatible supported toolchain versions, commit the npm lockfile, and
  configure ESLint and Prettier. Planned npm scripts MUST follow
  [the Codex guide](../../docs/CODEX_GUIDE.md) and be verified before being advertised.
- Pages MUST use `src/routes/`; feature behavior `src/lib/features/`; shared UI
  `src/lib/components/`; HTTP and streaming adapters `src/lib/api/`; public assets `static/`;
  the development HTTP BFF `mocks/server/`; and browser tests `tests/e2e/`. Unit tests MUST
  be colocated. Feature-scoped Svelte stores/controllers MUST precede additional state
  libraries unless a documented need justifies another dependency.
- Code MUST use two-space indentation, single quotes, and formatter-controlled output.
  Svelte components MUST use `PascalCase.svelte`, TypeScript modules `kebab-case.ts`, and
  functions/variables `camelCase`. Test filenames MUST use `*.test.ts` and `*.spec.ts`
  for unit and browser tests respectively.
- The mock BFF MUST be a loopback HTTP server implementing the agreed cookie/CSRF and
  endpoint/event contracts with deterministic failure scenarios. Mock-only credentials,
  fixtures, and server code MUST be excluded from production output. Production MUST NOT
  silently fall back to mocks. `CYTOKINE_BFF_ORIGIN` MUST be development-proxy-only.
- Production MUST serve the SPA and BFF under one HTTPS origin, route API requests before
  SPA fallback, support saved-chat deep links, and allow unbuffered SSE and heartbeats.
- v0.1 scope MUST remain the working frontend template, username/password cookie sign-in,
  chat list, chat interface, and model selection. RAG, uploads, tools, agent approvals,
  multi-model comparison, and other deferred capabilities require separate specifications,
  versioned contracts, and acceptance criteria before implementation.

## Development Workflow and Quality Gates

1. Before implementation, contributors MUST read [AGENTS.md](../../AGENTS.md),
   [PRD](../../docs/PRD.md), [Architecture](../../docs/Architecture.md),
   [API contracts](../../docs/APIS.md), [Codex guide](../../docs/CODEX_GUIDE.md), and
   [TASKS](../../docs/TASKS.md). `AGENTS.md` MUST retain that canonical filename.
   Contributors MUST inspect existing changes and preserve unrelated user work.
2. Work MUST be selected from TASKS and respect dependencies. The baseline sequence is
   T00/B00 → T01 → T02 → T03 → T05 → T04 → T06 → T07. An agreed provisional mock contract
   MAY support frontend work while backend delivery is pending; required unresolved
   integration decisions MUST remain explicit and MUST block live release acceptance.
3. Changes MUST remain within this repository unless cross-repository work is authorized.
   Frontend work MUST NOT incidentally initialize/push a Git repository, modify sibling
   infrastructure, or deploy. Backend task descriptions do not grant that authorization.
4. Unit/behavior tests MUST use Vitest and Svelte Testing Library; browser journeys MUST
   use Playwright. Relevant checks MUST run for implementation changes. Documentation-only
   changes MUST verify links, filenames, terminology, and contract consistency. Required
   tests MUST fail when absent; a no-tests success mode MUST NOT satisfy a gate.
5. Release validation MUST run all checks in [RELEASE](../../docs/RELEASE.md), including
   type, lint, formatting, unit, coverage, browser, and production-build checks once tooling
   exists. API/stream/state modules MUST meet at least 80% statement and branch coverage.
   Coverage MUST accompany the required failure and recovery journeys. Accessibility,
   responsive screenshots, browser versions, and performance conditions/results MUST be
   recorded; inference latency MUST be measured separately from frontend rendering.
6. Commits MUST use Conventional Commits. PRs MUST reference task IDs, describe resulting
   behavior, list checks actually run and remaining limitations, and include screenshots
   for UI changes. Releases MUST record frontend/build, toolchain, BFF, contract, and model
   versions plus compatible rollback evidence. Deployment MUST follow authorized scope.

## Governance

This constitution defines project-wide implementation and delivery constraints. Product
documents and implementation plans MUST comply with it. [AGENTS.md](../../AGENTS.md) and
the Codex guide provide runtime contributor guidance; explicit user instructions retain
precedence during agent work.

Amendments MUST state the rationale, affected principles, compatibility impact, and any
transition work, receive project-maintainer review, and update the version and amendment
date. A change that conflicts with a principle MUST resolve the conflict through an explicit
amendment before being accepted. Project-specific decisions and exceptions MUST NOT be
introduced silently in application code or a lower-level document.

Constitution versions MUST follow semantic versioning independently of frontend release
versions: MAJOR for incompatible principle/governance removals or redefinitions, MINOR for
new principles/sections or materially expanded guidance, and PATCH for non-semantic wording
or clarification. Ratification records initial adoption and MUST remain unchanged by later
amendments. Last Amended MUST record the date of each substantive constitution update.

Every specification and plan MUST include a constitution compliance review; every PR MUST
verify applicable principles with evidence and identify unresolved conflicts. Release review
MUST verify the quality gates and known blockers. Constitution updates MUST include a
temporary Sync Impact Report for amendment review, removed before committing. Dependent
templates and commands read this file at runtime and MUST NOT be edited as an incidental
part of the constitution workflow.

**Version**: 1.0.0 | **Ratified**: 2026-12-04 | **Last Amended**: 2026-12-04
