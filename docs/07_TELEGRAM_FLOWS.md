# Telegram Flows

## Purpose and Boundary

Telegram is the first interface for Personal Admin, optimized for conversation,
notifications, and lightweight approval decisions. It is not the complete
product. The web dashboard remains required for setup, detailed audit review,
memory controls, permission management, and higher-assurance actions.

No Telegram webhook or polling implementation exists in Phase 0.

## Identity Model

A Telegram request is authorized using:

```text
bot connection + Telegram user ID + internal linked identity + tenant status
```

Telegram usernames and display names are never authorization identifiers.
Future tenants may connect their own bot; therefore bot identity is part of the
lookup key.

## Enrollment Flow

1. Owner authenticates to the dashboard.
2. Dashboard creates a short-lived, single-use enrollment challenge.
3. Owner starts the configured Telegram bot and submits the challenge.
4. API verifies bot, Telegram user ID, challenge hash, expiry, and unused state.
5. API links the external identity to the owner.
6. Challenge is consumed atomically.
7. Owner receives confirmation in both interfaces.
8. Link creation is audited.

Unknown users receive a minimal denial response without tenant information.

## Basic Conversation Flow

1. Telegram update reaches the transport adapter.
2. Adapter verifies authenticity and rejects replay where applicable.
3. Update is normalized into an internal command/message envelope.
4. API resolves bot connection, tenant, user, and correlation ID.
5. Authorization and rate limits are applied.
6. Request is routed to deterministic command handling or AI orchestration.
7. Response is sent with safe error handling and audit/telemetry metadata.

Conversation processing must not block Telegram retries indefinitely. Deduplicate
updates using Telegram update identifiers scoped to the bot connection.

## Command Set

Proposed alpha commands:

| Command | Purpose |
| --- | --- |
| `/start` | Enrollment or linked-account status |
| `/help` | Supported capabilities and safety behavior |
| `/status` | System, integration, and emergency-stop summary |
| `/proposals` | List pending action proposals |
| `/approve` | Begin approval for an exact proposal |
| `/reject` | Reject an exact proposal |
| `/stop` | Activate tenant emergency stop |

Commands are transport conveniences. Domain operations remain API commands.

## Action Proposal Flow

1. Owner requests an action in natural language.
2. System resolves missing required fields through clarification.
3. AI may produce a proposal candidate.
4. Server validates and stores an immutable proposal.
5. Bot sends a concise review card containing:
   - exact effect and target;
   - important parameters;
   - risk level and reversibility;
   - required permission;
   - expiration;
   - proposal reference;
   - approve/reject controls.
6. No external side effect occurs at this stage.

Sensitive values are masked. Long or complex proposals link to the authenticated
dashboard for full review.

## Approval Flow

1. Owner selects approve or invokes `/approve <reference>`.
2. Callback/request includes a signed, random, single-use nonce, not full action data.
3. API re-authenticates Telegram identity and resolves the exact proposal.
4. API verifies status, tenant, hash, expiry, permission, risk policy, and nonce.
5. If Telegram assurance is sufficient, approval is recorded transactionally.
6. Otherwise, owner receives a short-lived dashboard deep link for step-up auth.
7. A queued status is returned; approval is not presented as successful execution.
8. Worker later reports succeeded, failed, cancelled, blocked, or unknown.

Edits to proposal parameters invalidate the old approval path.

## Rejection and Cancellation

- Rejection records an immutable decision and prevents execution.
- The owner may cancel a pending or queued proposal if execution has not started.
- Cancellation races use conditional state transitions.
- A cancelled action cannot be resumed; a new proposal is required.

## Emergency Stop Flow

`/stop` is intentionally simple and high priority:

1. verify linked owner identity;
2. activate tenant execution stop immediately;
3. invalidate or block new execution claims;
4. acknowledge activation and provide dashboard status link;
5. audit and alert.

Re-enabling execution should require dashboard authentication and explicit review
of queued proposals. The bot must not silently release the stop.

## Notifications

Telegram may notify the owner of:

- new proposal requiring review;
- proposal expiration or rejection;
- execution start for high-risk actions;
- success, failure, cancellation, or unknown outcome;
- integration disconnection or permission change;
- security-relevant access attempts;
- emergency-stop activation.

Notifications use safe summaries and avoid secret or unnecessarily sensitive data.

## Error Behavior

- Use generic user messages for authentication and internal errors.
- Preserve correlation IDs for support without exposing stack traces.
- Clearly distinguish unavailable, denied, expired, and failed states when safe.
- Do not retry non-idempotent sends or actions without explicit delivery semantics.
- Provider or AI failure must not bypass deterministic commands such as `/stop`.

## Abuse and Resilience Controls

- per-bot, per-user, and per-chat rate limits;
- update deduplication;
- callback nonce expiry and one-time use;
- message size and attachment limits;
- allow-listed update types;
- no processing of group chats during owner-only alpha unless explicitly designed;
- quarantine suspicious attachments or content;
- circuit breaker for repeated Telegram API failure.

## Data Handling

- Retain Telegram update payloads only as long as needed.
- Store normalized and redacted fields when operational history is required.
- Do not log bot tokens, webhook secrets, callback nonces, or full sensitive messages.
- Memory retention is separate and controlled by user settings.

## Flow Test Matrix

Tests must cover unknown user, wrong bot, expired enrollment, replayed update,
duplicate callback, changed proposal, expired proposal, revoked permissions,
disabled integration, emergency stop, duplicate job, and notification failure.
