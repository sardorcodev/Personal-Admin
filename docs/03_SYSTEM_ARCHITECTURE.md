# System Architecture

## Architectural Style

Personal Admin uses a TypeScript monorepo with a modular service architecture.
The alpha can deploy as a small number of processes, but logical boundaries must
remain explicit so the system can scale without moving security rules into
transport-specific code.

## Phase 2A Implementation Status

- `packages/db` owns an explicit Prisma client factory; callers own disconnect.
- concrete Prisma adapters map generated enums to public lower-case domain values.
- adapters use explicit selects and never return token/credential ciphertext.
- mutation services verify workspace membership and use interactive transactions.
- audit append occurs in the same transaction as the protected mutation.
- owner bootstrap is an explicit idempotent command, not application singleton logic.
- `apps/api` composes the database and exposes only health/readiness endpoints.

Authentication, Telegram, AI providers, worker execution, and public domain
endpoints remain unimplemented.

## Phase 2A.1 Validation Gate

Phase 2A.1 adds an operational fitness gate without adding product behavior:

- Docker Compose provides isolated development and test databases.
- local commands load the repository-root `.env` consistently.
- GitHub Actions starts PostgreSQL 17 for every pull request and push to `main`.
- CI applies committed migrations to a clean database with `migrate deploy`.
- the integration runner resets only databases whose names end in `_test`.
- integration tests verify bootstrap, workspace isolation, rollback, proposal
  lifecycle, and append-only audit access.

Phase 2B architecture work is blocked until this CI job passes.

## Monorepo Boundaries

| Location | Responsibility | Must not own |
| --- | --- | --- |
| `apps/web` | Dashboard presentation and browser session UX | authorization truth, credentials, action execution |
| `apps/api` | Authentication, authorization orchestration, commands, queries, control plane | long-running jobs, direct AI trust, direct dangerous execution |
| `apps/worker` | Queued processing and approved external actions | user-facing authorization decisions, approval UI |
| `packages/db` | Prisma client, transactions, repositories, migration ownership | domain policy hidden in query helpers |
| `packages/shared` | Stable primitives, IDs, errors, shared constants | framework-specific utilities |
| `packages/config` | TypeScript, lint, and build conventions | runtime secrets |
| `packages/ai-core` | Provider-neutral AI requests, responses, tool/proposal schemas | credentials for external actions |
| `packages/security` | permissions, risk, approval policy, audit contracts | transport identity assumptions |
| `packages/telegram` | Telegram update normalization, commands, message contracts | domain execution and persistence policy |

Dependency direction should generally be:

```text
interfaces/apps -> domain packages -> shared primitives
infrastructure adapters -> domain contracts
domain packages -X-> frameworks/providers/transports
```

Circular package dependencies are prohibited.

## Runtime Components

### Web Dashboard

Future Next.js application for authenticated owner workflows. It calls the API;
it does not access the database or integration credentials directly.

### API Control Plane

Future NestJS application responsible for:

- authenticating dashboard and Telegram-originated identities;
- authorizing commands and queries;
- managing users, tenants, integrations, permissions, memory, and proposals;
- accepting approval decisions;
- publishing execution jobs only after state transitions succeed;
- exposing audit queries and operational status.

### Worker Execution Plane

The worker consumes durable jobs. It is the only component permitted to perform
approved external side effects. It must use short-lived or narrowly scoped
credentials where supported and revalidate every security condition.

### PostgreSQL

System of record for tenants, identities, proposals, approvals, execution state,
integration metadata, memory metadata, and audit events. Prisma is the planned
data access layer. The initial migration is committed and deployment uses
`prisma migrate deploy`; schema changes are created with `migrate dev` against a
development database and their SQL is reviewed before commit.

The local Compose database is exposed on host port `5433` to avoid common local
PostgreSQL conflicts. CI uses its isolated service on port `5432`.

### Queue

A durable queue will separate approval from execution. Product choice is deferred.
Queue messages contain identifiers and sanitized metadata, never raw credentials.

### Secret Store

Production credentials should be stored through a managed secret or key
management service. Database rows store encrypted material or external secret
references with key version metadata.

### AI Providers

Providers are accessed through `packages/ai-core`. Provider responses are
untrusted, schema-validated, policy-checked, and converted into either text or
action proposals. Providers cannot call integrations directly.

## Core Request Flows

### Read-Only Conversation

1. Telegram or web receives user input.
2. Transport normalizes identity and request metadata.
3. API authenticates and resolves tenant/user.
4. Authorization and data-access policies determine available context.
5. AI orchestration receives minimized context.
6. Output is validated, redacted if needed, recorded with correlation metadata,
   and returned through the interface.

### Dangerous Action

1. User expresses intent.
2. AI or deterministic logic drafts structured action parameters.
3. API validates schema, permissions, target state, and risk.
4. API stores an immutable action proposal with expiration and parameter hash.
5. User reviews and approves or rejects through an authenticated interface.
6. API records the decision and queues an execution reference.
7. Worker atomically claims the job and re-checks all controls.
8. Integration adapter executes with least privilege and idempotency safeguards.
9. Worker stores sanitized outcome and emits audit events.
10. User receives accurate status; failure is never converted into apparent success.

## Trust Boundaries

- Telegram, browsers, webhooks, integration responses, and AI output are untrusted.
- API and worker are separate security principals in production.
- Queue delivery is at-least-once unless proven otherwise; consumers are idempotent.
- Database access does not replace application authorization.
- Operational access is privileged and audited.

## Workspace Isolation Strategy

The initial strategy is shared application and shared PostgreSQL schema with
mandatory `workspace_id` on workspace-owned rows. A workspace is the initial
tenant boundary. Controls must include:

- workspace-aware repository APIs;
- workspace-scoped uniqueness constraints;
- authorization checks before repository calls;
- tests that attempt cross-tenant reads and writes;
- consideration of PostgreSQL row-level security before SaaS launch;
- workspace context propagated through jobs and audit events.

The Personal Alpha will use one owner workspace and one owner membership, not
global singleton rows.

## Consistency and Transactions

- Proposal creation, approval state transitions, and audit event writes should be
  transactional.
- Use an outbox pattern when durable queue publishing is introduced.
- State transitions use optimistic concurrency or conditional updates.
- External side effects cannot be rolled back; execution records must represent
  partial and unknown outcomes explicitly.

Phase 2A implements the first transaction boundary for task, reminder, memory,
proposal creation, and proposal decisions. If audit append fails, the domain
mutation rolls back. Proposal decisions use expected status and version in the
update predicate to reject concurrent transitions.

## API Conventions

- Version external APIs.
- Validate all inputs at the boundary.
- Use opaque identifiers and consistent error envelopes.
- Include correlation IDs and avoid sensitive details in errors.
- Separate commands from queries where it improves authorization clarity.
- Never use client-supplied tenant IDs without resolving and validating context.

## Deployment Evolution

Alpha deployment may colocate services operationally, but code and credentials
must preserve API/worker separation. Future scaling can independently replicate
web, API, and workers, partition queues, and move secrets to managed infrastructure.

## Architecture Fitness Checks

Future CI should fail when:

- packages introduce circular dependencies;
- strict type checking fails;
- a tenant-owned model lacks tenant ownership;
- an integration adapter bypasses the execution service;
- sensitive keys appear in logs or client code;
- action state transitions are untested;
- apps import another app's internal source.
