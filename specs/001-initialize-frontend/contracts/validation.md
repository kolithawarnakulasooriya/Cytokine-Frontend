# Contract Validation and Generation Design

Status: proposed Phase 1 design, 2026-12-05. This describes future B00/US1 tooling; it does not create executable schemas, generated code, fixtures, or successful evidence.

## Canonical schema and provenance

Author the root `contracts/openapi.yaml` and JSON Schema 2020-12 definitions once. Use stable local schema IDs/references, explicit required/nullable types, the draft-2020 validator, and deliberate format validation. Resolve the registered local graph rather than fetching arbitrary remote schemas during checks. Validate the OpenAPI document separately from compiling its entity schemas.

Baseline metadata records version, provisional/agreed status, source revision, schema/generator versions, and actual acknowledgments. Generator outputs include baseline and toolchain provenance. Keep generated TypeScript and standalone ESM validators deterministic and derived; a check-only run compares expected outputs without rewriting the worktree. Browser consumers import validators, not the schema compiler.

## Example manifest semantics

Every entry names a unique case ID, baseline version, operation/event variant, fixture reference, category, and expected verdict. The future manifest schema distinguishes:

| Category | Required meaning | Verdict establishes |
| --- | --- | --- |
| `schema` | Schema reference, request/response/event direction, payload fixture, `valid` or `invalid` expectation | The payload has its expected structural/declared-constraint verdict |
| `scenario` | Operation ID, initial-state/interaction fixture references, expected status/error/outcome/effect assertions | A scenario is described completely; its actual behavior passes only when a runner observes matching effects |

A schema-valid forbidden request may correctly produce a schema-valid 403 error response. Keep its expected denial in a scenario; do not label the error response schema-invalid. A bodyless 204 response is represented as absent content, not an invented empty JSON response. Headers and frame metadata are validated in their own layer.

Derive mandatory coverage from declared operations, request/status/media/header variants, applicable error-code alternatives, event discriminators, and required scenario declarations in the baseline. The manifest must not declare its own omissions acceptable. Missing/duplicate IDs, missing files, invalid references, malformed fixtures, stale baseline versions, missing mandatory coverage, and unexpected verdicts fail.

Collection default membership, user/assistant nullability relationships, and resource/run/model identity consistency need semantic payload checks where a single field schema is insufficient. Cookie/CSRF, ownership, version conflicts, concurrent idempotency, cancellation, replay, and durable dispatch require scenario runners; structural checks cannot certify them.

## Planned command lifecycle

| Command | Inputs and phase | Result/failure boundary |
| --- | --- | --- |
| `contracts:check` | Authored schemas, inventory, manifest, payload fixtures | Compile/validate complete coverage and expected schema verdicts; validate scenario descriptions without claiming their service outcomes passed |
| `contracts:generate` | Checked baseline and pinned generator/toolchain | Write deterministic consumer types/standalone validators; no handwritten duplicate schemas |
| `contracts:check-generated` | Current baseline and committed generated artifacts | Fail missing/stale/different output without mutating files |
| `contracts:compat` | Explicit candidate and immutable prior baseline references, or explicit initial-adoption record | Conservative compatibility verdict; missing prior configuration is an error, never a silent pass |

These commands become npm scripts in US1. Configure Node-only contract tests before browser tooling. Later mock tests run scenario assertions against the HTTP service; live tests separately require configured actual services and redacted evidence. Missing live prerequisites are blocked, not a passing skip.

## Compatibility checker guarantees and limits

Record the immutable prior baseline and compare in the correct direction: a new server must continue accepting supported old requests, and an old client must tolerate supported new responses/events. Do not use one undirected schema diff for both.

Known incompatible required-field removal/type changes, narrowed accepted request values, removed outcomes, or newly required client input fail according to the baseline's rules. Compatible additive response fields remain tolerated by consumers. Unsupported schema constructs/diff classes and changes to session/idempotency/order/cancellation semantics require explicit review and corresponding scenario evidence; static comparison cannot prove arbitrary behavioral compatibility.

Initial adoption records that there is no earlier baseline and makes no backward-compatibility claim. A provisional contract cannot acquire agreed status through passing examples alone. Current generated code proves provenance, not production authorization, restart durability, or release readiness.

## Mapping to existing tasks

T011–T012 cover checker/generation/compatibility behavior; T013–T019 author the baseline; T020–T023 implement its tooling. T036–T083 add mock/consumer scenarios. T084 and T089–T091 supply CI and actual-service evidence. This design retains those task IDs and all checkbox states.
