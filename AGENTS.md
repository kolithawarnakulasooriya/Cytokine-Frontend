# Repository Guidelines

## Scope & Required Reading

Build Cytokine's independent, OpenWebUI-inspired frontend. Read [PRD](docs/PRD.md), [Architecture](docs/Architecture.md), [API contracts](docs/APIS.md), and [Codex guide](docs/CODEX_GUIDE.md) before implementation. Select work from [TASKS](docs/TASKS.md); use [RELEASE](docs/RELEASE.md) for delivery.

This repository currently contains documentation only. Planned directories, dependencies, scripts, and APIs are not implemented. Keep this distinction explicit when reporting progress. Maintain this canonical filename, `AGENTS.md`.

## Project Structure & Module Organization

The target stack is Svelte, SvelteKit, TypeScript, and Tailwind CSS. Use `src/routes/` for pages, `src/lib/features/` for auth/chat/model behavior, `src/lib/components/` for shared UI, and `src/lib/api/` for typed HTTP and streaming adapters. Use SvelteKit's `static/` for public assets, colocate unit tests, and place browser tests in `tests/e2e/`. Keep the development HTTP backend in `mocks/server/`.

The application BFF is a separate service. Keep inference credentials, session validation, persistence, and agent execution there. Treat the local OpenWebUI checkout as a read-only reference; implement Cytokine components independently.

## Build, Test, and Development Commands

Task T01 must introduce npm scripts and a lockfile. Planned commands: `npm ci`, `npm run dev:mock`, `npm run dev`, `npm run check`, `npm run lint`, `npm run format:check`, `npm run test:unit`, `npm run test:e2e`, and `npm run build`. Their intended behavior is defined in [CODEX_GUIDE](docs/CODEX_GUIDE.md). Do not report them as available until verified.

## Coding Style & Naming Conventions

Use two-space indentation, single quotes, strict TypeScript, and formatter-controlled output. Name Svelte components `PascalCase.svelte`, TypeScript modules `kebab-case.ts`, and functions/variables `camelCase`. Keep wire-format `snake_case` at API boundaries. Configure ESLint and Prettier during scaffolding.

## Testing & Delivery

Use Vitest/Testing Library for behavior tests and Playwright for user journeys. Name tests `*.test.ts` and `*.spec.ts`, respectively. Cover session expiry, ownership failures, stream interruption, duplicate submissions, and model selection. Mark tasks complete only with acceptance evidence.

Use Conventional Commits, such as `feat(chat): stream responses`; this is a new convention, not inferred history. PRs must reference task IDs, describe behavior, list checks, and include screenshots for UI changes. Update affected contracts with implementation changes. Never store authentication tokens in browser storage or expose secrets through public configuration.
