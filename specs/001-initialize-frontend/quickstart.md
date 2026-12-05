# Quickstart Validation Guide

Status: future run guide, reviewed 2026-12-05. Commands become available when their tasks are implemented. None has been run successfully as part of planning.

**Selected scope**: [First iteration: frontend delivery](tasks.md#selected-scope), T024–T093, after the retained T001–T023 prerequisites. **Frontend MVP**: US2 working template; the five selected stories retain their existing US2–US6 IDs.

## Prerequisites

Use Setup's exact Node/npm versions and lockfile. Set throwaway mock credentials in an untracked environment file using names from the future `.env.example`. Do not use provider keys or real accounts in demo fixtures. Real-service mode requires a separately configured BFF.

Setup records the engine/peer compatibility table before installing a candidate combination. Use the installed test runners after their configuration exists; authoring browser tests before UI implementation does not make a missing browser host meaningful failure evidence. Start the applicable host before validating behavior.

## Prerequisite validation: US1

After Setup/Foundation and US1:

```bash
npm ci
npm run contracts:check
npm run contracts:generate
npm run contracts:check-generated
npm run contracts:compat
```

Expected: operation/status/error/event coverage is complete, valid/invalid examples produce expected verdicts, generation is current, and compatibility is checked against an explicit previous baseline or recorded initial adoption. Remove one required example in a disposable copy and verify failure. Provisional checks do not establish backend agreement.

The first validation run can compile/check schemas and examples without generating consumers. Generation then produces the future `src/lib/api/generated/` artifacts, and check-only mode establishes freshness. Compatibility invocation uses the prior reference recorded in the baseline; first adoption must be explicit rather than silently skipped. [Validation design](contracts/validation.md) defines what each verdict establishes.

## Application: US2–US6

```bash
npm run dev:mock
```

Expected: visible demo shell, theme, responsive navigation, and real HTTP mock cookies after US3. Follow [tasks.md](tasks.md) story tests: sign-in/refresh/logout; more than 30 chats; two model choices; one streamed turn with Stop/recovery. Direct saved-chat addresses resolve through SPA routing.

For real-service development, set `CYTOKINE_BFF_ORIGIN` only in Vite's development-server environment and run `npm run dev`. Missing configuration must stop startup, never select mocks.

`dev:mock` starts both Vite and the loopback HTTP mock with a development-only demo indicator. Configure fault scenarios through test/process fixtures, not application query parameters or a production-accessible bypass. Production artifacts contain neither mock imports nor a runtime mode switch.

### Incremental validation boundaries

| Story | Independent validation | Evidence boundary |
| --- | --- | --- |
| US1 | Schema/manifest coverage, valid/invalid examples, deterministic generation, conservative compatibility verdict | Contract MVP; no actual service approval implied |
| US2 | Clean startup, theme/layout/error states, controlled deep-link shell, missing-real-config failure, production output separation | Test-only controlled session/chat responses; no application auth bypass or proof of cookie login |
| US3 | Two users; login failures/success, refresh, expiry, confirmed/unconfirmed logout, HTTP cookie/storage observations | Mock HTTP behavior first; HTTPS/live policy remains separate |
| US4 | More than 30 chats, paging, stale searches, unavailable URLs, account reset, older-page reading position | Saved messages/model snapshots may be controlled; production ownership still requires live evidence |
| US5 | Two permitted models, defaults/exact IDs, saved choices, unavailable/empty states, active-run lock | Controlled run state allowed; accepted-model transmission completes in US6 |
| US6 | One accepted turn, byte/event recovery, message watermark hydration, Stop races, refresh/navigation/uncertain retry | Mock behavior; real persistence/restart/inference/edge acceptance remains distinct |

Run auth observations with actual HTTP cookies after US3, and full saved transcript/model restoration after US4–US5. A shell-only US2 checkpoint cannot claim those later increments are complete.

### Frontend integration scenarios

After the relevant stories exist, use the existing mock fixtures and browser journeys to validate [UI composition](contracts/ui.md):

1. Open chat A, move to B while A's read/generation is pending, then return to A. The current view remains correct, stale content never replaces B, and A resumes observation without cancellation or another turn.
2. Start a new unsaved conversation, then change views before creation/submission is acknowledged. The accepted chat retains its originating action, appears in eligible history, and does not force navigation back. A fresh New chat view at `/` has a different local identity.
3. Keep different drafts/model choices in two saved chats and switch between them. Canonical saved selection and pending choice are distinct; an unresolved model change blocks sending in its own chat without corrupting the other one.
4. Switch accounts while old reads, acknowledgments, or a delayed 401 are pending. The new account retains its own identity and private view; every previous-generation result is ignored and previous private maps/drafts are cleared.
5. Receive a newer delta before an older snapshot arrives. Ordinary hydration must not regress the applied content/watermark; deliberate recovery resets the snapshot and observation cursor together and introduces no duplicate text.
6. Refresh after a turn is accepted while the mock process remains running. Recover stored messages/model/run without resubmission. Do not treat memory-only unsent draft recovery or a reset mock process as promised durability.

Record observed results only after those journeys run. Tests/control fixtures remain outside production and do not grant private-service access.

## Automated checks

After implementation:

```bash
npx playwright install chromium
npm run check
npm run lint
npm run format:check
npm run test:unit
npm run test:coverage
npm run test:e2e
npm run build
```

Required tests cannot pass when absent; API/stream/state coverage reaches 80% statements/branches. Inspect output for mock imports/fixtures, credentials, and server-only origin values. Use a production-style test host to verify deep links, missing-asset 404s, and API errors remaining JSON.

Record the baseline and exact build/toolchain with each observed result. The two-second shell and 100-ms pending/delta targets use a recorded browser/hardware/workload profile; store service queue/generation timings separately. Write no passing evidence before the command and scenario actually complete.

## Live validation

A complete local demonstration can establish US2–US6 and T084–T088 evidence after its prerequisites. Actual-service tasks T089–T090 remain pending until configured access and permitted owner coordination exist; T091–T093 cannot claim live v0.1 acceptance from local results alone. Reviewer-owned release-checklist decisions remain independent of these implementation observations.

Use the actual BFF/inference route and two configured test accounts. Verify HTTPS cookies/CSRF, foreign resource/model rejection, unchanged lost-response retry, unbuffered SSE, timeouts/cancellation races, and accepted-run recovery after an owner-coordinated restart.

Record missing endpoints/accounts/permissions as blocked in `validation/live.md`, never passing skipped tests. Exclude credentials/content from evidence. Follow [RELEASE](../../docs/RELEASE.md) for version/rollback records. This guide does not authorize deployments or sibling changes.
