# Static build and routing evidence

`npm run build` produces `build/200.html` and hashed client assets. The [artifact manifest](build-artifact.json) records per-file SHA256 values, aggregate identity, lockfile digest, frontend version, Node/npm, and contract revision. The implementation working tree is uncommitted; no source commit or release tag was invented.

`npm run test:host` exercises `/`, `/auth`, and `/c/saved-chat`, JSON 503 for an unconfigured `/api/v1`, missing-asset 404, private-response no-store, shell revalidation, and security headers. Source/bundle inspection rejects mock-server identifiers, fixture transcripts, credential settings, and private BFF configuration. Kit emits a CSP meta policy; no service worker is registered.

This is a local HTTP host check. Actual HTTPS routing, edge buffering, deployment headers, and compatible rollback require live evidence. CI is configured but has not run remotely. See [local results](validation-results.json).
