# Product Requirements

## Scope and Status

This document defines product requirements for the Personal Alpha and the
constraints needed for future SaaS operation. Phase 0 creates the foundation
only; it does not implement the workflows below.

## Actors

| Actor | Alpha meaning | Future meaning |
| --- | --- | --- |
| Owner | Sole authorized user and approver | Tenant owner with full administrative rights |
| User | Same person as owner in alpha | Tenant member with assigned roles |
| System | API, worker, policy engine, and schedulers | Same, horizontally scalable |
| AI | Untrusted reasoning and proposal component | Provider-neutral model runtime |
| Integration | External service connected by owner | Tenant-owned scoped connection |
| Operator | Person maintaining deployment | Restricted operational role |

## Functional Requirements

### Identity and Access

- The alpha must allow only the configured, verified owner.
- Telegram identity must be linked to an internal user through an explicit
  enrollment flow; username matching is insufficient.
- Dashboard sessions must use secure authentication and revocation.
- Authorization must evaluate tenant, user, role, resource, and requested action.
- Denied access attempts must produce security audit events without leaking data.

### Telegram Interface

- Telegram must support conversational requests and status notifications.
- Commands must be deterministic for security-sensitive operations.
- Approval messages must summarize the target, effect, risk, expiration, and
  exact action being approved.
- Telegram callbacks must not execute directly; they submit an authenticated
  approval decision to the API.
- The design must allow each future tenant to connect its own bot token.

### Web Dashboard

- The dashboard is required, even during the Personal Alpha.
- It must eventually provide proposal review, audit history, integration
  management, permissions, memory controls, account security, and emergency stop.
- High-risk approvals may require dashboard re-authentication rather than chat.
- The dashboard must never expose stored credentials or raw secrets.

### AI Assistance

- AI must operate through a provider-neutral abstraction.
- Model output must be treated as untrusted input and validated against schemas.
- The AI may answer, classify, summarize, and produce structured action proposals.
- The AI must not hold integration credentials or directly call dangerous tools.
- Responses should separate known facts, assumptions, and uncertainty where useful.

### Action Proposals and Approval

Every consequential action must have:

- tenant and initiating user;
- action type and versioned schema;
- human-readable summary;
- structured parameters;
- target integration and permission scope;
- risk level and policy result;
- creation and expiration timestamps;
- idempotency key;
- current status and immutable status history.

Approval requirements:

- approval must bind to the exact proposal version and parameter hash;
- the approver must be authorized at approval time;
- expired, changed, rejected, cancelled, or already used approvals are invalid;
- approval must not imply execution if permissions or security state later change;
- high-risk actions may require step-up authentication or multiple approvers later.

### Execution

- Only the worker may execute approved external side effects.
- The worker must re-check approval, permission, emergency-stop, integration
  status, expiration, and idempotency immediately before execution.
- Execution attempts must be bounded, retry-aware, and safe against duplicate jobs.
- Result data must be minimized and redacted before storage.
- Failures must be visible and must not be represented as success.

### Audit

- Authentication, authorization, permission, secret, proposal, approval,
  execution, memory, and emergency-stop events must be auditable.
- Events must include actor, tenant, event type, timestamp, correlation ID,
  resource reference, outcome, and sanitized metadata.
- Audit records must be append-oriented and protected from ordinary mutation.
- The owner must be able to search and export relevant audit history.

### Integrations

- Every integration belongs to one tenant.
- Credentials must be encrypted and referenced, not copied across services or jobs.
- Permission scopes must be explicit, reviewable, and revocable.
- Integration health and last successful use must be visible.
- Disconnecting an integration must prevent new actions immediately.

### Memory and Data Control

- Memory must be opt-in by category and purpose.
- Users must be able to view, correct, delete, export, and disable memory.
- Short-lived conversation context and durable memory must be separate concepts.
- Sensitive categories require stricter retention or exclusion.
- Deleted memory must become inaccessible promptly and be removed from downstream
  indexes according to a documented retention process.

### Emergency Stop

- Global and tenant execution switches must exist before real integrations ship.
- Activating a stop must block new executions, including queued jobs.
- Read-only functions and audit access may remain available.
- Stop activation and release must be audited and release must require authorization.

## Non-Functional Requirements

### Security

- Default deny, least privilege, encryption in transit, and secure secret storage.
- No secrets or sensitive payloads in logs, telemetry, URLs, or client bundles.
- Replay protection for webhooks, callbacks, approvals, and job delivery.
- Dependency and configuration review before deployment.

### Reliability

- Idempotent action execution and durable proposal state.
- Correlation IDs across interface, API, queue, worker, and integration.
- Health and readiness checks for deployable services.
- Defined timeout, retry, and dead-letter behavior.

### Maintainability

- Strict TypeScript and clear package ownership.
- Domain contracts independent from transport and infrastructure.
- Schema migrations reviewed and backward compatible where practical.
- Automated lint, typecheck, unit, integration, and security-focused tests.

### Observability

- Structured logs with redaction.
- Metrics for request errors, proposal states, approvals, worker backlog,
  execution failures, security denials, and emergency-stop state.
- Alerts must avoid including sensitive payloads.

### SaaS Readiness

- Tenant IDs on all tenant-owned durable data.
- Explicit uniqueness constraints scoped by tenant.
- Per-tenant integration and bot configuration.
- No singleton owner assumptions in domain interfaces.
- Usage metering hooks may be added later without entering authorization logic.

## Alpha Acceptance Criteria

The Personal Alpha is not ready for real external actions until:

- owner enrollment and revocation are tested;
- tenant isolation tests exist;
- permissions deny by default;
- proposals are immutable after approval;
- worker execution performs all required re-checks;
- emergency stop blocks queued and new execution;
- audit events cover the complete action lifecycle;
- memory controls are usable from the dashboard;
- backup, recovery, secret rotation, and incident procedures are documented.
