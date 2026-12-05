# Cytokine Frontend Product Requirements

Status: five-capability local demo implemented, 2026-12-05; live v0.1 acceptance is pending. This PRD defines the required behavior; [TASKS](TASKS.md) and the [evidence matrix](../specs/001-initialize-frontend/validation/acceptance.md) distinguish observed demo results from live obligations.

## 1. Product objective

Give Cytokine users a familiar, reliable interface for authenticated conversations with approved models. Use the OpenWebUI interaction pattern: persistent chat navigation, a readable transcript, a bottom composer, and a visible model selector. Present Cytokine's own identity and components.

The initial user is an authenticated Cytokine application user who wants to start a conversation, choose a model, and return to previous work. Do not assume a clinical workflow or specialized compliance requirement from the Cytokine name. Domain-specific personas and workflows require separate product input.

## 2. First iteration: required capabilities

| ID    | Capability                                     | User outcome                                                                         | Delivery task |
| ----- | ---------------------------------------------- | ------------------------------------------------------------------------------------ | ------------- |
| FR-01 | Working frontend template                      | Start a runnable, responsive application with consistent navigation and UI states    | T01           |
| FR-02 | Username/password authentication using cookies | Sign in, refresh the page without losing a valid session, and sign out               | T02           |
| FR-03 | Chat list interface                            | Find and reopen saved conversations owned by the current user                        | T03           |
| FR-04 | Chat interface                                 | Submit text, watch the answer stream, stop generation, and recover from interruption | T04           |
| FR-05 | Model selection                                | Choose an authorized available model and see which model answered each turn          | T05           |

Support error handling, accessibility, and integration tests within these capabilities. An attractive static screen without functional state transitions does not satisfy the iteration.

## 3. Information architecture and visual direction

Routes: `/auth` for sign-in, `/` for a new unsaved conversation, and `/c/{chat_id}` for a saved conversation. A shared protected shell contains the sidebar, user menu, model selector, transcript, and composer.

```text
Desktop
+----------------------+--------------------------------------------+
| Cytokine             | Selected model                       Menu  |
| New chat             +--------------------------------------------+
| Search chat titles   |                                            |
|                      | User message                               |
| Saved conversations  | Assistant answer and model label           |
| ...                  |                                            |
|                      +--------------------------------------------+
| User / Sign out      | Message input                    Send/Stop |
+----------------------+--------------------------------------------+
```

Use restrained light/dark surfaces, clear typography, subtle separators, and consistent focus states. Keep the transcript centered with a readable maximum width; allow code blocks to scroll horizontally. On narrow screens, replace the sidebar with a dismissible drawer and keep the composer usable above the mobile keyboard. Do not show disabled placeholders for future uploads, tools, knowledge, or settings features.

## 4. Functional requirements and acceptance criteria

### FR-01: Working template

- A clean checkout can install dependencies and start the mock-backed application with the documented commands.
- The template includes routing, responsive shell, design tokens, light/dark theme, typed API boundaries, loading/empty/error views, and a controlled development HTTP BFF.
- A direct visit or refresh at `/c/{id}` works through production-style SPA routing.
- Demo mode is visibly identified. Production builds cannot silently fall back to mocks.

### FR-02: Authentication

- Present labeled username and password fields with password-manager autocomplete and a password visibility toggle. Enter submits; duplicate submissions are prevented.
- Valid credentials establish an HttpOnly server session; no auth token is readable through JavaScript or browser storage.
- Invalid credentials produce a generic inline error. Rate limits and network failure have distinct safe feedback.
- Reload restores a valid session before private content loads. Expired sessions clear private state and return to sign-in.
- Sign-out revokes the server session and clears frontend user data; show a retry if server confirmation fails.
- Users are provisioned outside this UI. Signup, password recovery, SSO, and MFA are deferred.

### FR-03: Chat list

- Show the current user's chats sorted by recent activity, with titles, active selection, and loading/empty/error states.
- New chat opens an unsaved blank view; save it when the first message is submitted.
- Reopening a saved chat restores messages and its saved model. Refreshing that URL restores the same conversation.
- Support paginated loading and title-only search. A stale search response cannot overwrite a newer result.
- A new accepted conversation appears in the sidebar. Cross-user chat URLs return an unavailable view without leaking metadata.
- Rename, deletion, folders, pins, sharing, and full-text message search are follow-up features.

### FR-04: Chat interface

- Display user and assistant messages in order; keep the composer draft on validation or network failure.
- Enter sends and Shift+Enter inserts a newline. Do not send while an input-method composition is active.
- Sending whitespace-only text or without a valid model is disabled. The backend also validates input and context limits.
- A submitted turn shows an immediate pending state; accepted turns stream into the correct assistant message. Render safe Markdown and inert fenced code with a copy action.
- Stop requests server cancellation and shows a stopping state until acknowledged. Partial output is labeled if cancelled or failed.
- Keep automatic scrolling only while the reader is near the bottom. Offer a jump-to-latest control after the reader scrolls upward.
- Switching conversations does not attach old events to the new transcript. Returning to an active conversation resumes observation without another generation.
- Lost acknowledgments, reconnects, page refresh, and retry of the same request cannot create duplicate accepted turns.
- Recover interrupted streams using stored run/message state. Show an explicit failure or disconnected state instead of pretending the answer completed.

### FR-05: Models

- Retrieve permitted models from the BFF; never hard-code production model IDs.
- Provide a keyboard-accessible searchable selector showing model names and availability. Sending uses the exact catalog ID.
- Select a valid server default for a new conversation when provided. Otherwise require a choice.
- Persist the model on each chat; retain the answering model on assistant messages. Changing the model affects subsequent turns only.
- Disable selection while that chat has an active run. An unavailable saved model requires explicit replacement.
- An empty/error catalog explains why sending is unavailable and offers retry. Multi-model comparison is deferred.

## 5. Nonfunctional requirements

| Area            | v0.1 acceptance target                                                                                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Accessibility   | Keyboard-complete primary journeys, visible focus, labeled controls, managed drawer/dialog focus, readable contrast, and reduced-motion support; automated checks plus manual review |
| Responsive UI   | Verify 360px, 768px, and 1440px viewport widths; no page-wide overflow except contained code blocks                                                                                  |
| Browsers        | Playwright Chromium in CI; smoke-test supported current Chrome, Firefox, and Safari versions and record versions in release evidence                                                 |
| Responsiveness  | Pending UI appears within 100 ms of submit in local browser measurement; render a mock delta within 100 ms of receipt under the agreed test fixture                                  |
| Startup         | Target usable mock-backed shell within two seconds on a recorded desktop test profile; publish measurement conditions                                                                |
| Backend latency | Measure queue time and time to first token separately; set a production SLO after testing the actual inference deployment                                                            |
| Reliability     | Server persistence survives refresh/restart; enforce one active run per chat and idempotent submission                                                                               |
| Security        | Cookie/CSRF controls, per-resource authorization, safe Markdown, no browser/provider secrets, and no-store private responses                                                         |
| Privacy         | Do not send prompts, transcripts, passwords, session IDs, or document text to analytics by default                                                                                   |

These are proposed acceptance targets, not measured results or a claim of certified accessibility compliance.

## 6. Out of scope for v0.1

RAG and knowledge ingestion, attachments, agent configuration, execution graphs, tool invocation/approval UI, multi-model comparison, voice/video, image generation, plugins, admin dashboards, billing, public sharing, and offline conversations. [RAG_DESIGN](RAG_DESIGN.md) defines the future retrieval boundary without making it a first-release dependency.

## 7. Dependencies and release decision

The BFF must provide the cookie auth, model catalog, persisted chats, durable turns, and event contracts in [APIS](APIS.md). The current inspected inference service is insufficient on its own. Confirm account provisioning, tenant scope, BFF ownership, model aliases, and same-origin hosting during T00.

A mock-backed demonstration proves frontend functionality only. A live v0.1 release requires the five features to pass against the actual BFF and inference path, including restart recovery and HTTPS cookie/stream behavior. All first-iteration tasks remain pending until evidence is recorded in [RELEASE](RELEASE.md).
