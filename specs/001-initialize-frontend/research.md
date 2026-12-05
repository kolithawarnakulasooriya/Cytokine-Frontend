# Research: Cytokine Frontend Initialization

Status: planning decisions, 2026-12-04. Existing repository documents and constitution v1.0.0 supply the product decisions. No live service was contacted and no dependency was installed for this research.

## Static frontend and separate BFF

**Decision**: Retain SvelteKit static SPA rendering, relative `/api/v1` calls, and the prescribed feature paths. Configure a dedicated fallback document and test deep links/API routing separately.

**Rationale**: Matches the analyzed OpenWebUI framework family and existing Cytokine boundary. SvelteKit supports a static SPA fallback; see [adapter-static](https://svelte.dev/docs/kit/adapter-static) and [page options](https://svelte.dev/docs/kit/page-options).

**Alternatives considered**: SSR/server actions would add a server boundary contrary to the constitution; a React rewrite disregards the agreed stack.

## Executable contract baseline

**Decision**: Root `contracts/openapi.yaml` describes the 14 HTTP operations and references JSON Schema 2020-12 files for entities, errors, and six event variants. Add baseline metadata and a manifest enumerating positive/negative cases, headers, nullable relationships, and semantic scenarios.

**Rationale**: One authored source supports generation and completeness checks. [openapi-typescript](https://openapi-ts.dev/) supports converting OpenAPI 3.0/3.1 descriptions to TypeScript. Types supplement runtime checks.

**Alternatives considered**: Handwritten parallel TypeScript/Zod/OpenAPI models invite drift. Parsing YAML alone does not detect missing examples, stale generated output, or behavioral incompatibility.

## Runtime validation without browser schema compilation

**Decision**: Use Ajv/formats in Node tooling and generate standalone ESM validators plus declarations under `src/lib/api/generated/`. Browser code imports validators, not a runtime compiler. Provide deterministic generation and check-only mode.

**Rationale**: Ajv documents [standalone generation](https://ajv.js.org/standalone.html) and avoiding relaxed CSP for runtime compilation in its [security guidance](https://ajv.js.org/security.html). Authorization and effects still require behavioral tests.

**Alternatives considered**: Compiling in the browser adds weight and can conflict with CSP. Unchecked JSON leaves the API/event boundary unvalidated.

## Cookie-capable local environment

**Decision**: Use Node HTTP with isolated memory, loopback binding, real HttpOnly cookies, Vite proxying, environment-provided demo credentials, and process-limited scenario controls. Inject a visible demo flag only during development; production cannot enable mocks through a query parameter or missing configuration.

**Rationale**: Browser interception alone cannot establish cookie acceptance. The Codex guide permits mock reset on restart only with accurate labeling.

**Alternatives considered**: Browser-storage auth violates the constitution. Bundled fixtures or fallback mocks can leak test content or hide missing services.

## Recoverable turns

**Decision**: Separate the pure turn reducer, submission controller, run observer, transport parser, and presentation. Hydrate from the assistant watermark, not a separately newer run cursor. Keep stable action IDs through uncertain attempts. Update the saved-chat URL before submitting its first turn so refresh can recover without automatically resubmitting.

**Rationale**: Enforces FR-019–FR-022 and the event contract. Idempotent replay can contain historical metadata; fetch the current snapshot instead of overwriting a newer chat version.

**Alternatives considered**: EOF-as-completion, new retry keys, and cancellation on navigation lose or duplicate work. A monolithic component obscures those transitions.

## Toolchain and evidence scope

**Decision**: Select mutually supported dependency releases during Setup and commit resolved versions. Use a provisional local baseline while T00/B01–B05 remain live blockers. Tests are required by this feature and constitution.

**Rationale**: The older reference ranges do not establish today's supported combination. Plans cannot claim installations, backend approval, durable persistence, or passing service checks.

**Alternatives considered**: Inventing exact versions/sign-off is misleading. Blocking local delivery on private infrastructure is unnecessary because the spec permits provisional demonstration work.
