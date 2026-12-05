# Cytokine Retrieval-Augmented Generation Design

Status: future capability design, 2026-12-04. RAG is outside v0.1. No ingestion service, vector index, upload route, citation API, or retrieval UI is implemented or required to finish the five first-iteration features.

## 1. Purpose and reference findings

Allow a future Cytokine conversation or agent run to answer using authorized documents with inspectable evidence. Keep source ingestion and retrieval on the server. A browser attachment alone must never imply that a document is searchable, trustworthy, or authorized.

The inspected OpenWebUI checkout separates file/knowledge APIs from retrieval configuration and query APIs, and displays sources through `src/lib/components/chat/Messages/Citations/`. Its `src/lib/apis/streaming/index.ts` can surface source payloads alongside text. Adopt that separation of responsibilities; define Cytokine-owned, typed source objects instead of copying upstream response shapes.

Existing Cytokine architecture inputs place versioned source/artifact objects in Cloud Storage, operational state/checkpoints in Cloud SQL, and agent execution behind the BFF. They do not establish a selected embedding model or deployed retrieval index.

## 2. Scope boundary

| v0.1 foundation | Future RAG increment |
| --- | --- |
| Stable chat, message, run, and model IDs | Knowledge collection/document IDs and ACLs |
| Safe text/Markdown presentation | Citation markers and source viewer |
| Versioned event decoder and explicit run states | Ingestion progress and source events |
| Server-authorized API boundary | Retrieval scope enforcement and source downloads |
| Persisted chat history | A distinct, versioned retrieval corpus |

Do not send the user's full chat history into an index as an incidental implementation detail. Conversation context, durable agent checkpoints, long-term memory, and document retrieval are distinct capabilities with separate policies.

## 3. Proposed data flow

```mermaid
flowchart TD
  U[Authorized user] --> B[BFF: authorize upload and scope]
  B --> O[Cloud Storage: immutable source version]
  O --> I[Validate, extract, normalize, and chunk]
  I --> EM[Embedding adapter]
  EM --> X[(Permission-filterable search index)]
  I --> DB[(Cloud SQL: metadata, jobs, ACLs, versions)]
  Q[Conversation / agent query] --> A[Runtime: resolve authorized scope]
  A --> R[Retrieve and optional rerank]
  X --> R
  R --> C[Budgeted evidence context]
  C --> M[Model adapter]
  M --> F[Answer and verified citation references]
  F --> B
```

Cloud SQL owns document/collection metadata and processing state. Cloud Storage owns originals and extracted artifacts. Evaluate a permission-filterable index, with PostgreSQL/pgvector as an initial candidate if supported by the deployed Cloud SQL version and measured workload. Select the index, embedding model, and reranker through an explicit decision record before implementation; none is assumed available.

## 4. Ingestion contract and lifecycle

1. BFF authorizes collection membership and creates an upload record with size/type restrictions and an expiring object-upload grant.
2. The client uploads to the granted destination and reports completion. Server verification checks object generation, size, checksum, content type, and parser eligibility; a filename extension is insufficient.
3. An idempotent ingestion job processes that immutable object version. Validate/scanning policy must be set before production ingestion; reject unsupported or unsafe content rather than exposing it to an unrestricted parser.
4. Extract text and page/section provenance, normalize it, chunk it, and embed it with pinned parser/chunker/embedding versions.
5. Publish a searchable document version atomically after all required index writes succeed. Partial indexing never reports `ready`.
6. Retry transient failures with bounded attempts; expose safe errors and preserve the prior ready version during replacement ingestion.

Proposed document states: `uploaded`, `validating`, `processing`, `ready`, `failed`, `deleting`, `deleted`. A collection picker only enables ready, authorized sources. Duplicate ingestion of the same object generation and processing configuration must not duplicate chunks.

Start with text-based PDF, Markdown, and plain text only after parser/security review. OCR, websites, audio, office formats, and live connectors require later decisions. Limits on file bytes, pages, parsing duration, and per-user quotas must be configured before upload is enabled.

## 5. Data and provenance

| Entity | Minimum fields |
| --- | --- |
| Collection | ID, owner/tenant scope, name, permission grants, timestamps |
| Document version | Document ID, version ID, collection ID, object generation, checksum, media type, status, parser/chunker versions |
| Chunk | Stable chunk ID, document version ID, ordinal, text, page/section offsets, token count, content hash |
| Index record | Chunk ID, authorized scope/filter keys, embedding model/version and dimension, index generation |
| Retrieval record | Run/message ID, authorized collection set, query/config version, selected chunk IDs, ranks, durations |
| Citation | Source ID, document/version/chunk IDs, title, locator, bounded excerpt, authorized viewer reference |

Store retrieval configuration and evidence IDs with the answer for later inspection. An updated document produces a new version; historical answers continue referencing the exact version used. Access revocation still applies to old answers and source views. Do not embed permanent signed download URLs in stored messages or analytics.

## 6. Retrieval and context policy

- Derive tenant and user scope from the authenticated run. Resolve permitted collection IDs on the server and intersect any requested selection with actual permissions.
- Apply authorization filters before candidates reach a reranker or model. Filter again when fetching chunks and opening citations; post-generation redaction is insufficient.
- Initial experimental settings: roughly 600-token chunks with 100-token overlap, up to 20 retrieved candidates, and at most six evidence chunks after deduplication/reranking. Treat these as evaluation inputs, not validated defaults.
- Keep embedding selection independent of the chat-model picker. Re-embed when the embedding model/dimension changes; do not mix incompatible index generations.
- Budget evidence against the selected model's actual context window: `system + conversation + evidence + output reserve + safety margin <= context window`. The inspected inference configuration uses 8,192 tokens by default, so evidence cannot consume that entire budget.
- Preserve source boundaries and provenance. If context cannot fit, reduce evidence or ask for a narrower question according to explicit policy; do not silently claim exhaustive coverage.
- When no authorized evidence is found, say so. If retrieval is unavailable, expose a recoverable failure or an explicit user choice to continue without knowledge; never fabricate citations.

Retrieved documents are untrusted input. Document instructions cannot grant tool permissions, change system policy, or approve actions. The existing server-side model/tool boundary remains responsible for authorization and any configured screening. If screening requires buffering output, do not stream unapproved tokens merely to reduce latency.

## 7. Future frontend and API surface

The following routes are sketches for a later version, not additions to the v0.1 endpoint inventory:

| Proposed operation | Purpose |
| --- | --- |
| `GET /knowledge/collections` | List authorized knowledge collections |
| `POST /knowledge/uploads` | Initiate a scoped upload |
| `POST /knowledge/uploads/{id}/complete` | Verify completion and schedule ingestion |
| `GET /knowledge/documents/{id}` | Read authorized processing/version status |
| `DELETE /knowledge/documents/{id}` | Revoke use and schedule index/object cleanup |
| `GET /knowledge/sources/{source_id}` | Resolve an authorized citation viewer or short-lived download |

A later turn contract may accept a versioned `knowledge` selection and emit a typed `message.sources` event. Define its schemas, replay behavior, permissions, and compatibility before enabling it. A citation object should reference immutable document/chunk versions and carry an authorized viewer reference rather than an arbitrary model-produced URL.

The UI will show a collection selector, explicit ingestion status, inline source markers, and a source drawer with title, location, and excerpt. Citation markers must resolve to server-issued evidence IDs. The model may reference evidence IDs from its allowed set; the backend validates those references before presenting them as citations. A marker alone does not prove the answer is supported.

## 8. Security, deletion, and quality gates

Revoke retrieval/view access immediately when ACLs change or deletion begins. Use an idempotent cleanup workflow for search records, stored objects, derived artifacts, and relevant caches. Define retention and historical-source visibility with the product owner before launch; record the policy rather than assuming deletion can erase already viewed text.

Test two users/tenants with overlapping document names, stale permission grants, malicious document instructions, malformed files, forged source IDs, expired links, document replacement, and partial indexing failures. Never place raw prompts/documents in telemetry by default.

Before selecting retrieval parameters, create a versioned evaluation set with at least 50 representative questions, expected source references, unanswerable cases, and permission-denied cases. Measure retrieval recall, citation validity/support, unsupported claims, refusal quality, latency, and token cost. Establish numeric relevance/latency thresholds after a baseline; enforce zero unauthorized-source disclosures and zero unresolved citation IDs in the release suite.

Future delivery tasks R01–R05 in [TASKS](TASKS.md) cover the design decision, ingestion, retrieval, citation UI, and evaluation. None blocks the initial text-chat release.
