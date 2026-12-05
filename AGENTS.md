# Repository Guidelines

## Scope & Required Reading

Build Cytokine's independent, OpenWebUI-inspired frontend. Read [PRD](docs/PRD.md),
[Architecture](docs/Architecture.md), [API contracts](docs/APIS.md), and
[Codex guide](docs/CODEX_GUIDE.md). Select work from [TASKS](docs/TASKS.md) and record
acceptance evidence. The current application is a local mock-backed demo; live BFF,
inference, HTTPS, and durability acceptance remain pending. Keep this canonical filename.

## Project Structure & Module Organization

Use `src/routes/` for SvelteKit pages, `src/lib/features/` for auth/chat/model stores and
controllers, `src/lib/components/` for shared UI, and `src/lib/api/` for HTTP/stream adapters.
Public assets belong in `static/`; development server code in `mocks/server/`.
Colocate `*.test.ts` unit/component tests; place Playwright `*.spec.ts` journeys in
`tests/e2e/`. Executable schemas/examples live in `contracts/`. Never edit generated
`src/lib/api/generated/` files by hand.

The application BFF owns sessions, persistence, authorization, and inference credentials.
Treat the OpenWebUI checkout as a read-only reference; implement components independently.

## Build, Test, and Development Commands

Use Node 22.19.0 and npm 11.12.0. Run `npm ci`, copy `.env.example` to `.env.local`, and
supply a throwaway password before `npm run dev:mock`. Real development uses
`CYTOKINE_BFF_ORIGIN` and `npm run dev`.

Run `npm run check`, `lint`, `format:check`, `test:coverage`, `test:e2e`, and `build`
using the `npm run` prefix for each. Run `test:host` after building. Contract changes
require `contracts:check`, `contracts:generate`, `contracts:check-generated`, and
`contracts:compat`. See [README](README.md) for full commands.

## Coding Style & Naming Conventions

Use two-space indentation, single quotes, strict TypeScript, ESLint, and Prettier.
Name components `PascalCase.svelte`, modules `kebab-case.ts`, and functions/variables
`camelCase`. Preserve wire-format `snake_case` at API boundaries. SvelteKit 3 configuration
belongs in `vite.config.ts`; use the `#lib/` imports with explicit file extensions.

## Testing & Pull Requests

Use Vitest/Testing Library and Playwright. Maintain at least 80% statement/branch coverage
across API/stream/state code and test expiry, ownership, stale replies, uncertain submissions,
and stream recovery. Mock results do not establish live service acceptance.

Use Conventional Commits, e.g. `feat(chat): stream responses`; this is an adopted convention,
not inferred history. PRs reference task IDs, explain behavior, list observed checks and
limitations, and include UI screenshots. Preserve reviewer-owned checklist markers.
Never persist passwords, authentication tokens, or transcripts in browser storage.
