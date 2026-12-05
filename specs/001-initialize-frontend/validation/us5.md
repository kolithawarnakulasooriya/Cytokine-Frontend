# US5 — Model selection

Two mock models use exact IDs `demo-reasoning` and `demo-precise`. Catalog and selection tests cover nullable defaults/context windows, missing/duplicate/unavailable defaults, saved unavailable selections, forbidden IDs, optimistic versions, and active-run locks. Browser tests exercise keyboard search/selection, persistence across refresh, empty/single-model catalogs, explicit replacement, and failed-catalog retry.

Changing a model affects later turns; existing assistant model labels stay pinned. A 409 blocks another mutation until an explicit conversation refresh. No model is silently substituted for an unavailable saved selection.

[Local checks](validation-results.json) validate the demo path. Actual catalog policy, served aliases, and inference adapter compatibility remain [unverified](live.md).
