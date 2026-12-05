# Quickstart Validation Guide

Status: future run guide, 2026-12-04. Commands become available when their tasks are implemented. None has been run successfully as part of planning.

## Prerequisites

Use Setup's exact Node/npm versions and lockfile. Set throwaway mock credentials in an untracked environment file using names from the future `.env.example`. Do not use provider keys or real accounts in demo fixtures. Real-service mode requires a separately configured BFF.

## Contract MVP: US1

After Setup/Foundation and US1:

```bash
npm ci
npm run contracts:check
npm run contracts:generate
npm run contracts:check-generated
npm run contracts:compat
```

Expected: operation/status/error/event coverage is complete, valid/invalid examples produce expected verdicts, generation is current, and compatibility is checked against an explicit previous baseline or recorded initial adoption. Remove one required example in a disposable copy and verify failure. Provisional checks do not establish backend agreement.

## Application: US2–US6

```bash
npm run dev:mock
```

Expected: visible demo shell, theme, responsive navigation, and real HTTP mock cookies after US3. Follow [tasks.md](tasks.md) story tests: sign-in/refresh/logout; more than 30 chats; two model choices; one streamed turn with Stop/recovery. Direct saved-chat addresses resolve through SPA routing.

For real-service development, set `CYTOKINE_BFF_ORIGIN` only in Vite's development-server environment and run `npm run dev`. Missing configuration must stop startup, never select mocks.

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

## Live validation

Use the actual BFF/inference route and two configured test accounts. Verify HTTPS cookies/CSRF, foreign resource/model rejection, unchanged lost-response retry, unbuffered SSE, timeouts/cancellation races, and accepted-run recovery after an owner-coordinated restart.

Record missing endpoints/accounts/permissions as blocked in `validation/live.md`, never passing skipped tests. Exclude credentials/content from evidence. Follow [RELEASE](../../docs/RELEASE.md) for version/rollback records. This guide does not authorize deployments or sibling changes.
