# Decision Log

## How to Use This Log

Record decisions that affect architecture, security, data, operations, or product
scope. Each entry should include status, date, context, decision, consequences,
and follow-up. Status values: `proposed`, `accepted`, `superseded`, `rejected`,
or `deferred`.

Dates use ISO `YYYY-MM-DD`.

## D-001: TypeScript Monorepo

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** The product needs multiple interfaces, a control plane, worker,
  shared domain contracts, and future provider adapters.
- **Decision:** Use a pnpm workspace with Turborepo and strict TypeScript.
- **Consequences:** Shared contracts are easy to reuse, but package boundaries
  and dependency direction must be actively enforced.

## D-002: Personal Alpha with SaaS-Ready Ownership

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** Initial operation has one owner, but future users need isolated data,
  bots, and integrations.
- **Decision:** Seed one tenant and one owner while modeling explicit tenant/user
  ownership in all durable data and authorization APIs.
- **Consequences:** Slightly more initial schema work avoids a later security rewrite.

## D-003: Telegram Is an Interface, Not the Product

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** Chat is useful for quick interaction but insufficient for setup,
  detailed review, memory controls, and high-assurance security workflows.
- **Decision:** Build Telegram first while requiring a web dashboard as a core interface.
- **Consequences:** Domain commands cannot depend on Telegram-specific concepts.

## D-004: Controlled Action Lifecycle

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** AI-generated actions can be incorrect, manipulated, or over-authorized.
- **Decision:** Dangerous actions require
  `Action Proposal -> Approval -> Execution -> Audit Log`.
  AI never directly executes them.
- **Consequences:** Proposals are immutable after approval; execution is asynchronous,
  revalidated, idempotent, and worker-owned.

## D-005: Provider-Neutral AI Core

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** Models and providers change and have different security, cost, and
  reliability characteristics.
- **Decision:** Keep provider SDKs behind `packages/ai-core`.
- **Consequences:** Domain behavior uses normalized contracts and records provider
  metadata without coupling to one vendor.

## D-006: PostgreSQL and Prisma Direction

- **Status:** accepted for direction; schema deferred
- **Date:** 2026-06-05
- **Context:** The platform needs relational constraints, transactions, auditability,
  and a TypeScript-compatible persistence layer.
- **Decision:** Plan for PostgreSQL with Prisma owned by `packages/db`.
- **Consequences:** The Phase 0 Prisma file is only a placeholder. Migrations wait
  for Phase 1 schema review.

## D-007: Separate Control and Execution Planes

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** User-facing APIs should not directly perform long-running or dangerous
  external actions.
- **Decision:** API manages control state; worker performs approved external effects.
- **Consequences:** A durable queue/outbox and separate service credentials are required.

## D-008: Permission-Scoped Integrations

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** Connected services can expose broad authority and sensitive data.
- **Decision:** Every connection is tenant-owned, explicitly scoped, revocable, and
  rechecked before use.
- **Consequences:** Integration capability catalogs and permission review UI are required.

## D-009: User-Controlled Memory

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** Durable AI memory creates privacy, accuracy, and retention risks.
- **Decision:** Memory is category-based, purpose-limited, inspectable, correctable,
  exportable, deletable, and disabled by default until configured.
- **Consequences:** Conversation context, memory, operational records, and indexes
  must have separate lifecycles.

## D-010: Emergency Stop

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** Approved or queued work may need to be halted during compromise,
  provider failure, or owner concern.
- **Decision:** Provide global, tenant, and integration execution controls checked
  immediately before every external action.
- **Consequences:** Stop state must affect queued work and must be operable outside
  AI-dependent flows.

## D-011: Shared-Schema Multi-Tenancy

- **Status:** proposed
- **Date:** 2026-06-05
- **Context:** A shared PostgreSQL schema is operationally simple for early stages,
  but tenant isolation must be enforceable.
- **Decision:** Begin with mandatory tenant IDs, tenant-aware repositories, and
  compound constraints. Evaluate PostgreSQL row-level security before SaaS launch.
- **Consequences:** Cross-tenant tests are mandatory. Final RLS timing remains open.

## D-012: Queue Technology

- **Status:** deferred
- **Date:** 2026-06-05
- **Context:** Execution needs durable, observable, at-least-once job delivery.
- **Decision:** Select queue technology in Phase 5 based on deployment platform,
  transaction/outbox support, operations, retries, and dead-letter capabilities.
- **Candidates:** PostgreSQL-backed queue, Redis-backed queue, or managed cloud queue.

## D-013: Authentication Provider

- **Status:** deferred
- **Date:** 2026-06-05
- **Context:** Dashboard auth requires secure sessions, revocation, and step-up support.
- **Decision:** Evaluate managed identity versus a mature application library in Phase 2.
- **Constraint:** Telegram identity linking must remain separate from dashboard auth.

## D-014: Audit Tamper Evidence

- **Status:** proposed
- **Date:** 2026-06-05
- **Context:** Database permissions alone do not prove that audit history was not altered.
- **Decision:** Start append-oriented, then evaluate event hash chaining and signed
  external checkpoints before SaaS launch.
- **Consequences:** Audit schema should reserve hash/version metadata.

## D-015: Phase 0 Implementation Boundary

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** Premature framework and provider code would create false progress and
  lock in unreviewed decisions.
- **Decision:** Phase 0 contains documentation, workspace configuration, strict
  TypeScript, and placeholders only.
- **Consequences:** No Telegram webhook, AI call, production migration, external
  execution, or complex dashboard is included.

## Open Decisions Register

| Decision | Target phase | Key criteria |
| --- | --- | --- |
| Dashboard authentication | Phase 2 | MFA/passkeys, sessions, revocation, operations |
| Queue and outbox implementation | Phase 5 | durability, idempotency, deployment fit |
| Secret storage and encryption | Phase 1/6 | rotation, managed KMS, local development |
| PostgreSQL RLS | Before SaaS | isolation strength, Prisma ergonomics, operations |
| First external integration | Phase 6 | low risk, reversibility, sandbox, idempotency |
| AI provider/model | Phase 4 | privacy, structured output, cost, reliability |
| Memory retrieval technology | After memory core | deletion, filtering, tenant isolation |
| Audit retention/tamper evidence | Before alpha hardening | legal, cost, incident needs |

## D-016: Workspace as Tenant Boundary

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** Product terminology requires an isolated personal or collaborative
  operating space while remaining SaaS-ready.
- **Decision:** Use `Workspace` as the tenant boundary and require `workspaceId`
  for all workspace-owned repository operations.
- **Consequences:** Personal Alpha creates one owner workspace through an explicit
  bootstrap flow; singleton queries are prohibited.

## D-017: Public Domain Enums

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** Prisma enum identifiers are infrastructure-specific.
- **Decision:** Public enums are lower-case Zod schemas in `packages/shared`.
  Prisma enum members map to equivalent lower-case database values.
- **Consequences:** Persistence adapters map explicitly instead of exporting
  generated Prisma models as public contracts.

## D-018: Fail-Closed Unknown Action Risk

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** New or misspelled action types must not get permissive defaults.
- **Decision:** Unknown action types are critical and require approval.
- **Consequences:** New actions must be intentionally registered and tested.

## D-019: Phase 1 Repository Surface

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** Direct Prisma access weakens workspace-scoping enforcement and can
  expose credential-bearing records.
- **Decision:** Export narrow repositories. Workspace-owned methods require
  `workspaceId`; audit is append/read-only; raw Prisma models stay internal.
- **Consequences:** Concrete Prisma wiring belongs in the API composition step.

## D-020: Initial Migration Deferred

- **Status:** superseded by D-025
- **Date:** 2026-06-05
- **Context:** A migration without a configured PostgreSQL database, SQL review,
  and integration tests would imply unverified readiness.
- **Decision:** Validate the schema and generate Prisma Client in Phase 1, then
  create the initial migration with the PostgreSQL-backed implementation slice.
- **Consequences:** Database constraints and transaction behavior remain an
  explicit integration-test gap.

## D-021: Explicit Prisma Client Ownership

- **Status:** accepted
- **Date:** 2026-06-05
- **Decision:** Server applications and scripts create a Prisma client through
  `createDatabaseClient` and explicitly disconnect during shutdown.
- **Consequences:** No hidden process-global client is exported; browser code must
  never import the database package.

## D-022: Owner Bootstrap as an Idempotent Command

- **Status:** accepted
- **Date:** 2026-06-05
- **Decision:** Personal Alpha owner, workspace, membership, and optional Telegram
  identity are created through `pnpm bootstrap:owner`.
- **Consequences:** Bootstrap uses normal multi-user records, refuses ownership
  conflicts, does not overwrite existing display data, and emits an audit event.

## D-023: Transactional Audit Coupling

- **Status:** accepted
- **Date:** 2026-06-05
- **Decision:** Important domain mutations and their audit events share one Prisma
  transaction.
- **Consequences:** Audit failure rolls back mutation; new important mutations must
  use the service boundary rather than repositories independently.

## D-024: PostgreSQL Integration Test Safety

- **Status:** accepted
- **Date:** 2026-06-05
- **Decision:** Integration tests use a dedicated URL and refuse reset unless the
  database name ends in `_test`.
- **Consequences:** Docker/PostgreSQL is required externally; the default unit suite
  remains runnable without a database.

## D-025: Initial Migration Committed

- **Status:** accepted
- **Date:** 2026-06-05
- **Decision:** The initial migration is generated from the Prisma schema and
  committed without bootstrap seed data.
- **Consequences:** D-020 is superseded. Production applies committed migrations
  with `prisma migrate deploy`.

## D-026: Phase 2A.1 PostgreSQL Validation Gate

- **Status:** accepted
- **Date:** 2026-06-05
- **Context:** Persistence composition must be proven against real PostgreSQL
  before authentication and Telegram expand the system surface.
- **Decision:** Phase 2B is blocked until CI deploys migrations to a clean
  PostgreSQL service and passes the integration suite.
- **Consequences:** Unit-only success does not close Phase 2A.

## D-027: CI Database Strategy

- **Status:** accepted
- **Date:** 2026-06-05
- **Decision:** GitHub Actions uses a PostgreSQL 17 service with CI-only local
  credentials and a dedicated `personal_admin_test` database.
- **Consequences:** CI runs `migrate deploy`, then the guarded integration runner
  resets and reapplies committed migrations before tests.

## D-028: Migration Policy

- **Status:** accepted
- **Date:** 2026-06-05
- **Decision:** Prisma schema and migration changes are committed together;
  generated SQL is reviewed; seed data is prohibited in migrations; destructive
  migrations require explicit recovery planning.
- **Consequences:** Local development uses `migrate dev`; production and CI use
  `migrate deploy`; reset is local/test-only.

## D-029: Root Environment Loading

- **Status:** accepted
- **Date:** 2026-06-05
- **Decision:** Root database/bootstrap commands load `.env` through a Node 22
  wrapper before invoking filtered pnpm package commands.
- **Consequences:** Local commands and CI share the same command paths without
  duplicating environment files inside packages.
