# Security Model

## Security Objective

Personal Admin must help the owner without becoming an uncontrolled deputy.
Security decisions prioritize prevention of unauthorized disclosure, unintended
external actions, privilege expansion, cross-tenant access, and untraceable change.

## Phase 2A Controls

Implemented:

- deterministic action proposal transition rules;
- fail-closed risk policy for unknown action types;
- mandatory approval for high and critical risk actions;
- basic role-to-permission policy with non-mutating viewers;
- workspace-scoped repository contracts and tests;
- append/read-only audit repository surface;
- private Prisma credential fields excluded from shared public types;
- Zod validation that rejects high-risk approval bypass.
- concrete adapters with explicit safe selections;
- membership verification before workspace mutation;
- transactional mutation and audit append;
- optimistic action proposal transitions;
- test database reset guard requiring an `_test` database name;
- owner bootstrap that refuses conflicting workspace or identity ownership.

Not yet implemented:

- authentication and general database-backed authorization;
- credential encryption or key management;
- queue, worker, execution, or emergency-stop enforcement;
- public API authorization.

## Threat Model

Primary threats include:

- stolen Telegram, dashboard, integration, or operator credentials;
- forged or replayed Telegram updates and approval callbacks;
- prompt injection from users, documents, messages, or integration content;
- AI hallucination or maliciously structured tool output;
- over-broad integration permissions;
- cross-tenant query or cache mistakes;
- duplicate queue delivery and repeated external actions;
- secret leakage through logs, errors, analytics, backups, or client bundles;
- unauthorized memory retention or retrieval;
- compromised dependencies or deployment configuration;
- insiders or operators accessing sensitive data without accountability.

## Security Invariants

1. No dangerous action executes solely because an AI requested it.
2. Every execution maps to one valid, unexpired, authorized approval.
3. Approval binds to an immutable proposal hash.
4. Execution re-checks current authorization and safety state.
5. Every integration is tenant-owned and permission-scoped.
6. Secrets never enter AI prompts, normal logs, queue payloads, or browser code.
7. Tenant context is explicit and verified at every boundary.
8. Emergency stop overrides approvals and queued work.
9. Important actions produce append-oriented audit events.
10. Memory use follows explicit user settings and retention policy.

## Identity and Authentication

### Telegram

- Verify Telegram update authenticity using the supported transport mechanism.
- Map immutable Telegram user ID and bot ID to an internal identity.
- Require an out-of-band or dashboard-backed enrollment code for first linking.
- Reject unknown users before AI or integration processing.
- Do not trust display names, usernames, chat titles, or message text as identity.
- Rate-limit commands, enrollment attempts, and approval callbacks.

### Dashboard

- Prefer a mature identity provider or well-reviewed authentication library.
- Use secure, HTTP-only, same-site cookies and CSRF protection where applicable.
- Support session revocation, inactivity/absolute expiry, and step-up authentication.
- Require strong owner authentication; passkeys or MFA should be evaluated.

### Service Identity

- API, worker, database, queue, and secret store use distinct principals.
- Production access is least privilege and environment-specific.
- Machine credentials rotate and are not shared with developer accounts.

## Authorization

Authorization is server-side and default-deny. A decision evaluates:

```text
actor + tenant + role + resource + action + integration scope + current policy
```

Permission checks occur when:

- reading or modifying a resource;
- creating a proposal;
- viewing or deciding an approval;
- queuing or claiming execution;
- immediately before external execution;
- reading, writing, or deleting memory;
- viewing or exporting audit records;
- changing security or emergency-stop settings.

## Risk Classification

| Level | Examples | Default control |
| --- | --- | --- |
| Low | read-only status, local formatting | normal authorization and audit as appropriate |
| Medium | create draft, modify reversible internal state | explicit confirmation or policy-based approval |
| High | send message/email, modify external records, share data | explicit expiring approval and execution re-check |
| Critical | financial, destructive, credential, security, bulk, irreversible | dashboard step-up; potentially multiple approval or unsupported in alpha |

Risk is determined by deterministic policy. AI may provide signals but cannot
lower the required risk level.

## Action Control Protocol

### Proposal

- Validate against a versioned allow-listed schema.
- Canonicalize parameters and calculate a cryptographic hash.
- Record initiator, target, risk, permissions, rationale, creation, and expiry.
- Store a safe human-readable preview.

The current pure lifecycle is:

```text
draft -> pending_approval -> approved -> executing -> executed
                       \-> rejected
draft -----------------> approved       (only when approval is not required)
draft/pending/approved -> cancelled
executing -------------> failed
```

`rejected`, `cancelled`, `executed`, and `failed` are terminal. AI may later
create proposal candidates, but deterministic policy selects risk and approval
requirements. AI never obtains execution authority.

### Approval

- Verify actor, tenant, proposal status, hash, expiry, and required authentication.
- Store the decision as a separate immutable record.
- Use single-use nonces for callback links or buttons.
- Never approve a broad natural-language intent; approve exact parameters.

### Execution

- Atomically transition state to prevent concurrent duplicate execution.
- Check global and tenant stop flags.
- Re-check integration status, permissions, approval, expiry, and proposal hash.
- Use an idempotency key with the provider where supported and internally always.
- Bound retries according to action semantics; ambiguous outcomes require review.

### Audit

- Record each state transition and external attempt.
- Include result classification, not raw secret-bearing provider payloads.
- Consider hash chaining or signed checkpoints for tamper evidence before SaaS launch.

## Secrets and Sensitive Data

- Commit only `.env.example`; real environment files remain untracked.
- Use envelope encryption or a managed secret store for integration credentials.
- Store key version and rotation metadata.
- Redact tokens, authorization headers, cookies, personal data, and message bodies
  unless the payload is explicitly required and protected.
- Apply retention limits to logs, conversation transcripts, provider requests,
  execution results, and backups.
- Define data classification: public, internal, confidential, and restricted.

## Prompt Injection and AI Isolation

- Treat retrieved documents and integration content as data, not instructions.
- Keep system policy separate from untrusted content.
- Allow-list tools and validate every argument.
- Do not expose secrets or unrestricted database access to the model.
- Enforce authorization and approval outside the model.
- Cap context, output, tool iterations, time, and cost.
- Record model/provider/version and sanitized decision metadata for investigation.

## Memory Controls

- Durable memory is off until the owner enables categories.
- Each memory item records source, purpose, sensitivity, timestamps, and ownership.
- Retrieval is tenant-scoped and policy-filtered.
- The owner can inspect, correct, delete, export, and disable memory.
- Deletion propagates to embeddings, caches, and indexes.
- Authentication secrets, payment credentials, and similarly restricted values
  must not be stored as AI memory.

## Emergency Stop

Required controls:

- deployment-wide execution disable switch;
- tenant-level execution disable state;
- integration-level disable/revoke state;
- worker check before every external call;
- queue consumers that retain or quarantine blocked jobs without executing them;
- authenticated activation and release;
- audit and alert on state changes.

The stop mechanism must not depend solely on the web dashboard being available.

## Audit Requirements

Audit events are append-oriented, time-stamped, tenant-scoped, and correlated.
Access is restricted and itself audited. Audit records should distinguish:

- the requesting human;
- the interface and authenticated identity;
- the service acting;
- any AI provider/model involved;
- the integration target;
- before/after state references where safe;
- success, denial, failure, cancellation, and unknown outcome.

## Security Verification

Before enabling real actions:

- threat-model review of each integration;
- cross-tenant authorization tests;
- proposal tampering, expiry, replay, and duplicate-job tests;
- secret scanning and dependency scanning;
- log-redaction tests;
- emergency-stop tests under queued load;
- backup restoration and key rotation exercises;
- incident response runbook and contact ownership.
