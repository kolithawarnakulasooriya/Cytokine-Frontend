# US2 — Working template

The static SvelteKit 3 app uses `vite.config.ts`, `ssr=false`, and `build/200.html`. This replaces the planned legacy `svelte.config.js`; the local host is `scripts/serve-static.ts` rather than a duplicate test-only helper. Tokens, shared controls, theme, drawer focus handling, routes, and explicit demo/real modes are implemented.

An isolated source copy passed fresh `npm ci`, type checking, build, and actual HTTP mock startup. Real mode failed without its required BFF configuration; see [clean setup](clean-setup.json). The initial shell browser test failed because the sign-in UI was absent, then passed after implementation.

[Checks](validation-results.json), [screenshots](accessibility.md), and [build inspection](build.md) record observed local results. No deployment or production BFF is implied.
