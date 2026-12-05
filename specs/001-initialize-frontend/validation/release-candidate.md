# Candidate record — local demo only

Frontend source version: `0.1.0-dev.0`. Contract: `0.1.0-provisional.1` (no backend acknowledgments). The reviewable static artifact identity and lockfile digest are in [build-artifact.json](build-artifact.json). The implementation is an uncommitted working tree; no release tag, published artifact, or deployment was created.

The local demo supports the requested template, cookie sign-in, conversation history, chat/Stop/recovery, and model selection. Use [README](../../../README.md) for setup and [local results](validation-results.json) for observed checks. The production artifact requires an actual same-origin BFF and contains no mock backend.

Known limitations: mock data resets on process restart; output is deterministic; unsent drafts are memory-only; real account/model/tenancy policy, durable dispatch, inference, and HTTPS streaming are unverified. No previous compatible frontend/BFF artifact exists for a proven rollback. A future rollback must select a recorded compatible artifact and recheck authentication, saved reads, and streaming.

This record prepares demo review; **live v0.1 candidate acceptance remains blocked** by [live.md](live.md). T093 is not marked complete.
