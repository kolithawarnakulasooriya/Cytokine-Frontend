# Cytokine Frontend

An independent, OpenWebUI-inspired conversation interface for Cytokine. The first iteration
includes a responsive light/dark workspace, username/password cookie sign-in, searchable
chat history, streamed chat with Stop and recovery, and per-conversation model selection.

**Current delivery: local mock-backed demo.** The application BFF, production accounts,
model deployment, persistence, and HTTPS edge remain external integration dependencies.
See [integration decisions](docs/INTEGRATION_DECISIONS.md) and [acceptance evidence](specs/001-initialize-frontend/validation/acceptance.md).

## Run the demo

Use Node **22.19.0** and npm **11.12.0**:

```sh
npm ci
cp .env.example .env.local
# Edit .env.local: set CYTOKINE_MOCK_PASSWORD to a throwaway local password.
npm run dev:mock
```

Open **http://127.0.0.1:5173**. Sign in with `CYTOKINE_MOCK_USERNAME` (default in the example:
`analyst`) and your chosen password. No credentials are hardcoded. Optional second-account
settings support isolation checks. Both servers bind to loopback; Ctrl+C closes them.

The mock starts with 38 conversations per account and two demo models. Its generated
responses are deterministic examples. Refresh restores saved work while the mock process
runs; restarting it resets all data. Unsent drafts stay only in memory.

For a real development BFF, set `CYTOKINE_BFF_ORIGIN` to its HTTP(S) origin and run
`npm run dev`. Missing configuration fails; there is no fallback to the mock. Browser
requests always use relative `/api/v1` URLs. The BFF must implement the
[provisional contract](docs/APIS.md).

## Verify

```sh
npx playwright install chromium
npm run contracts:check
npm run contracts:check-generated
npm run contracts:compat
npm run check
npm run lint
npm run format:check
npm run test:coverage
npm run test:e2e
npm run build
npm run test:host
```

`test:unit` runs unit, component, contract, and local HTTP tests; `test:coverage` adds an
80% statement/branch gate over API, stream, and state code. Browser tests start their own
mock with random throwaway credentials; stop any manually started demo first. `test:host`
requires an existing build. `npm run preview` serves `build/200.html` with API-first routing
on port 4173; without a configured BFF, API requests return JSON 503.

`contracts:generate` refreshes checked-in types/validators. `format` applies formatting;
`format:check` is read-only. GitHub Actions configuration is included; no remote CI run or
deployment is claimed.

## Local failure scenarios

Set `CYTOKINE_MOCK_SCENARIO` in `.env.local`, restart the demo, and clear it afterward:
`lost-ack`, `duplicate-events`, `event-gap`, `malformed-events`, `expired-events`,
`early-eof`, `inference-unavailable`, `run-timeout`, `turn-rate-limited`,
`turn-unavailable`, `cancel-race`, `session-expiry`, `rate-limited`, `logout-failure`,
`slow-history`, `history-error`, `empty-history`, `empty-models`, or `unavailable-model`.
Controls are process-only and never HTTP endpoints.

## Structure and deployment

`src/routes/` composes pages; `src/lib/features/` owns account-scoped behavior;
`src/lib/api/` validates HTTP/events; `src/lib/components/` contains shared UI.
Contracts live in `contracts/`, the development BFF in `mocks/server/`, and browser tests
in `tests/e2e/`. See [AGENTS.md](AGENTS.md) for contribution rules.

Production requires a root-mounted static SPA and actual BFF under one HTTPS origin:
route `/api/v1` before SPA fallback, return 404 for missing assets, deliver SSE without
buffering, and set Secure/HttpOnly session cookies server-side. No service worker or
private browser cache is enabled. Live release and restart/rollback gates remain
[pending](specs/001-initialize-frontend/validation/live.md).
