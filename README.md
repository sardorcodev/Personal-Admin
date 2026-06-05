# Personal Admin

Personal Admin is a security-first AI administrator platform. It begins as a
Personal Alpha for one owner, while its architecture and data boundaries are
designed from day one for a future multi-user SaaS product.

Telegram is the first interface, not the whole product. A web dashboard is a
required part of the product for approvals, audit history, settings, memory
controls, and integration management.

## Current Phase: Phase 2A.1 Database Validation Gate

Phase 2A.1 closes Phase 2A by making its PostgreSQL foundation reproducible in
local development and continuously verified in CI.

The validation gate covers:

- clean-database migration deployment
- owner bootstrap idempotency
- workspace-scoped persistence and tenant isolation
- transaction rollback when audit append fails
- action proposal lifecycle persistence
- append-only audit repository behavior
- lint, typecheck, unit tests, integration tests, and build

Phase 2B must not start until the GitHub Actions PostgreSQL validation job passes.

This phase intentionally does **not** include:

- Telegram webhooks or bot runtime behavior
- OpenAI or other AI provider calls
- public account onboarding or authentication
- background job execution
- dashboard UI
- real integration credentials or external side effects

## Core Safety Invariant

AI output is advisory. The AI may propose an action, but it must never directly
execute a dangerous or irreversible action.

The required lifecycle is:

`Action Proposal -> Approval -> Execution -> Audit Log`

All integrations are permission-scoped, sensitive data is protected, memory is
user-controlled, important actions are auditable, and an emergency stop must
be available before real actions are enabled.

## Repository Layout

```text
apps/
  api/        Future NestJS API and control plane
  web/        Future Next.js dashboard
  worker/     Future background execution worker
packages/
  ai-core/    Provider-neutral AI contracts
  config/     Shared TypeScript and tooling configuration
  db/         Prisma and persistence boundary
  security/   Permissions, risk, approval, and audit contracts
  shared/     Cross-package primitives and constants
  telegram/   Telegram transport contracts
docs/         Project brain and decision records
```

## Prerequisites

- Node.js 22 LTS or a compatible active LTS release
- pnpm 10+

## Commands

```bash
pnpm install
pnpm dev
pnpm lint
pnpm test
pnpm typecheck
pnpm build
pnpm db:generate
pnpm db:validate
pnpm db:migrate:dev
pnpm db:migrate:deploy
pnpm bootstrap:owner
pnpm test:integration
```

## Local PostgreSQL

Create the local environment file once:

```bash
cp .env.example .env
```

Start PostgreSQL and wait until it is healthy:

```bash
docker compose up -d --wait postgres
docker compose ps
```

Apply migrations and run the PostgreSQL-backed checks:

```bash
pnpm db:generate
pnpm db:validate
pnpm db:migrate:dev
pnpm bootstrap:owner
pnpm test:integration
```

`test:integration` requires `TEST_DATABASE_URL` and refuses to reset a database
whose name does not end in `_test`. The Compose initialization creates both
`personal_admin` and `personal_admin_test` on a fresh volume. Docker and
PostgreSQL are external prerequisites; they are not bundled into Node.

Stop PostgreSQL while preserving data:

```bash
docker compose down
```

Fully reset local database state:

```bash
docker compose down -v
docker compose up -d --wait postgres
pnpm db:migrate:dev
```

`docker compose down -v` is destructive and local-only.

## Migration Policy

- Every Prisma schema change requires a migration.
- Schema and migration files are committed together.
- Generated SQL must be reviewed before commit.
- Migrations never contain application seed or owner bootstrap data.
- Local development creates/applies migrations with `pnpm db:migrate:dev`.
- Production and CI apply committed migrations with `pnpm db:migrate:deploy`.
- Destructive migrations require explicit review and a recovery/backfill plan.
- Database reset commands are allowed only for local/test databases.

## Continuous Validation

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on pull requests and
pushes to `main`. It starts PostgreSQL 17, applies committed migrations to a
clean database, and runs all quality gates including `pnpm test:integration`.

## Engineering Rules

- Keep domain logic independent from Telegram, HTTP, AI providers, and Prisma.
- Treat workspace and user boundaries as mandatory, even during the owner-only alpha.
- Default permissions to deny and grant the smallest required scope.
- Never log secrets, raw credentials, access tokens, or unnecessary sensitive data.
- Require idempotency, authorization re-checks, and audit events for action execution.
- Record architecture and security decisions in `docs/10_DECISION_LOG.md`.
- Do not add dependencies without a concrete current use and ownership rationale.

## Documentation

Start with:

1. [Vision](docs/01_VISION.md)
2. [Product requirements](docs/02_PRODUCT_REQUIREMENTS.md)
3. [System architecture](docs/03_SYSTEM_ARCHITECTURE.md)
4. [Security model](docs/04_SECURITY_MODEL.md)
5. [MVP roadmap](docs/08_MVP_ROADMAP.md)

## Phase 2A.1 Status

The validation workflow and CI gate are implemented. Phase 2A is fully closed
only after the PostgreSQL CI job passes on the repository. Generated Prisma
Client output remains ignored, credential-bearing models remain private, and
workspace isolation is exercised by the integration suite.

After that gate passes, the recommended next phase is Phase 2B: owner
authentication and protected control-plane APIs.
