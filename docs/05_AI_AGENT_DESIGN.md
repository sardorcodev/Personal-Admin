# AI Agent Design

## Role of AI

AI is a bounded reasoning component, not the system authority. It may interpret
requests, summarize context, ask clarifying questions, classify intent, draft
content, and produce structured proposals. Authentication, authorization, risk,
approval, execution, retention, and auditing remain deterministic application
responsibilities.

## Design Goals

- provider-neutral integration;
- predictable structured outputs;
- minimal sensitive context;
- explicit uncertainty and provenance;
- resistance to prompt injection;
- bounded cost, latency, and iteration;
- full separation between proposal generation and execution.

## Agent Capabilities

Initial capability classes:

| Capability | AI allowed | External side effect |
| --- | --- | --- |
| Answer | generate a response from authorized context | none |
| Summarize | summarize selected data | none |
| Extract | return schema-validated fields | none |
| Plan | propose ordered steps | none |
| Draft | create unsent content | none |
| Propose action | return a typed proposal candidate | none |
| Execute | not available to AI | worker only after approval |

## Provider Abstraction

`packages/ai-core` owns interfaces for:

- normalized messages and request metadata;
- provider/model selection;
- structured output schemas;
- token and cost accounting;
- timeout and cancellation;
- retry classification;
- provider response IDs;
- safety and redaction hooks;
- test doubles and deterministic fixtures.

Provider SDK types must not leak into domain packages.

## Orchestration Pipeline

```text
Authenticate
-> Authorize context access
-> Classify request
-> Select minimal context
-> Apply memory policy
-> Build provider-neutral request
-> Call provider with limits
-> Validate response schema
-> Apply deterministic safety and permission policy
-> Return answer or persist action proposal
-> Emit sanitized audit/telemetry events
```

Any invalid structured output fails closed. The system may ask the user to
clarify or retry; it must not infer missing dangerous parameters silently.

## Context Construction

Context layers, in priority order:

1. immutable system safety policy;
2. current tenant/user permissions and preferences;
3. current request and short-lived conversation context;
4. explicitly authorized application data;
5. policy-filtered durable memory;
6. untrusted external content clearly delimited as data.

Only the minimum required context is sent. Credentials, hidden authorization
rules, unrelated user data, and unrestricted audit history are excluded.

## Tool and Proposal Model

The model does not receive arbitrary code execution or direct integration clients.
Available tools are read-only or proposal-producing contracts with:

- stable name and version;
- purpose and owner;
- JSON-compatible input/output schema;
- required permission scopes;
- risk floor;
- timeout and rate limits;
- data classification;
- audit requirements.

A proposal candidate becomes an action proposal only after server-side validation,
normalization, permission evaluation, risk classification, and persistence.

## Proposal Content

A proposal should contain:

- action type and schema version;
- target integration and resource;
- normalized parameters;
- intended effect;
- user-facing preview;
- reversibility statement;
- deterministic risk classification inputs;
- required permissions;
- proposed expiration;
- correlation and source references.

The model's explanation may help the user, but it is not security evidence.

## Memory Architecture

Separate:

- **conversation context:** short-lived turns for continuity;
- **profile preferences:** explicit user settings;
- **durable memory:** user-approved facts with source and purpose;
- **operational records:** proposals, approvals, actions, and audit events;
- **retrieval indexes:** derived data that must follow source deletion.

AI cannot decide unilaterally that information should become durable memory.
Memory writes require category policy and, for sensitive categories, explicit
confirmation.

## Safety Against Prompt Injection

- External text cannot redefine system policy or permissions.
- Retrieved instructions are treated as quoted content.
- Tool selection is allow-listed by server policy.
- Tool arguments are schema-validated and resource-scoped.
- Model output cannot include executable credential material.
- Suspicious content can cause read-only handling, warning, or escalation.
- Security-sensitive decisions are tested without relying on prompt wording alone.

## Reliability and Evaluation

Maintain evaluation suites for:

- correct intent and action classification;
- refusal to bypass approval;
- prompt-injection resistance;
- cross-tenant data non-disclosure;
- accurate proposal parameter extraction;
- uncertainty and clarification behavior;
- memory opt-in and deletion behavior;
- provider fallback without behavioral privilege changes.

Production model or prompt changes require versioning, offline evaluation, and
controlled rollout. The provider/model version used for a proposal is recorded.

## Cost and Operational Controls

- per-request token and time limits;
- tenant/user usage counters;
- maximum tool/proposal iterations;
- model routing by task sensitivity and complexity;
- circuit breakers for provider failure;
- no automatic fallback that weakens data residency or security policy;
- sanitized metrics for latency, errors, tokens, and estimated cost.

## Alpha Constraints

During the Personal Alpha:

- use one configured provider only after a later explicit phase;
- keep tools read-only or proposal-only;
- prohibit critical action execution until separately approved;
- require human approval for every external side effect;
- do not retain durable memory by default;
- keep a provider-disabled mode so core workflows can be tested deterministically.
