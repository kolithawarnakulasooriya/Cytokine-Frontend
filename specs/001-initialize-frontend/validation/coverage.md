# API, stream, and state coverage

Observed with `npm run test:coverage` on 2026-12-05. The configured gate requires at least **80% statements and branches per file** in the covered API and canonical state/store/controller modules. Generated validators/types, test files, Markdown rendering, and the DOM-only scroll helper are excluded; content safety and scroll behavior have separate component/browser tests.

Overall: **95.63% statements**, **89.22% branches**. All per-file gates pass.

| Module                                           | Statements | Branches |
| ------------------------------------------------ | ---------: | -------: |
| `src/lib/api/auth.ts`                            |       100% |     100% |
| `src/lib/api/chats.ts`                           |       100% |   88.88% |
| `src/lib/api/client.ts`                          |     95.65% |   93.33% |
| `src/lib/api/errors.ts`                          |       100% |     100% |
| `src/lib/api/models.ts`                          |       100% |     100% |
| `src/lib/api/runs.ts`                            |       100% |     100% |
| `src/lib/api/stream.ts`                          |     96.72% |   92.15% |
| `src/lib/features/auth/session-store.ts`         |     93.33% |   93.54% |
| `src/lib/features/chat/conversation-store.ts`    |     97.72% |    88.4% |
| `src/lib/features/chat/run-controller.ts`        |      91.6% |      84% |
| `src/lib/features/chat/submission-controller.ts` |      92.3% |    87.3% |
| `src/lib/features/chat/turn-state.ts`            |       100% |     100% |
| `src/lib/features/chats/chat-list-store.ts`      |     97.05% |   89.47% |
| `src/lib/features/models/model-store.ts`         |       100% |   85.18% |
| `src/lib/features/theme/theme-store.ts`          |       100% |   85.71% |

Tests exercise authentication/ownership denials, stale account/query replies, immutable uncertain actions, Unicode input, all known stream outcomes, sequence gaps/EOF, snapshot watermarks, terminal read ordering, cancellation intent, reconnect/poll limits, and teardown. Remaining branches include secondary transport failures and stale observer guards. Coverage does not establish live service correctness. See [command results](validation-results.json) and [live blockers](live.md).
