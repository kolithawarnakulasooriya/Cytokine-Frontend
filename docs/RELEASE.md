# Cytokine Frontend Release Guide

Status: local demo source and production static build available, 2026-12-05. Local CI configuration and evidence are recorded; GitHub CI, live services, deployment, and rollback validation have not run. **v0.1.0 remains a target, not an issued release.** See the [candidate record](../specs/001-initialize-frontend/validation/release-candidate.md).

## 1. Release scope and labels

v0.1.0 delivers the five capabilities in [PRD](PRD.md): a working frontend template, cookie-based username/password sign-in, chat list, chat interface, and model selection. RAG, agent approvals, uploads, and multi-model comparison are excluded.

Use distinct delivery labels:

- **Documentation baseline:** architecture/product/contracts and tasks only; historical documentation stage.
- **Mock-backed template/demo:** interactive frontend with a clearly identified development HTTP BFF. It does not establish production persistence, authorization, or inference integration.
- **Live release candidate:** the frontend passes the required journeys against the actual application BFF/inference path through production-style routing.
- **Released version:** a reviewed candidate has been deployed within the authorized release scope and its smoke checks pass.

## 2. Version and compatibility policy

Use semantic versions for the frontend once `package.json` exists. First candidate: `0.1.0-rc.1`; target release: `0.1.0`. Record the frontend commit/build ID, dependency lockfile, Node version, BFF version, contract revision, and model catalog/served-model configuration.

Keep `/api/v1` changes backward-compatible within the supported release window. New optional fields/events require tolerant clients; changing required payloads, session semantics, or event ordering requires an explicit compatibility plan. Rollback only to a frontend build supported by the currently deployed BFF.

## 3. Required pre-release gates

Release approval markers remain open; local evidence does not constitute live release approval.

- [ ] T00–T06 and B00–B05 acceptance criteria in [TASKS](TASKS.md) are satisfied for live release; T07 packaging and validation use this checklist. Outstanding deferred work is clearly excluded.
- [ ] Package/Node versions are pinned, lockfile committed, and setup instructions work from a clean checkout.
- [ ] API/event schemas, generated types, mocks, and BFF behavior agree; no undocumented production endpoint assumptions remain.
- [ ] Run the following implemented checks, plus `contracts:check`, `contracts:check-generated`, `contracts:compat`, and `test:host` after the build:

  ```bash
  npm ci
  npm run check
  npm run lint
  npm run format:check
  npm run test:unit
  npm run test:coverage
  npm run test:e2e
  npm run build
  ```

- [ ] Required behavior tests pass, with at least 80% statement/branch coverage in API/stream/state modules. A no-tests success mode does not satisfy this gate.
- [ ] Review production dependencies and bundle contents; resolve applicable exploitable findings and verify no mock credentials, fixtures, tokens, or private configuration are shipped.
- [ ] Record keyboard/accessibility review, responsive screenshots, browser versions, and PRD performance measurements. Distinguish inference latency from frontend rendering time.
- [ ] Document any remaining defects with impact and owner; session/authorization failures, data loss, duplicate accepted turns, and false completion block release.

## 4. Packaging and environment

Build static assets with the verified toolchain. The final build directory and SPA fallback filename must match the actual adapter configuration; do not assume the reference repository's `index.html` fallback is correct for this application.

Serve the frontend and `/api/v1` under the same HTTPS origin. Route API requests before SPA fallback. Missing assets return 404; unknown API paths return API errors rather than HTML. Cache content-hashed public assets immutably, revalidate the application shell, and use no-store for private API responses. Keep the service worker/offline transcript cache disabled in v0.1.

The BFF must have session storage, username verification/provisioning, database migrations, allowed-origin configuration, private inference connectivity, and durable run/event infrastructure configured. Store secrets server-side. `CYTOKINE_BFF_ORIGIN` is for the development proxy only; production uses edge routing. Test-only HTTP cookie settings must fail production configuration validation.

Ensure the edge allows unbuffered `text/event-stream`, heartbeat delivery, and connection lifetimes compatible with the run/session policies. Verify those properties with a browser through staging HTTPS.

## 5. Live smoke checklist

- [ ] Valid username/password sets the production HttpOnly/Secure/SameSite cookie; no auth token appears in browser storage. Invalid credentials remain generic.
- [ ] Refresh restores the session; timeout and confirmed logout prevent further private API/event access. Sign in as another user and verify no previous-user data remains.
- [ ] Open `/` and a saved `/c/{id}` directly. Verify history pagination/search and the mobile drawer.
- [ ] Select an authorized model, send a message, observe incremental output, refresh, and verify saved messages/model labels.
- [ ] Navigate away during generation and return without starting another run. Test interrupted SSE, late subscription, expired replay, and snapshot recovery.
- [ ] Test Stop, cancellation/completion races, rate limits, unavailable models, timeout, and inference failure. Partial text must retain an accurate status.
- [ ] Retry a lost submission acknowledgment with the same idempotency key; verify no duplicate turn. Restart a backend/worker during an accepted run and verify recovery or durable failure.
- [ ] With two users, attempt foreign chat/message/run/event access and unauthorized model selection. Verify rejection at the BFF, not merely hidden controls.
- [ ] Confirm safe Markdown, no secret/prompt logging, private-response cache headers, and actual edge stream behavior.

## 6. Rollout and rollback

Prepare an immutable artifact, staging evidence, and release notes before promotion. Use the project's chosen hosting workflow; no cloud CLI command or deployment pipeline is prescribed until T00 selects it.

Deploy a compatible BFF contract before clients that require it. Keep the previous frontend artifact available and record its supported BFF revision. Use backward-compatible database changes; frontend rollback must not require destructive data restoration.

Monitor request failures, auth failures, stream disconnects, queue/run timeouts, cancellation latency, and duplicate-run signals using request/run IDs. Do not record raw conversation content by default. Roll back the frontend for a client regression; coordinate backend rollback separately when a service/contract change is responsible. Recheck login, a saved conversation, and streaming after rollback. An incompatible backend must be restored or adapted before serving the previous frontend.

## 7. Release evidence template

```text
Version / release label:
Frontend commit and artifact ID:
Node / lockfile / build environment:
BFF version / API and event contract revision:
Model catalog IDs / backend adapter configuration:
Checks run and result links:
Mock and live environment results:
HTTPS cookie / two-user authorization / restart recovery evidence:
Screenshots / browsers / accessibility / performance results:
Known limitations and deferred features:
Rollback artifact and compatible BFF revision:
Release owner / deployment authorization / deployment time:
Post-deployment smoke result:
```

Do not prefill passing results. Complete this record only from observed checks and actual release actions.

## 8. Local demo evidence

The local source version is `0.1.0-dev.0`; the contract remains provisional. [Acceptance](../specs/001-initialize-frontend/validation/acceptance.md), [build identity](../specs/001-initialize-frontend/validation/build-artifact.json), and [live blockers](../specs/001-initialize-frontend/validation/live.md) record the observed boundary. Operational release and reviewer-owned requirements checklists remain unapproved. No deployment, service restart, commit, or release tag was performed.
