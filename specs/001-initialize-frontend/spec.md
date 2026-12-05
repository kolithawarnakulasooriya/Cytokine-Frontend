# Feature Specification: Initialize Cytokine Frontend and Executable Contracts

**Feature Branch**: Not created; this directory has no Git repository or branch-creation hook.

**Created**: 2026-12-04

**Status**: Draft

**Input**: User description: "docs/TASKS.md First-iteration outcome and order, and B00 — Establish executable contracts. This will make the initialize project"

## User Scenarios & Testing *(mandatory)*

This feature covers the complete first-iteration outcome and its shared contract foundation.
Priorities establish delivery order; every story is required for the target v0.1 release.
Independent tests may use controlled service responses while dependencies are delivered.
Only actual service integration can establish live release acceptance.

### User Story 1 - Agree on a Checkable Service Contract (Priority: P1)

As frontend and backend contributors, we need one versioned, machine-checkable description
of supported interactions and example outcomes so both teams can deliver compatible work
without inventing different sign-in, model, conversation, or recovery behavior.

**Why this priority**: All five first-iteration capabilities depend on a shared agreement.
A disagreement found before implementation avoids incompatible user journeys later.

**Independent Test**: Review the agreed interaction catalog, validate representative valid
and invalid examples, and identify the baseline version each team uses. This provides value
before a working application exists.

**Acceptance Scenarios**:

1. **Given** the proposed browser-service agreement, **When** the baseline is established,
   **Then** every in-scope interaction, request, response, error, and event has a checkable
   definition, with valid examples accepted and deliberately invalid examples rejected.
2. **Given** session restoration, ownership, model permission, pagination, conversation
   versions, repeat-submission protection, and interrupted-answer scenarios, **When** both
   teams review the examples, **Then** each outcome is defined consistently and both teams
   record the same contract version.
3. **Given** backend ownership or live environment decisions remain unresolved, **When** a
   provisional demonstration baseline is adopted, **Then** its provisional status and missing
   decisions are recorded and live acceptance remains blocked.
4. **Given** a proposed change to required information or interaction behavior, **When** the
   baseline changes, **Then** its compatibility impact is recorded and examples and consumers
   are checked together before the revised baseline is accepted.

---

### User Story 2 - Start a Repeatable Working Frontend (Priority: P1)

As a contributor or reviewer, I need to start the application from documented instructions
and inspect a responsive, clearly labeled demonstration so I can review working behavior
without access to private inference infrastructure.

**Why this priority**: A repeatable application foundation makes subsequent user journeys
reviewable and keeps environment failures distinguishable from product behavior.

**Independent Test**: From a clean project copy, follow the documented setup, open the
controlled demonstration, inspect narrow and wide layouts, and open a saved-conversation
address directly. Feature behavior may use controlled examples at this stage.

**Acceptance Scenarios**:

1. **Given** a clean copy and documented prerequisites, **When** setup and demonstration
   startup are followed, **Then** a usable shell appears with navigation, theme controls,
   loading/empty/error presentations, and a visible demonstration indicator.
2. **Given** a saved-conversation address and a valid session, **When** the address is opened
   directly or refreshed, **Then** the application resolves that conversation without an
   unrelated page or routing failure.
3. **Given** real-service mode lacks required configuration, **When** startup is attempted,
   **Then** it reports the missing configuration and does not switch silently to a demo.
4. **Given** a production deliverable, **When** its contents and behavior are reviewed,
   **Then** demonstration credentials, private configuration, and test-only behavior are absent.

---

### User Story 3 - Sign In and Keep Private Work Private (Priority: P1)

As a provisioned Cytokine user, I need to sign in with my username and password, keep a
valid session across refresh, and sign out so only my authorized work is visible.

**Why this priority**: Saved conversations and permitted models require a trusted identity
before private content is shown.

**Independent Test**: With two provisioned test users and controlled session expiry, exercise
sign-in, invalid credentials, refresh, expiry, sign-out, and a switch between accounts.

**Acceptance Scenarios**:

1. **Given** a provisioned user, **When** valid credentials are submitted once, **Then** the
   private shell opens, repeated activation does not duplicate submission, and refresh
   restores the valid session before private content is displayed.
2. **Given** invalid credentials, throttling, or a connection failure, **When** sign-in fails,
   **Then** feedback distinguishes those failure categories without revealing whether an
   account exists.
3. **Given** a session expires during viewing or generation, **When** private access fails,
   **Then** user-scoped content and observations are cleared, sign-in is shown, and signing
   in again does not submit another message automatically.
4. **Given** an authenticated user, **When** sign-out is confirmed, **Then** the session is
   revoked and private state is cleared; **When** the service cannot confirm sign-out,
   **Then** the user sees an unconfirmed result and can retry.
5. **Given** another user's resource address or a forged mutation, **When** access is
   attempted, **Then** the service rejects it without exposing the resource's metadata.

---

### User Story 4 - Find and Reopen Conversations (Priority: P2)

As a signed-in user, I need to find my recent conversations, search their titles, and reopen
one at its saved address so I can continue previous work.

**Why this priority**: Reliable navigation makes saved work useful and establishes the
conversation context needed for model selection and message submission.

**Independent Test**: Use an account with more than 30 conversations and known recent order;
page, search rapidly, reopen an address, and inspect empty and unavailable results.

**Acceptance Scenarios**:

1. **Given** more conversations than fit in one page, **When** I load additional results,
   **Then** my conversations appear in recent-activity order without duplicate entries.
2. **Given** two rapidly changed title searches, **When** responses arrive out of order,
   **Then** only the latest search determines the visible results.
3. **Given** a saved conversation, **When** I reopen or refresh it, **Then** its messages and
   saved model are restored; an unavailable or foreign address exposes no private metadata.
4. **Given** New chat, **When** I open it, **Then** it remains unsaved until the first message
   is submitted and appears in history after the conversation is accepted.
5. **Given** conversation history on a narrow screen, **When** I select a conversation,
   **Then** navigation closes and leaves the transcript and composer usable.

---

### User Story 5 - Choose an Authorized Model (Priority: P2)

As a signed-in user, I need to see available permitted models and choose which will answer
my next turn so the selected and answering models are predictable.

**Why this priority**: Message submission requires a valid model, and a user's choice must
survive reopening a conversation.

**Independent Test**: With two permitted models, an unavailable saved model, and an empty
catalog, exercise selection, refresh, keyboard search, and an attempted unauthorized choice.
A live environment with only one permitted model remains supported.

**Acceptance Scenarios**:

1. **Given** a new conversation and a valid service default, **When** the catalog loads,
   **Then** that model is selected; without a valid default, an explicit choice is required.
2. **Given** a permitted available model, **When** I choose it and send a turn, **Then** the
   exact selected model is used and retained on the response; reopening restores the saved
   selection and changing it affects subsequent turns only.
3. **Given** an unavailable saved model or empty/failed catalog, **When** I try to send,
   **Then** sending is blocked with an explanation and a replacement or retry action;
   another model is not silently substituted.
4. **Given** an active turn in a conversation, **When** I view its selector, **Then** model
   changes remain unavailable until that turn reaches a terminal outcome.

---

### User Story 6 - Send, Stop, and Recover a Conversation Turn (Priority: P2)

As a signed-in user, I need to send text, read an answer as it arrives, stop generation,
and recover after interruptions so my accepted work is preserved without duplicate turns.

**Why this priority**: This is the core user outcome, built on identity, saved conversation
context, and a valid selected model.

**Independent Test**: With a known conversation and model, submit one message and exercise
normal completion, Stop, lost acknowledgments, interrupted delivery, refresh, navigation,
and service restart while checking the stored result.

**Acceptance Scenarios**:

1. **Given** a valid model and nonblank draft, **When** I submit, **Then** pending feedback
   appears immediately, the accepted user message appears once, and one assistant answer
   grows incrementally with its model label.
2. **Given** a draft, **When** I press Enter, Shift+Enter, or confirm text composition,
   **Then** Enter sends, Shift+Enter inserts a newline, and composition confirmation does
   not send prematurely. Invalid or duplicate submissions are prevented.
3. **Given** a lost acknowledgment, refresh, or interrupted answer, **When** the same action
   is retried or observation resumes, **Then** the accepted turn is recovered without a new
   generation, duplicated text, or a false completion indicator.
4. **Given** ongoing generation, **When** I navigate elsewhere and return, **Then** observation
   resumes for the correct conversation without cancelling or starting another turn.
5. **Given** ongoing generation, **When** I choose Stop, **Then** a stopping state remains
   until the service confirms the final result; partial text is retained and labeled
   cancelled or failed when appropriate, and a completion that already won remains complete.
6. **Given** an input or network failure, **When** submission cannot be accepted or confirmed,
   **Then** the draft and known submission state remain recoverable for an intentional retry.
7. **Given** a long conversation or answer containing formatted text and code, **When** I read
   older content, **Then** my scroll position is preserved, a jump-to-latest action is
   available, and content cannot execute or load remote embedded material.

### Edge Cases

- A stream ends without a final outcome: show interruption and reconcile the stored result.
- Events are repeated, missing, malformed, or no longer retained: recover from the last
  consistent observation or stored message state without duplicated or silently missing text.
- A service or worker restarts after accepting a turn: accepted work survives and reaches an
  accurate stored outcome; it cannot disappear or commit twice.
- Two tabs submit against the same conversation or change its model concurrently: only one
  active turn is accepted, conflicts preserve user input, and stale changes require review.
- An unchanged accepted submission is retried after conversation state has advanced: return
  its original result. A reused submission identity with different content is rejected.
- Session expiry occurs during answer delivery: private access ends, cached private state is
  cleared, and later sign-in recovers stored work without regenerating it.
- A model becomes unauthorized or unavailable between selection and submission: the service
  rejects the choice and the user must intentionally resolve it.
- A blank draft, excessive input, or exhausted context is submitted: reject safely with
  actionable feedback and preserve the draft; history is not silently discarded.
- Search, pagination, or account changes finish in a different order: stale results cannot
  replace newer results or expose another user's data.
- Stop races with completion, generation times out, or inference fails after partial text:
  exactly one authoritative outcome remains visible with the preserved text.
- A required contract example or baseline version is missing or invalid: agreement validation
  fails visibly and cannot be recorded as passing.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Contributors MUST have one versioned, machine-checkable contract baseline for
  every in-scope browser-service interaction described in the agreed source contracts.
- **FR-002**: The baseline MUST define session establishment/renewal, expiry, request-forgery
  protection, model permissions/defaults, conversation ownership/pagination, concurrency,
  repeat-submission protection, answer events, cancellation, and recovery outcomes.
- **FR-003**: Each interaction and declared error/event variant MUST have representative
  valid examples and invalid examples that verify required information and rejection rules.
  Checks MUST fail for malformed examples, missing required examples, or incompatible changes.
- **FR-004**: Frontend and backend contributors MUST record the same agreed baseline version
  and a reproducible procedure for checking example compatibility. Changes MUST update the
  agreement, examples, and affected consumers together. Consumer-facing definitions MUST
  remain traceable to that baseline rather than diverging copies.
- **FR-005**: A provisional baseline MUST identify unresolved owners/environment decisions,
  and live acceptance MUST remain blocked until those dependencies are verified.
- **FR-006**: Contributors MUST be able to install, start, check, and prepare a deliverable
  from a clean copy using documented prerequisites and commands with reproducible versions.
- **FR-007**: The working shell MUST provide responsive navigation, light/dark presentation,
  and shared loading, empty, and error states, including direct saved-conversation access.
- **FR-008**: Demonstration mode MUST be visibly identified; real-service mode MUST fail
  clearly on missing configuration, and production output MUST exclude test-only content.
- **FR-009**: Provisioned users MUST sign in with username/password, receive safe distinct
  feedback for invalid credentials, throttling, and connection failures, and be protected
  against repeated submission. Account creation is excluded.
- **FR-010**: Valid sessions MUST survive refresh before private content loads. Expiry and
  confirmed logout MUST revoke access and clear user state; failed logout MUST allow retry
  without claiming revocation succeeded.
- **FR-011**: Authentication MUST use a server-managed session inaccessible to browser scripts,
  protect mutations against request forgery, and enforce session expiry and resource/model
  permissions in the service. Foreign resources MUST disclose no identifying metadata.
- **FR-012**: Credentials and conversation content MUST NOT persist in browser storage or
  routine analytics/logs. Private responses MUST prevent caching, and provider secrets MUST
  remain outside the browser deliverable.
- **FR-013**: Users MUST see only their own conversations in recent-activity order, page
  through results, search titles, and recover from loading, empty, and error states.
- **FR-014**: New chat MUST remain unsaved until first submission; accepted conversations MUST
  enter history, and reopening a saved address MUST restore messages and saved model.
- **FR-015**: Obsolete searches, pages, subscriptions, and account data MUST NOT overwrite the
  current conversation or results. Loading older messages MUST preserve reading position.
- **FR-016**: Users MUST select from the authorized model catalog using keyboard-accessible
  search. Only a valid default may be preselected for a new conversation; otherwise a
  deliberate choice is required. Submission MUST use the exact authorized model identity.
- **FR-017**: Model choice MUST persist per conversation, label each assistant response, and
  affect only later turns. Active turns MUST prevent model changes; unavailable saved models
  MUST require explicit replacement. Empty or failed catalogs MUST block sending with retry.
- **FR-018**: The composer MUST reject blank/model-less/active-turn submissions, support
  Enter/Shift+Enter and text composition correctly, and retain drafts on rejected or
  uncertain submissions without permitting accidental duplicate turns.
- **FR-019**: Accepted turns MUST preserve one user message, one assistant response, its chosen
  model, and a recoverable run identity. Acceptance and dispatch MUST survive service restart.
- **FR-020**: Retrying an unchanged uncertain submission MUST return its original result;
  reusing its identity for different content MUST fail. Concurrent stale changes MUST be
  rejected without data loss, and only one active turn per conversation may be accepted.
- **FR-021**: Answers MUST appear incrementally in the correct conversation. Interrupted or
  repeated delivery MUST recover from consistent stored progress without duplicating text.
  Reconnect, refresh, and reauthentication MUST NOT automatically submit a new turn.
- **FR-022**: Navigation MUST detach viewing without cancelling generation. Stop MUST request
  cancellation and remain pending until an authoritative final outcome is known. Partial
  output MUST retain an accurate cancelled/failed label; connection closure is not completion.
- **FR-023**: User and model content MUST render safely, including inert code and constrained
  formatting. Readers MUST control scrolling and have a jump-to-latest action after
  scrolling away from the newest content.
- **FR-024**: Primary journeys MUST support keyboard operation, labeled controls, visible
  focus, managed overlay focus, readable contrast, reduced motion, and usable narrow layouts.
- **FR-025**: Acceptance records MUST separate demonstration results from actual service
  results, record relevant versions and unresolved limitations, and include cross-user,
  expiry, duplicate-turn, interruption, and restart evidence before live release.
- **FR-026**: Delivery MUST follow T00/B00 → T01 → T02 → T03 → T05 → T04 → T06 → T07 unless an
  explicit dependency-equivalent sequence is documented. All five capabilities remain
  required, and no task may be completed solely by this specification or successful mocks.

### Key Entities *(include if feature involves data)*

- **Contract Baseline**: The versioned agreement of supported interactions, required
  information, constraints, failure outcomes, examples, and compatibility expectations.
- **Contract Example**: A representative permitted or forbidden interaction/event associated
  with its expected validation result and baseline version.
- **User and Session**: A provisioned identity and time-bounded authenticated context that
  determine which private resources and models the user may access.
- **Model Catalog Entry**: A permitted model's stable identity, display name, availability,
  relevant capabilities, and optional designation as the default.
- **Conversation**: An owned saved discussion with title, recent activity, selected model,
  concurrency version, ordered messages, and an optional active run.
- **Message**: A user or assistant contribution with stable identity, order, text, state,
  and the assistant's answering model and last consistently stored progress.
- **Run and Event**: One accepted generation and its ordered progress/final outcome, tied to
  the correct conversation, assistant response, and model.
- **Submission Identity**: A stable identifier that distinguishes a new user action from a
  repeat attempt to confirm the same action.
- **Acceptance Record**: Observed checks, environment and baseline versions, screenshots,
  measurements, limitations, and the accurate demonstration/candidate/release label.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Both contributing teams reference the same baseline version; 100% of in-scope
  interaction and event variants have reviewed positive/negative examples, and every example
  produces its expected verdict through the documented checking procedure.
- **SC-002**: A clean-copy reviewer can start the documented demonstration and directly open
  a saved conversation. The usable shell appears within two seconds under a recorded desktop
  test profile; absent real-service configuration produces an explicit failure.
- **SC-003**: All required sign-in, refresh, expiry, sign-out, new/saved conversation, title
  search/pagination, model selection, send, Stop, and recovery journeys pass in the controlled
  demonstration and, separately, against actual services before live release.
- **SC-004**: Across lost-acknowledgment, unchanged-retry, refresh, reconnect, navigation, and
  restart scenarios, every accepted user action produces exactly one stored turn and one
  accurate final outcome, with zero duplicated or silently lost answer text.
- **SC-005**: With two test users, 100% of attempted foreign conversation/message/run/progress
  access and unauthorized model choices are rejected without revealing private metadata.
  Session expiry and confirmed sign-out leave zero previous-user content visible.
- **SC-006**: With more than 30 saved conversations and two available models, users can reach
  all owned conversations without duplicate rows, see only the latest rapid-search result,
  restore saved selections, and identify the model used by each answer.
- **SC-007**: Pending feedback appears within 100 ms of submission and received answer updates
  become visible within 100 ms under a documented test fixture. Service queue and generation
  latency are measured separately from these presentation targets.
- **SC-008**: Every primary journey can be completed using only a keyboard at 360px, 768px,
  and 1440px widths, with no page-wide overflow or inaccessible focus trap. Review records
  include screenshots, accessibility findings, and tested browser versions.
- **SC-009**: Release review has complete version, verification, and rollback evidence and
  zero unresolved session/authorization failures, data-loss defects, duplicated accepted
  turns, or falsely completed answers. Demonstration evidence is never labeled live release.

## Assumptions

- **Scope interpretation**: The request selects the complete first-iteration outcome in
  [TASKS](../../docs/TASKS.md) plus B00 as one feature, rather than only an empty project
  scaffold. This command creates specification artifacts; implementation follows planning.
- **Source baseline**: [PRD](../../docs/PRD.md), [Architecture](../../docs/Architecture.md),
  [APIS](../../docs/APIS.md), [CODEX_GUIDE](../../docs/CODEX_GUIDE.md), and
  [RELEASE](../../docs/RELEASE.md) supply the existing decisions. Detailed field definitions,
  limits, and timeouts remain in the agreed contracts; this specification introduces no
  competing values or service interfaces.
- **Initial state**: The repository contains documentation and Spec Kit artifacts. The
  application, executable contract files/checks, mock service, and planned development commands
  remain unimplemented. Constitution v1.0.0 is separate from target frontend release v0.1.0.
- **Dependencies**: T00 must establish backend ownership, account provisioning, tenant scope,
  hosting, and actual inference/model behavior. B00 supplies executable contract agreement;
  B01–B05 supply actual authentication, model policy, storage, execution, and recovery.
  None of those services is assumed to exist merely because its design is documented.
- **Parallel delivery**: A recorded provisional contract permits frontend demonstration work
  while backend work proceeds separately. Unresolved T00/B00 decisions and B01–B05 evidence
  block live release. Describing those dependencies does not authorize sibling-repository work.
- **Users and access**: Accounts are provisioned outside this UI. The initial scope is
  owner-only access; any tenant scope comes from the authenticated context without an
  invented tenant selector. An available service environment is required for live checks.
- **Performance**: The two-second and 100-ms criteria are proposed targets, not measured
  results. Evaluation records must identify hardware/browser, workload, and timing method.
- **Exclusions**: Signup, recovery, SSO/MFA, rename/delete/share/folders, uploads, RAG, tools,
  agent approvals, multi-model comparison, voice, billing, and offline conversations are
  deferred. No clinical workflow or specialized compliance claim is inferred from the name.
- **Constitution compliance review**: Principle I is covered by the independent frontend and
  separate-service dependency boundary; II by FR-009–FR-012; III by FR-001–FR-005 and
  FR-015–FR-022; IV by FR-007–FR-008 and FR-023–FR-024; V by FR-025–FR-026 and SC-001–SC-009.
  The constitution's stack, structure, tooling, and verification constraints remain binding
  for the implementation plan. No exception is requested by this specification.
