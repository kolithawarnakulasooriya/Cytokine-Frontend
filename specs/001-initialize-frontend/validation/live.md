# Live verification — BLOCKED

No reachable application BFF, provisioned live test accounts, model deployment, production-style HTTPS origin, durable execution infrastructure, restart owner, or prior compatible rollback artifact was supplied. Mock results do not satisfy these gates. No external writes, deployments, or service restarts were performed.

Configured future checks are `npm run test:live` and `npm run test:live:e2e`. They fail explicitly when prerequisites are absent; they are excluded from default unit/browser CI. An authorized operator must provide `CYTOKINE_LIVE_ORIGIN`, two throwaway account pairs (`CYTOKINE_LIVE_USERNAME/PASSWORD` and `CYTOKINE_LIVE_SECOND_USERNAME/PASSWORD`), and `CYTOKINE_LIVE_ALLOW_TEST_WRITES=yes`. These checks create a persistent test conversation and may submit/cancel a test run; they are not read-only. Never use production personal accounts.

Still required:

1. Obtain actual BFF/contract, account/provisioning, tenancy, catalog/model, hosting, and durability owner decisions.
2. Run two-user chat/message/run/event/model policy checks and HTTPS cookie/CSRF/revocation journeys.
3. Observe unbuffered SSE/heartbeats and actual inference, timeout, unavailable-model, and Stop/completion races through the edge.
4. With separate owner authorization, restart a backend/worker after acceptance; prove one durable action and resumed or authoritative failed execution without duplicate commits.
5. Record backend/model versions, compatible rollback artifact, deployment authorization, and staging smoke results.

T089, T090, and live-candidate completion T093 remain pending. Reviewer-owned requirements and release checklist markers remain unchanged.
