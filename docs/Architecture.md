# Cytokine Frontend Architecture

Status: local frontend and HTTP mock implemented, 2026-12-05. The production BFF, inference, durability, and hosting remain external dependencies. See [implementation evidence](../specs/001-initialize-frontend/validation/acceptance.md).

## 1. Architectural intent

Create an independent Cytokine web application with OpenWebUI's familiar interaction pattern: a chat history sidebar, central conversation, bottom composer, and model selector. Keep the first release focused on authenticated text conversations. Preserve a path to durable agent runs, retrieval, and human approval without exposing orchestration details in the initial interface.

Product scope is defined in [PRD](PRD.md), browser-facing contracts in [APIS](APIS.md), and implementation order in [TASKS](TASKS.md).

## 2. Evidence from the reference application

The inspected reference is `/Users/kolithawarnakulasooriya/Projects/open-webui`, clean working tree at commit `0666e59d26a4d056e0bacee41742486badd71cf8`. Its `package.json` declares application version `0.13.4`. These observations describe that checkout, rather than a claim about the latest upstream release.

| Observed source                                                                                | Finding                                                                                                 | Cytokine decision                                                                             |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `package.json`, `svelte.config.js`, `src/routes/+layout.js`                                    | Svelte/SvelteKit, TypeScript, Vite, Tailwind; static adapter and browser-only rendering                 | Use the same framework family and a static SPA with a separate BFF                            |
| `src/routes/(app)/+layout.svelte`, `(app)/+page.svelte`, `(app)/c/[id]/+page.svelte`           | Shared layout owns substantial chat/tab behavior; chat pages are thin                                   | Keep route components thin; place a single active conversation controller in the chat feature |
| `src/lib/components/layout/Sidebar.svelte`, `src/lib/stores/chatList.ts`                       | Persistent navigation; paginated list with deduplication and request-generation guards                  | Retain sidebar interaction and guard stale list responses; defer folders, pins, and tabs      |
| `src/routes/auth/+page.svelte`, `src/lib/apis/auths/index.ts`                                  | Standard sign-in posts email/password with credentials; bearer tokens are also stored in `localStorage` | Implement username/password and a server-managed HttpOnly session cookie                      |
| `src/lib/apis/index.ts`, `src/lib/components/chat/ModelSelector.svelte`                        | Model catalog, permissions, defaults, and optional multi-model comparison                               | Use a server-filtered catalog and one selected model per turn                                 |
| `src/lib/components/chat/Chat.svelte`, `src/lib/apis/openai/index.ts`                          | Large coordinator combines history, tools, completion requests, persistence, and task controls          | Split transport, state transitions, and presentation into small modules                       |
| `src/lib/apis/streaming/index.ts`, `src/routes/+layout.svelte`                                 | Both OpenAI-style SSE parsing and Socket.IO event infrastructure exist                                  | Use one documented SSE transport for v0.1; do not reproduce both transports                   |
| `src/lib/components/chat/Messages/Markdown.svelte`                                             | Rich Markdown extensions and animation-frame batching during streaming                                  | Start with a constrained Markdown renderer and batch visible updates                          |
| `src/lib/apis/knowledge/index.ts`, `retrieval/index.ts`, `components/chat/Messages/Citations/` | Separate knowledge/retrieval APIs and citation presentation                                             | Reserve a future retrieval boundary; see [RAG design](RAG_DESIGN.md)                          |
| `package.json`, `src/lib/components/workspace/common/versionDiff.test.ts`                      | Vitest usage, Cypress dependency/scripts, ESLint, Prettier                                              | Use Vitest plus Playwright for this new application; do not inherit the full dependency tree  |

This is a behavioral and architectural reference. Cytokine code, styling, and branding will be authored independently. Any later source or asset reuse requires reviewing the reference's `LICENSE` and `LICENSE_NOTICE` first.

## 3. Existing Cytokine context

The sibling `Cytokine-llm-service/README.md`, serving entrypoint, and workload Terraform describe vLLM behind an internal GKE load balancer. The README demonstrates `/v1/chat/completions`; model discovery and streaming must still be tested against the deployed endpoint. Configuration includes a served-model alias; display names must not be substituted for that API identifier.

`SystemDiagrams/Full-architecture.drawio` and `Architecture-Review-v3.md` describe a BFF, Cloud Tasks, an ADK runtime on GKE, Cloud SQL, Cloud Storage, model/tool adapters, and execution analytics. These are architecture inputs, not evidence that all components are deployed. The sibling LiteLLM Terraform README describes another gateway deployment option, not a verified Cytokine application API.

No application session, user-directory, chat-storage, or run/event API implementation was found in the inspected material. Backend delivery is therefore an explicit v0.1 dependency.

## 4. System boundaries

```mermaid
flowchart LR
  U[Browser: SvelteKit SPA] -->|Same-origin HTTPS| E[Edge / reverse proxy]
  E -->|Static files and SPA routes| W[Frontend static host]
  E -->|/api/v1/*| B[Cytokine BFF]
  B --> D[(Cloud SQL: users, sessions, chats, runs, events)]
  B --> Q[Durable dispatch / Cloud Tasks]
  Q --> A[Agent worker: single-turn handler initially]
  A --> D
  A --> M[Model adapter]
  M --> V[Private vLLM / configured gateway]
  A -. Future retrieval and artifacts .-> G[(Cloud Storage / retrieval index)]
```

The frontend owns navigation, accessibility, optimistic presentation, validated API consumption, and stream subscriptions. The BFF owns authentication, authorization, chat/model policy, persistence, and the public run contract. Workers own inference and future orchestration. Only server-side adapters contact vLLM, LiteLLM, ADK, MCP servers, or storage services.

The initial worker performs one text-generation turn; multi-agent coordination and approvals are deferred. Backend maintainers may use an existing durable dispatcher rather than adding a new service, provided accepted runs survive a process restart. The browser contract remains unchanged.

## 5. Technology and deployment decisions

| Area       | Decision and reason                                                                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| UI/runtime | Svelte, SvelteKit, strict TypeScript; aligns with the inspected frontend and supports feature-oriented components                                |
| Styling    | Tailwind plus CSS design tokens for color, spacing, typography, focus, and surfaces                                                              |
| Rendering  | Static SPA; authenticated conversations do not require public search indexing. Accept initial JavaScript dependency and test startup performance |
| Hosting    | Static host behind the same origin as the BFF; production host selected by the platform owner during T00                                         |
| State      | Small feature-scoped Svelte stores/controllers; no global store containing every feature                                                         |
| HTTP       | One typed `fetch` wrapper with `credentials: 'include'`; relative `/api/v1` URLs                                                                 |
| Streaming  | Fetch-based SSE reader with explicit cancellation, replay, and snapshot reconciliation                                                           |
| Validation | Runtime schemas at HTTP/event boundaries; derive or generate types from the agreed contract                                                      |
| Tests      | Vitest, Svelte Testing Library, and Playwright; browser-level cookie verification is required                                                    |
| Tooling    | npm lockfile, ESLint, Prettier; compatible supported versions pinned during T01                                                                  |

The reference declares Svelte `^5.53.10` and SvelteKit `^2.5.27`; do not copy its old engine bounds or dependency set blindly. T01 must record the selected Node/toolchain versions and compatibility evidence.

SPA hosting needs a fallback document and client rendering. Configure a dedicated fallback such as `200.html`, then test a direct request to `/c/{id}`. The edge must route `/api/*` before SPA fallback, return API errors as API responses, and return 404 for missing assets. See the [SvelteKit SPA guidance](https://svelte.dev/docs/kit/single-page-apps).

Do not add SvelteKit server routes or server form actions to this static application. The BFF is the server boundary.

## 6. Target module layout

```text
src/
  routes/
    +layout.ts                 # browser rendering configuration
    +layout.svelte             # theme, notifications, app bootstrap
    auth/+page.svelte          # username/password sign-in
    (app)/+layout.svelte       # session gate and responsive shell
    (app)/+page.svelte         # unsaved new-chat view
    (app)/c/[id]/+page.svelte   # saved conversation
  lib/
    api/                      # client, auth, chats, models, runs, SSE, schemas
    components/ui/            # buttons, dialogs, inputs, loading/error views
    components/layout/        # shell, sidebar, mobile drawer, user menu
    features/auth/            # session store and sign-in behavior
    features/chats/           # history list, pagination, title search
    features/chat/            # transcript, composer, rendering, turn controller
    features/models/          # catalog, selector, selection validation
    assets/                   # imported assets
static/                       # public assets
mocks/server/                 # local HTTP BFF, fixtures, controlled scenarios
tests/e2e/                    # Playwright journeys
docs/                         # product and engineering specifications
```

Keep API access out of presentation-only components. A chat controller composes API adapters and a pure turn-state reducer; components render that state and dispatch user actions. Do not persist passwords, session identifiers, prompts, or transcripts in browser storage. Local storage may hold non-sensitive theme/sidebar preferences.

## 7. Session and navigation lifecycle

1. Bootstrap `GET /auth/session` before mounting protected feature components. An unknown session renders a loading shell, never another user's cached data.
2. An anonymous user obtains a pre-login CSRF token and submits username/password. The BFF rotates the session and CSRF token on successful login.
3. Load the authorized model catalog and chat list. Resolve a saved URL only after session validation; validate any return URL as a same-origin application path.
4. On 401, abort subscriptions, discard user-scoped state, and show sign-in. Reauthenticate and refetch server data; never replay a generation automatically.
5. On successful logout, invalidate the server session and clear all feature caches. A network failure must offer a retry and must not claim server logout succeeded.

Use an opaque cookie with `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, and no `Domain` in production. The BFF enforces CSRF checks on mutations and all resource permissions; client route guards only control presentation. See [APIS](APIS.md) for bootstrap, rotation, timeouts, and localhost behavior. Cookie protection and CSRF are separate controls, as described in the [OWASP session guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).

## 8. Conversation and run lifecycle

An empty `/` view is an unsaved draft. First submission creates a chat, then posts a message with an idempotency key and expected chat version. The BFF atomically saves the user message, assistant placeholder, run, and durable dispatch intent before returning 202. It reconstructs authorized history itself; the browser never supplies authoritative prior messages.

The frontend subscribes to the returned run's event stream. A run pins its model ID even if the catalog later changes. The server permits one active run per chat; another chat may be viewed while the first continues. Route changes detach the subscription without cancelling work. Opening that conversation again retrieves its snapshot and active run.

```mermaid
stateDiagram-v2
  [*] --> queued
  queued --> running
  queued --> cancelling
  running --> cancelling
  queued --> failed
  running --> failed
  running --> completed
  cancelling --> cancelled
  cancelling --> completed: completion won the race
  cancelling --> failed
  completed --> [*]
  failed --> [*]
  cancelled --> [*]
```

The client additionally tracks `submitting`, `reconnecting`, and `disconnected` as presentation states; they are not server run statuses. Terminal server snapshots are authoritative. Partial output remains visible with a failed/cancelled label, never a completion indicator.

Stop sends a cancellation request, then waits for terminal status. Aborting a fetch only closes the local connection. Reconnect from the last applied event sequence and deduplicate replay. A hydrated message snapshot carries its own event watermark so replay cannot append already stored partial output twice; if replay has expired, refetch messages and poll run status. See [APIS](APIS.md) for exact event semantics.

## 9. Security, performance, and operations

- Authorize every chat, message, run, event subscription, and model on the server. Derive user/tenant scope from the session, never a browser-supplied owner ID.
- Render Markdown with raw HTML disabled, sanitized links, and remote embedded content disabled initially. Code blocks remain inert text.
- Use no-store for private API responses and no offline transcript cache. Apply a restrictive content security policy and prevent framing.
- Keep provider keys, internal service URLs, passwords, and source material out of browser bundles and logs. Record request/run IDs, durations, status, and model IDs for diagnostics.
- Batch stream rendering per animation frame; retain scroll position when the user scrolls upward. Paginate history and older messages instead of loading the entire account.
- Persist accepted runs and dispatch intent transactionally; use replay-safe workers and reconcile orphaned runs. Store operational state in Cloud SQL, not analytical event storage.
- Production routing must allow unbuffered SSE and heartbeats. Verify session expiry, upstream errors, and timeouts through the actual edge, not only Vite.

## 10. Deferred decisions and extension points

T00 resolves the BFF repository/owner, username directory/provisioning, tenant source, frontend host, and actual inference route. A supported backend execution mechanism and the deployed served-model IDs must be confirmed before a live release.

RAG, uploads, run approvals, MCP tools, and an agent activity view are future capabilities. Their backend permissions and durable workflow semantics must be defined before UI controls are enabled. See [RAG_DESIGN](RAG_DESIGN.md) and the deferred backlog in [TASKS](TASKS.md).

## Implemented local composition (2026-12-05)

The independent implementation uses SvelteKit 3 configuration in `vite.config.ts`, `ssr=false`, adapter-static output `build/200.html`, and `#lib/` imports. The source-reference paths above describe OpenWebUI, not files to copy. Design tokens live in `src/lib/styles/tokens.css`.

`conversation-store.ts` owns canonical metadata/messages, `submission-controller.ts` retains immutable uncertain actions, and `run-controller.ts` owns the visible stream and bounded recovery. Navigation aborts observers; only Stop requests backend cancellation. Account epochs reject stale responses. Markdown disables raw HTML/images and uses DOMPurify.

The development BFF is `mocks/server/`; the reusable local static preview is `scripts/serve-static.ts`. These are development/verification tools, not the external production BFF. [Integration decisions](INTEGRATION_DECISIONS.md) document the remaining owners and service gates.
