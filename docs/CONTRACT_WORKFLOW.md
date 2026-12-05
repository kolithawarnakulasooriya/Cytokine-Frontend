# Contract Workflow

The root `contracts/` baseline is provisional. Its metadata records the version, source,
generator provenance, explicit initial adoption, and unresolved live decisions. Frontend
and backend acknowledgment must be recorded from actual review, never inferred from tests.

US1 introduces these commands:

- `contracts:check`: compile the registered local JSON Schema graph and validate OpenAPI
  operation/variant coverage, manifest references, expected payload verdicts, and semantic relations.
- `contracts:generate`: derive TypeScript and standalone ESM validators from that baseline.
- `contracts:check-generated`: compare deterministic output without changing files.
- `contracts:compat`: require explicit initial adoption or a recorded previous baseline;
  reject known breaking structural changes and require review for unsupported semantic changes.

Schema-negative fixtures must be rejected by their schema. A valid error response can
represent a deliberately denied semantic action; scenario descriptions do not prove the
actual service behaved correctly. HTTP/browser scenarios provide that separate evidence.

Checks fail for missing cases, files, schemas, unresolved local references, unexpected
verdicts, or stale generated files. Runtime validators do not compile schemas in the browser.
Live service checks remain blocked until configuration/accounts are available. An explicit
initial-adoption verdict makes no backward-compatibility or backend approval claim.
