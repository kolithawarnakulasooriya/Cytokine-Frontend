# Integration Decisions

Status: provisional local implementation baseline, 2026-12-05.

| Decision        | Local baseline                                                               | Live status                                                   |
| --------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Application BFF | Same-origin `/api/v1`; loopback HTTP mock for development                    | Repository/owner and reachable endpoint unconfirmed           |
| Accounts        | Environment-provided throwaway username/password pairs; cookie/CSRF sessions | User directory/provisioning owner unconfirmed                 |
| Ownership       | Owner-only resources; identity derived from session                          | Two-user live evidence required                               |
| Tenancy         | No tenant selector or invented tenant claim                                  | Backend must establish any tenant scope                       |
| Models          | Two explicitly labeled local fixture models                                  | Actual catalog/served aliases/inference path unverified       |
| Persistence     | In-memory mock; browser refresh works while process remains running          | Database, atomic dispatch, restart durability require B03–B05 |
| Hosting         | Static SPA and `/api/v1` under one origin                                    | Production host and edge configuration unconfirmed            |
| Deployment      | Local build and preview only                                                 | No deployment performed or implied                            |

The user authorized implementation with the release requirements checklist still pending.
Its reviewer-owned markers remain unchanged. A passing local demo does not satisfy live gates.

## Toolchain selection

Node `22.19.0` and npm `11.12.0` are available locally. Engine/peer metadata was
queried from npm on 2026-12-05. The initial Kit 2 choice was rejected after npm audit
identified advisories fixed in Kit 3. The selected application uses Kit 3.5.0, Svelte
5.60.2, adapter-static 4.0.1, Vite 8.4.1, plugin-svelte 7.3.3, and TypeScript 6.0.3.
ESLint 10.16.0 replaces its unsupported 9.x line. Node 22.19 satisfies their engine ranges.

OpenAPI TypeScript 7.13.0 declares a TypeScript 5 peer. A private development-only npm
workspace (`tooling/contracts`) isolates it with TypeScript 5.9.3 while sharing one root
lockfile and install command. It generates strings for the application and is never
imported into browser code. This is tooling isolation, not another production service.
Exact versions and subsequent verification evidence are recorded in the lockfile and
feature validation artifacts. Kit 3 configuration belongs in `vite.config.ts`; `#lib`
replaces the reference application's `$lib` alias. The prescribed source directories remain.

## Baseline agreement

The contract is provisional, derived from `docs/APIS.md` and the feature contract designs.
No backend maintainer acknowledgment, live endpoint, model deployment, or release approval
has been fabricated. Unresolved live decisions remain blockers for a live candidate.

## Verification and implementation adjustments

The selected provisional contract is `0.1.0-provisional.1`; backend acknowledgments remain empty. Node/npm peer and engine metadata came from npm on 2026-12-05. A clean `npm ci`, local type/lint/format/contract/unit/browser/build checks, and the npm audit are recorded in feature validation.

Kit 3 uses `vite.config.ts` instead of the planned legacy `svelte.config.js`. The production-style local host is `scripts/serve-static.ts` instead of a second `tests/helpers/static-host.ts`. Shared field/button primitives are used by sign-in and asynchronous state components. The required state boundaries and public API paths remain unchanged.

CI action release references were checked against the primary [checkout](https://github.com/actions/checkout/releases), [setup-node](https://github.com/actions/setup-node/releases), and [upload-artifact](https://github.com/actions/upload-artifact/releases) release pages. Workflow configuration is not evidence of a remote CI run.

Exact resolved engine and peer ranges are retained in the [toolchain metadata](../specs/001-initialize-frontend/validation/toolchain.json). The [clean-copy record](../specs/001-initialize-frontend/validation/clean-setup.json) and [final local checks](../specs/001-initialize-frontend/validation/validation-results.json) supply execution evidence; no cross-platform or remote CI result is implied.
