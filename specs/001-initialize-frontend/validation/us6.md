# US6 — Streamed turns and recovery

HTTP tests prove one accepted user message, assistant placeholder, and run per scoped action key; unchanged/concurrent retries replay, changed bodies conflict, stale versions/forbidden models/foreign runs are denied, and cancellation is explicit. They also cover lost acknowledgment, replay cursor rejection, snapshot watermarks, terminal snapshots, and expired replay.

Parser/reducer tests cover UTF-8 splits, CRLF/LF, multiline data, comments, all six known variants, optional envelopes, duplicates, gaps, malformed/oversized/incomplete frames, and the 1-MiB unfinished-frame byte bound. Observation tests cover frame batching, content-complete versus run-complete, stopping intent, five bounded reconnections, polling, manual recovery, and teardown.

Browser journeys cover send/Stop, navigation and return without another submission, lost-ack retry, safe content, reload, and older-message reading position. [Measurements](performance.md) exclude inference latency. Production restart durability, real inference, and HTTPS streaming remain [blocked](live.md).
