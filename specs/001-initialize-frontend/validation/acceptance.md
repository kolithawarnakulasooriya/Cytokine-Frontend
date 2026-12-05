# Acceptance evidence matrix

Status: local demo review, 2026-12-05. No live v0.1 acceptance or release approval is claimed. See [local command results](validation-results.json), [build identity](build-artifact.json), and [live blockers](live.md).

| Requirement | Evidence boundary                            | Record                                             | Status                                                      |
| ----------- | -------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------- |
| FR-001      | Executable schemas/generation                | [Evidence](us1.md)                                 | Local observed                                              |
| FR-002      | Session/CSRF/run policy contracts            | [Evidence](us1.md)                                 | Demo observed; live pending                                 |
| FR-003      | Positive/negative schema and behavior cases  | [Evidence](us1.md)                                 | Local observed; scenarios require service evidence          |
| FR-004      | Cross-team baseline agreement                | [Evidence](live.md)                                | Blocked                                                     |
| FR-005      | Unresolved integration decisions             | [Evidence](../../../docs/INTEGRATION_DECISIONS.md) | Recorded                                                    |
| FR-006      | Repeatable install/start/check/build         | [Evidence](us2.md)                                 | Local observed                                              |
| FR-007      | Responsive light/dark shell                  | [Evidence](accessibility.md)                       | Local observed                                              |
| FR-008      | Explicit mock/real modes                     | [Evidence](us2.md)                                 | Local observed                                              |
| FR-009      | Provisioned credential sign-in               | [Evidence](us3.md)                                 | Demo observed                                               |
| FR-010      | Restoration/expiry/logout/account isolation  | [Evidence](us3.md)                                 | Demo observed                                               |
| FR-011      | Server-owned cookie and CSRF                 | [Evidence](us3.md)                                 | HTTP demo observed; HTTPS blocked                           |
| FR-012      | Private state/storage boundaries             | [Evidence](us3.md)                                 | Local observed                                              |
| FR-013      | Owned history/search/pagination              | [Evidence](us4.md)                                 | Demo observed; live ownership pending                       |
| FR-014      | Lazy creation/saved addresses                | [Evidence](us6.md)                                 | Demo observed                                               |
| FR-015      | Stale/account/route guards                   | [Evidence](us4.md)                                 | Local observed                                              |
| FR-016      | Accessible authorized-model selection        | [Evidence](us5.md)                                 | Demo observed                                               |
| FR-017      | Persisted/pinned model choices               | [Evidence](us5.md)                                 | Demo observed                                               |
| FR-018      | Composer guards and keyboard behavior        | [Evidence](us6.md)                                 | Local observed                                              |
| FR-019      | Atomic accepted turn identities              | [Evidence](us6.md)                                 | In-memory demo observed; durability blocked                 |
| FR-020      | Idempotent uncertain actions                 | [Evidence](us6.md)                                 | Demo observed                                               |
| FR-021      | Incremental output and recovery              | [Evidence](us6.md)                                 | Demo observed; live edge pending                            |
| FR-022      | Detach versus explicit cancellation          | [Evidence](us6.md)                                 | Demo observed                                               |
| FR-023      | Safe text/Markdown/code                      | [Evidence](us6.md)                                 | Local observed                                              |
| FR-024      | Keyboard/responsive/contrast review          | [Evidence](accessibility.md)                       | Focused local review                                        |
| FR-025      | Separate demo/live evidence                  | [Evidence](live.md)                                | Recorded; live blocked                                      |
| FR-026      | Dependency-ordered delivery                  | [Evidence](../tasks.md)                            | Local phases implemented; live gates open                   |
| SC-001      | Both teams/complete contract conformance     | [Evidence](us1.md)                                 | Local inventory passes; backend agreement blocked           |
| SC-002      | Clean reviewer startup/deep links            | [Evidence](us2.md)                                 | Local observed                                              |
| SC-003      | Required application journeys                | [Evidence](validation-results.json)                | Demo checks observed; live pending                          |
| SC-004      | No duplicated accepted work/restart recovery | [Evidence](us6.md)                                 | Demo observed; actual restart blocked                       |
| SC-005      | Two-user resource/model authorization        | [Evidence](us3.md)                                 | Demo observed; live blocked                                 |
| SC-006      | Large history and model selection            | [Evidence](us4.md)                                 | Demo observed                                               |
| SC-007      | Shell/pending/delta responsiveness           | [Evidence](performance.md)                         | Local measured workload only                                |
| SC-008      | Keyboard and responsive layouts              | [Evidence](accessibility.md)                       | Focused local review; broader assistive-tech review pending |
| SC-009      | Version/release/rollback evidence            | [Evidence](release-candidate.md)                   | Demo record; live acceptance blocked                        |

All reviewer-owned checklist markers remain untouched. Local evidence uses throwaway accounts and deterministic data; backend/model versions are unavailable. Source/build, toolchain, and contract versions are recorded separately from unverified service configuration.
