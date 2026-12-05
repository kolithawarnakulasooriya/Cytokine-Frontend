# Research: Cytokine Frontend Initialization

Status: planning decisions, reviewed 2026-12-05. Existing repository documents and constitution v1.0.0 supply the product decisions. Primary documentation was checked for the schema/tooling details below; no private service was contacted and no dependency was installed.

## Selected frontend delivery

**Decision**: Scope this planning pass to roadmap §3: US2–US6 and T024–T093, 70 frontend-delivery tasks. Retain T001–T023 as the 23-task prerequisite track, including US1's contract milestone. Use US2's working template as the selected frontend MVP, then auth → history → models → turns → local quality → live acceptance.

**Rationale**: The user's selected section names the five frontend capabilities and their T06/T07 validation/candidate work. It does not remove the contract dependency, imply a completed baseline, or authorize backend/infrastructure implementation. Existing task/story IDs and checkbox states remain valid.

**Alternatives considered**: Renumbering the frontend as US1–US5 would conflict with the feature spec and existing references. Treating contract delivery as the selected product MVP would obscure the requested working frontend. Dropping actual-service evidence would change the release definition.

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

## Reproducible version selection

**Decision**: T002 records a Node/npm/Svelte/SvelteKit/static-adapter/Vite compatibility table using exact candidate versions, published engine/peer metadata, the source date, and actual install/check/build results. Select supported non-prerelease releases satisfying the intersection; commit the resolved lockfile and refresh the table when the combination changes.

**Rationale**: Version selection is a bounded implementation gate with reproducible evidence, not a request for another architecture choice. The official [npm view documentation](https://docs.npmjs.com/cli/v11/commands/npm-view/) supports inspecting specified package versions and metadata fields; do not substitute an unrecorded moving `latest` value for the chosen baseline.

**Alternatives considered**: A guessed version table becomes stale and can misstate compatibility. Deferring pinning without naming its evidence permits irreproducible setups.

## Schema dialect and compatibility direction

**Decision**: Canonical entity/event schemas explicitly use JSON Schema 2020-12 and stable local identifiers. Configure the draft-2020 validator and formats deliberately. Define nullability through JSON types and requiredness separately. Request schemas reject unauthorized writable fields; responses and known events tolerate compatible additive optional fields while validating their required structure. Unknown event types follow the separate envelope/recovery policy.

**Rationale**: [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.1.html#schema-object) uses a JSON Schema 2020-12-based schema model. [Ajv's version guidance](https://ajv.js.org/json-schema.html#draft-2020-12) requires its dedicated 2020-12 validator class. Keeping mutation strictness separate from response extensibility preserves the release compatibility policy.

**Alternatives considered**: Treating nullable fields as optional changes the wire contract. Rejecting every new response field would break the promised additive compatibility. Mixing dialects in one validator instance makes checks unreliable.

## Example verdicts and compatibility limits

**Decision**: Give schema examples and behavior scenarios distinct manifest entries and verdicts. Derive mandatory operation/status/error/event coverage from the declared baseline rather than from the examples claiming coverage. Compile local schemas and generate ESM validators in Node; generated files carry baseline/generator provenance and deterministic check-only comparison.

**Rationale**: A valid error response can represent an intentionally denied action. Payload validation cannot establish authorization or durable effects. Ajv supports [standalone ESM generation](https://ajv.js.org/standalone.html), keeping browser runtime schema compilation outside the design.

**Alternatives considered**: Calling all negative cases schema-invalid hides forbidden-but-well-formed requests. Treating a schema diff as proof of arbitrary behavioral compatibility overstates what static tools can establish.

**Decision**: Compatibility checks are conservative: known incompatible structural changes fail; unsupported or semantically consequential changes require explicit review and matching scenario evidence. A first adoption is recorded explicitly; it is not silently compared against an empty document. See [validation design](contracts/validation.md).

## Scope and lifecycle refinements

**Decision**: Keep the 32,000-character limit on submitted user text only. Keep every active-run event, then every event for at least 24 hours after termination. Model browser submission/connection state independently from authoritative run status; terminal outcomes and message watermarks govern recovery.

**Rationale**: These clarify the existing APIS agreement rather than introduce new capabilities or routes. The previous summary wording must not create a smaller assistant-output limit or imply that only terminal event frames are retained.

**Alternatives considered**: Applying submission limits to all messages can reject valid output. Combining browser disconnection with server failure can duplicate work or falsely complete an answer.

## Frontend composition and single ownership

**Decision**: Define [UI composition](contracts/ui.md) alongside HTTP/events. Keep generated wire DTOs separate from client-only view state. Use the conversation store for canonical metadata/messages, model store for catalog/selection intent, submission controller for immutable pending actions, pure reducer for turn transitions, and run controller for subscription effects.

**Rationale**: Two writable versions of a chat model/transcript or competing owners of a replay cursor make late responses and retries unsafe. An account lifecycle generation and active view identity let existing controllers discard obsolete results, including an old account's delayed 401. New-chat promotion establishes a saved identity without forcing navigation back from another view.

**Alternatives considered**: Adding a new controller layer or wire fields is unnecessary. Using only the current pathname cannot distinguish two unsaved views at `/`, and keeping private maps across account changes risks stale content. Automatically repeating uncertain mutations after a full reload conflicts with the accepted-work recovery policy.
