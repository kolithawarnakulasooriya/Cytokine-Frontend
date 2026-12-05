# Event Transport and Recovery Design

Status: proposed Phase 1 design, 2026-12-05; no stream implementation exists. Uses the endpoint and outcomes in [APIS](../../../docs/APIS.md), with no new routes or event types.

## Envelope and variants

Each known event has `run_id`, positive integer `seq`, discriminating `type`, and fields below. SSE `id` is the textual decimal encoding of `seq`; SSE `event` matches `type`. Sequences are contiguous per run. Snapshot watermarks start at zero and never use a separately fetched run's newer cursor to skip message effects.

| Type | Required additional fields | Effect after identity/sequence validation |
| --- | --- | --- |
| `run.started` | None | Mark run running and its pending assistant as streaming |
| `message.delta` | `message_id`, string `delta` | Append once to the matching assistant response |
| `message.completed` | `message_id`, full string `content` | Replace accumulated text with committed content; keep the turn locked until the run is terminal |
| `run.completed` | `message_id`, `chat_version` | Reconcile terminal completed run and current chat/message snapshots |
| `run.failed` | `message_id`, safe `error: {code, message}` | Preserve stored partial text, reconcile failed status, expose a safe reason |
| `run.cancelled` | `message_id`, `chat_version` | Preserve stored text and reconcile cancelled status |

Commit the event, materialized message/run effects, and assistant watermark before publication. Terminal state and its corresponding message status are durable before terminal publication. Emit exactly one terminal run outcome. All active-run events remain retained; after termination retain **all** run events for at least 24 hours.

## Subscription and cursor decisions

| Situation | Cursor/state source | Required decision |
| --- | --- | --- |
| New accepted placeholder | Returned message watermark, initially zero | Subscribe after that watermark, including events emitted before the subscription |
| Hydrated partial/final message | The same assistant snapshot's `last_event_seq` | Replace local content/status and resume after its own watermark; never replay from zero onto partial content |
| Temporary disconnect | Last locally applied contiguous sequence | Resubscribe after it; ignore duplicates and retain the exact existing run |
| Both `after` and `Last-Event-ID` supplied | Both provided values | Require equality; conflicting, negative, noninteger, or future cursors return 400 |
| Sequence gap | Last contiguous local sequence | Stop applying later effects and recover from that sequence or an authoritative message snapshot |
| Retention expired | 410 response | Recover current run/message snapshots; poll an active run rather than regenerate |
| EOF without terminal observation | Latest authoritative run/message snapshots | Treat as interruption until stored terminal status establishes the outcome |
| Already terminal stream | Remaining retained events or terminal snapshot | Replay remaining events then close; no new generation or invented completion |
| Session expiry/revocation | Current server authorization | Disconnect; protected reconnect rejects access and the client clears user scope |

Fetch-based observation uses 1/2/4/8/16-second retry delays with jitter, then manual retry after five failures. While nonterminal and streaming is unavailable, poll status/messages every two seconds. Heartbeats and subscription authorization checks occur at least every 15 seconds; neither renews idle expiry.

Route changes release the reader/timers without server cancellation. Stop sends the explicit cancel mutation and leaves a stopping state until an authoritative terminal result. Completion can win a cancellation race. Reauthentication never resubmits the original message.

## Framing and defensive limits

Decode UTF-8 incrementally across arbitrary byte chunks; split on SSE frames, not HTTP chunks. Support LF/CRLF, multiline `data`, comments, and blank-line termination. Validate a known event before applying it. Validate the common identity/sequence envelope of unknown optional future types before advancing the cursor; they cannot be used for a required new behavior without a compatibility change.

The 1 MiB defensive limit counts UTF-8 bytes of a single buffered unfinished frame, including its field text and framing bytes. It is not a character-count limit on assistant output or a limit on an entire network chunk containing many complete frames. Oversized/malformed frames trigger protocol error and snapshot recovery, not silent text loss. Avoid logging raw payloads.

Byte-framing tests, sequence/state tests, mock HTTP scenarios, and actual edge/session tests prove different layers. Payload schema validity alone cannot prove any of those transport or persistence guarantees.
