# US1 — Executable provisional contracts

Baseline: `0.1.0-provisional.1`. `contracts:check` inventories 14 operations, six event variants, 194 valid/invalid schema cases, and 18 described behavioral scenarios. Described scenarios are not passing service observations. Tests reject missing coverage/files, wrong verdicts/references, duplicate cases, stale generated files, required-field/enum breakage, and changed behavioral policy.

`contracts:generate` emits deterministic TypeScript and standalone Ajv validators; `contracts:check-generated` checks them without writes. `contracts:compat` reports explicit initial adoption. Future comparisons require an immutable prior snapshot and matching digest; unsupported/behavioral changes require review.

The initial tests failed on missing implementation modules before they passed. See [local checks](validation-results.json). No backend acknowledgment exists; shared-team agreement remains blocked.
